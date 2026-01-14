import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
    NotificationsContext,
    type NotificationsContextType,
    type Notification,
    useNotifications,
} from '@/contexts/notifications/notifications-context';

describe('useNotifications', () => {
    const mockNotifications: Notification[] = [
        {
            id: 1,
            title: 'Test Notification',
            message: 'Test message',
            type: 'info',
            timestamp: '2024-01-15T10:00:00Z',
            read: false,
        },
        {
            id: 2,
            title: 'Success',
            message: 'Operation completed',
            type: 'success',
            timestamp: '2024-01-15T10:01:00Z',
            read: true,
        },
    ];

    const createWrapper = (contextValue: NotificationsContextType) => {
        return ({ children }: { children: React.ReactNode }) => (
            <NotificationsContext.Provider value={contextValue}>
                {children}
            </NotificationsContext.Provider>
        );
    };

    const mockContext: NotificationsContextType = {
        notifications: mockNotifications,
        historyNotifications: [],
        unreadCount: 1,
        isLoading: false,
        isConnected: true,
        error: null,
        markAsRead: vi.fn(),
        markAllAsRead: vi.fn(),
        deleteNotification: vi.fn(),
        refreshNotifications: vi.fn(),
    };

    it('should throw error when used outside NotificationsProvider', () => {
        expect(() => {
            renderHook(() => useNotifications());
        }).toThrow('useNotifications must be used within NotificationsProvider');
    });

    it('should return context value when used inside provider', () => {
        const { result } = renderHook(() => useNotifications(), {
            wrapper: createWrapper(mockContext),
        });

        expect(result.current.notifications).toHaveLength(2);
        expect(result.current.unreadCount).toBe(1);
    });

    it('should call markAsRead', () => {
        const markAsRead = vi.fn();
        const { result } = renderHook(() => useNotifications(), {
            wrapper: createWrapper({ ...mockContext, markAsRead }),
        });

        act(() => {
            result.current.markAsRead(1);
        });

        expect(markAsRead).toHaveBeenCalledWith(1);
    });

    it('should call markAllAsRead', () => {
        const markAllAsRead = vi.fn();
        const { result } = renderHook(() => useNotifications(), {
            wrapper: createWrapper({ ...mockContext, markAllAsRead }),
        });

        act(() => {
            result.current.markAllAsRead();
        });

        expect(markAllAsRead).toHaveBeenCalled();
    });

    it('should call deleteNotification', () => {
        const deleteNotification = vi.fn();
        const { result } = renderHook(() => useNotifications(), {
            wrapper: createWrapper({ ...mockContext, deleteNotification }),
        });

        act(() => {
            result.current.deleteNotification(1);
        });

        expect(deleteNotification).toHaveBeenCalledWith(1);
    });

    it('should return correct unread count', () => {
        const contextWithUnread: NotificationsContextType = {
            ...mockContext,
            notifications: [
                { ...mockNotifications[0], read: false },
                { ...mockNotifications[1], read: false },
            ],
            unreadCount: 2,
        };

        const { result } = renderHook(() => useNotifications(), {
            wrapper: createWrapper(contextWithUnread),
        });

        expect(result.current.unreadCount).toBe(2);
    });

    it('should return empty notifications array', () => {
        const contextEmpty: NotificationsContextType = {
            ...mockContext,
            notifications: [],
            unreadCount: 0,
        };

        const { result } = renderHook(() => useNotifications(), {
            wrapper: createWrapper(contextEmpty),
        });

        expect(result.current.notifications).toHaveLength(0);
        expect(result.current.unreadCount).toBe(0);
    });
});

describe('Notification types', () => {
    it('should support all notification types', () => {
        const types: Notification['type'][] = ['info', 'warning', 'success', 'error'];

        types.forEach((type) => {
            const notification: Notification = {
                id: 1,
                title: 'Test',
                message: 'Test message',
                type,
                timestamp: new Date().toISOString(),
                read: false,
            };

            expect(notification.type).toBe(type);
        });
    });
});
