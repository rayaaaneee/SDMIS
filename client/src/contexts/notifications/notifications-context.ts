import { createContext, useContext } from "react";

export interface Notification {
    id: number;
    title: string;
    message: string;
    type: "info" | "warning" | "success" | "error";
    typeCode?: string;
    timestamp: string;
    read: boolean;
    relatedEntityType?: string;
    relatedEntityId?: number;
    createdBy?: string;
}

export interface NotificationsContextType {
    notifications: Notification[];
    historyNotifications: Notification[];
    unreadCount: number;
    isLoading: boolean;
    isConnected: boolean;
    error: string | null;
    markAsRead: (id: number) => Promise<void>;
    markAllAsRead: () => Promise<void>;
    deleteNotification: (id: number) => void;
    refreshNotifications: () => Promise<void>;
}

export const NotificationsContext = createContext<NotificationsContextType | undefined>(
    undefined
);

export function useNotifications() {
    const context = useContext(NotificationsContext);
    if (!context) {
        throw new Error("useNotifications must be used within NotificationsProvider");
    }
    return context;
}
