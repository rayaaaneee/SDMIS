import { createContext, type FC, useState, type ReactNode } from "react";

interface Notification {
    id: number;
    title: string;
    message: string;
    type: "info" | "warning" | "success" | "error";
    timestamp: string;
    read: boolean;
}

interface NotificationsContextType {
    notifications: Notification[];
    unreadCount: number;
    markAsRead: (id: number) => void;
    markAllAsRead: () => void;
    deleteNotification: (id: number) => void;
}

export const NotificationsContext = createContext<NotificationsContextType | undefined>(
    undefined
);

interface NotificationsProviderProps {
    children: ReactNode;
}

export const NotificationsProvider: FC<NotificationsProviderProps> = ({ children }) => {
    const [notifications, setNotifications] = useState<Notification[]>([
        {
            id: 1,
            title: "New Incident Reported",
            message: "Fire incident reported at 123 Main Street",
            type: "warning",
            timestamp: "2 minutes ago",
            read: false,
        },
        {
            id: 2,
            title: "Vehicle Maintenance Required",
            message: "Vehicle VH-001 requires scheduled maintenance",
            type: "info",
            timestamp: "1 hour ago",
            read: false,
        },
        {
            id: 3,
            title: "Team Assignment Complete",
            message: "Team Alpha assigned to incident #45",
            type: "success",
            timestamp: "3 hours ago",
            read: true,
        },
    ]);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const markAsRead = (id: number) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
    };

    const markAllAsRead = () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    };

    const deleteNotification = (id: number) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
    };

    return (
        <NotificationsContext.Provider
            value={{
                notifications,
                unreadCount,
                markAsRead,
                markAllAsRead,
                deleteNotification,
            }}
        >
            {children}
        </NotificationsContext.Provider>
    );
};
