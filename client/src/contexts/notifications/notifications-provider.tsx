import { type FC, useState, type ReactNode } from "react";
import { NotificationsContext, type Notification } from "./notifications-context";

interface NotificationsProviderProps {
    children: ReactNode;
}

export const NotificationsProvider: FC<NotificationsProviderProps> = ({ children }) => {
    const [notifications, setNotifications] = useState<Notification[]>([
        {
            id: 1,
            title: "Nouvel incident signalé",
            message: "Incendie signalé au 123 Rue Principale",
            type: "warning",
            timestamp: "il y a 2 minutes",
            read: false,
        },
        {
            id: 2,
            title: "Maintenance véhicule requise",
            message: "Le véhicule VH-001 nécessite une maintenance programmée",
            type: "info",
            timestamp: "il y a 1 heure",
            read: false,
        },
        {
            id: 3,
            title: "Affectation d'équipe terminée",
            message: "Équipe Alpha assignée à l'incident #45",
            type: "success",
            timestamp: "il y a 3 heures",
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
