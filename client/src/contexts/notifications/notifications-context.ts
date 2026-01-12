import { createContext, useContext } from "react";

export interface Notification {
    id: number;
    title: string;
    message: string;
    type: "info" | "warning" | "success" | "error";
    timestamp: string;
    read: boolean;
}

export interface NotificationsContextType {
    notifications: Notification[];
    unreadCount: number;
    markAsRead: (id: number) => void;
    markAllAsRead: () => void;
    deleteNotification: (id: number) => void;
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
