import { type FC, useState, useCallback, useEffect, type ReactNode } from "react";
import { NotificationsContext, type Notification } from "./notifications-context";
import { useWebSocketNotifications } from "@/hooks/useWebSocketNotifications";
import {
    getUnreadNotifications,
    getNotificationHistory,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    type NotificationResponse,
} from "@/lib/notificationApi";
import keycloak from "@/auth/keycloak";

interface NotificationsProviderProps {
    children: ReactNode;
}

// Convert API response to local notification format
const toNotification = (response: NotificationResponse): Notification => ({
    id: response.id,
    title: response.title,
    message: response.message,
    type: response.type,
    typeCode: response.typeCode,
    timestamp: formatTimestamp(response.timestamp),
    read: response.read,
    relatedEntityType: response.relatedEntityType,
    relatedEntityId: response.relatedEntityId,
    createdBy: response.createdBy,
});

// Format ISO timestamp to human readable format
const formatTimestamp = (isoTimestamp: string): string => {
    const date = new Date(isoTimestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 1) return "à l'instant";
    if (diffMinutes < 60) return `il y a ${diffMinutes} minute${diffMinutes > 1 ? "s" : ""}`;
    if (diffHours < 24) return `il y a ${diffHours} heure${diffHours > 1 ? "s" : ""}`;
    if (diffDays < 7) return `il y a ${diffDays} jour${diffDays > 1 ? "s" : ""}`;
    
    return date.toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });
};

export const NotificationsProvider: FC<NotificationsProviderProps> = ({ children }) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [historyNotifications, setHistoryNotifications] = useState<Notification[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const username = keycloak.tokenParsed?.preferred_username;

    // Handler for new notifications from WebSocket
    const handleNewNotification = useCallback((response: NotificationResponse) => {
        const notification = toNotification(response);
        
        setNotifications((prev) => {
            // Avoid duplicates
            if (prev.some((n) => n.id === notification.id)) {
                return prev;
            }
            return [notification, ...prev];
        });
    }, []);

    // WebSocket connection
    const { isConnected, error: wsError } = useWebSocketNotifications({
        username,
        onNotification: handleNewNotification,
        enabled: keycloak.authenticated,
    });

    // Fetch notifications from API
    const fetchNotifications = useCallback(async () => {
        if (!keycloak.authenticated) return;

        try {
            setIsLoading(true);
            setError(null);

            const [unread, history] = await Promise.all([
                getUnreadNotifications(),
                getNotificationHistory(),
            ]);

            setNotifications(unread.map(toNotification));
            setHistoryNotifications(history.map(toNotification));
        } catch (err) {
            console.error("Failed to fetch notifications:", err);
            setError(err instanceof Error ? err.message : "Failed to load notifications");
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Initial fetch on mount
    useEffect(() => {
        if (keycloak.authenticated) {
            fetchNotifications();
        }
    }, [fetchNotifications]);

    // Update error state from WebSocket
    useEffect(() => {
        if (wsError) {
            console.warn("WebSocket notification error:", wsError);
        }
    }, [wsError]);

    const unreadCount = notifications.length;

    const markAsRead = useCallback(async (id: number) => {
        try {
            await markNotificationAsRead(id);
            
            // Move from unread to history
            setNotifications((prev) => {
                const notification = prev.find((n) => n.id === id);
                if (notification) {
                    setHistoryNotifications((history) => [
                        { ...notification, read: true, timestamp: formatTimestamp(new Date().toISOString()) },
                        ...history,
                    ]);
                }
                return prev.filter((n) => n.id !== id);
            });
        } catch (err) {
            console.error("Failed to mark notification as read:", err);
            setError(err instanceof Error ? err.message : "Failed to mark as read");
        }
    }, []);

    const markAllAsRead = useCallback(async () => {
        try {
            await markAllNotificationsAsRead();
            
            // Move all to history
            setNotifications((prev) => {
                setHistoryNotifications((history) => [
                    ...prev.map((n) => ({ ...n, read: true })),
                    ...history,
                ]);
                return [];
            });
        } catch (err) {
            console.error("Failed to mark all notifications as read:", err);
            setError(err instanceof Error ? err.message : "Failed to mark all as read");
        }
    }, []);

    const deleteNotification = useCallback((id: number) => {
        // Only remove from local state (history cleanup)
        setHistoryNotifications((prev) => prev.filter((n) => n.id !== id));
    }, []);

    const refreshNotifications = useCallback(async () => {
        await fetchNotifications();
    }, [fetchNotifications]);

    return (
        <NotificationsContext.Provider
            value={{
                notifications,
                historyNotifications,
                unreadCount,
                isLoading,
                isConnected,
                error,
                markAsRead,
                markAllAsRead,
                deleteNotification,
                refreshNotifications,
            }}
        >
            {children}
        </NotificationsContext.Provider>
    );
};
