import { fetchWithAuth } from "@/lib/api";
import { getApiUrl } from "@/lib/apiConfig";

export interface NotificationResponse {
    id: number;
    title: string;
    message: string;
    type: "info" | "warning" | "success" | "error";
    typeCode: string;
    timestamp: string;
    read: boolean;
    relatedEntityType?: string;
    relatedEntityId?: number;
    createdBy?: string;
}

export interface CreateNotificationRequest {
    typeCode: string;
    title: string;
    message: string;
    targetUsername?: string;
    relatedEntityType?: string;
    relatedEntityId?: number;
}

/**
 * Get all unread notifications for the current user
 */
export const getUnreadNotifications = async (): Promise<NotificationResponse[]> => {
    const response = await fetchWithAuth(getApiUrl("/notifications"));
    if (!response.ok) {
        throw new Error(`Failed to fetch notifications: ${response.status}`);
    }
    return response.json();
};

/**
 * Get notification history (read notifications)
 */
export const getNotificationHistory = async (): Promise<NotificationResponse[]> => {
    const response = await fetchWithAuth(getApiUrl("/notifications/history"));
    if (!response.ok) {
        throw new Error(`Failed to fetch notification history: ${response.status}`);
    }
    return response.json();
};

/**
 * Get all notifications (both read and unread)
 */
export const getAllNotifications = async (): Promise<NotificationResponse[]> => {
    const response = await fetchWithAuth(getApiUrl("/notifications/all"));
    if (!response.ok) {
        throw new Error(`Failed to fetch all notifications: ${response.status}`);
    }
    return response.json();
};

/**
 * Get unread notification count
 */
export const getUnreadCount = async (): Promise<number> => {
    const response = await fetchWithAuth(getApiUrl("/notifications/count"));
    if (!response.ok) {
        throw new Error(`Failed to fetch notification count: ${response.status}`);
    }
    const data = await response.json();
    return data.count;
};

/**
 * Mark a specific notification as read
 */
export const markNotificationAsRead = async (notificationId: number): Promise<NotificationResponse> => {
    const response = await fetchWithAuth(getApiUrl(`/notifications/${notificationId}/read`), {
        method: "PUT",
    });
    if (!response.ok) {
        throw new Error(`Failed to mark notification as read: ${response.status}`);
    }
    return response.json();
};

/**
 * Mark all notifications as read
 */
export const markAllNotificationsAsRead = async (): Promise<NotificationResponse[]> => {
    const response = await fetchWithAuth(getApiUrl("/notifications/read-all"), {
        method: "PUT",
    });
    if (!response.ok) {
        throw new Error(`Failed to mark all notifications as read: ${response.status}`);
    }
    return response.json();
};

/**
 * Create a new notification (Admin only)
 */
export const createNotification = async (request: CreateNotificationRequest): Promise<NotificationResponse> => {
    const response = await fetchWithAuth(getApiUrl("/notifications"), {
        method: "POST",
        body: JSON.stringify(request),
    });
    if (!response.ok) {
        throw new Error(`Failed to create notification: ${response.status}`);
    }
    return response.json();
};
