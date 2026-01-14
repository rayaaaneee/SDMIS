import { useEffect, useRef, useState, useCallback } from "react";
import { Client, type Message, type StompSubscription } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import keycloak from "@/auth/keycloak";
import { API_BASE_URL } from "@/lib/environment";
import type { NotificationResponse } from "@/lib/notificationApi";

interface UseWebSocketNotificationsOptions {
    username?: string;
    onNotification?: (notification: NotificationResponse) => void;
    enabled?: boolean;
}

interface UseWebSocketNotificationsReturn {
    isConnected: boolean;
    lastNotification: NotificationResponse | null;
    error: string | null;
    reconnect: () => void;
}

export const useWebSocketNotifications = ({
    username,
    onNotification,
    enabled = true,
}: UseWebSocketNotificationsOptions): UseWebSocketNotificationsReturn => {
    const [isConnected, setIsConnected] = useState(false);
    const [lastNotification, setLastNotification] = useState<NotificationResponse | null>(null);
    const [error, setError] = useState<string | null>(null);
    const clientRef = useRef<Client | null>(null);
    const subscriptionsRef = useRef<StompSubscription[]>([]);
    const reconnectAttemptsRef = useRef(0);
    const maxReconnectAttempts = 5;

    const handleMessage = useCallback(
        (message: Message) => {
            try {
                const notification: NotificationResponse = JSON.parse(message.body);
                setLastNotification(notification);
                if (onNotification) {
                    onNotification(notification);
                }
            } catch (err) {
                console.error("Failed to parse notification message:", err);
            }
        },
        [onNotification]
    );

    const connect = useCallback(() => {
        console.log('[WebSocket] Connect attempt:', { enabled, authenticated: keycloak.authenticated, username });
        
        if (!enabled) {
            console.warn('[WebSocket] Not connecting - WebSocket disabled');
            return;
        }

        if (!keycloak.authenticated) {
            console.warn('[WebSocket] Not connecting - Not authenticated yet');
            return;
        }

        // Disconnect existing client if any
        if (clientRef.current?.active) {
            clientRef.current.deactivate();
        }

        // WebSocket endpoint is /ws (not /api/ws)
        // In dev, backend API runs on port 8081 (Keycloak is on 8080)
        // In prod, API_BASE_URL should be set or use same origin
        const wsUrl = API_BASE_URL 
            ? `${API_BASE_URL}/ws` 
            : import.meta.env.DEV 
                ? 'http://localhost:8081/ws'
                : `${window.location.origin}/ws`;

        const client = new Client({
            brokerURL: wsUrl,
            connectHeaders: {
                Authorization: `Bearer ${keycloak.token}`,
            },
            debug: (str: string) => {
                if (import.meta.env.DEV) {
                    console.log("[STOMP Debug]", str);
                }
            },
            reconnectDelay: 5000,
            heartbeatIncoming: 10000,
            heartbeatOutgoing: 10000,
            onConnect: () => {
                console.log("[WebSocket] Connected to notification service");
                setIsConnected(true);
                setError(null);
                reconnectAttemptsRef.current = 0;

                // Clear previous subscriptions
                subscriptionsRef.current = [];

                // Subscribe to broadcast notifications
                const broadcastSub = client.subscribe("/topic/notifications", handleMessage);
                subscriptionsRef.current.push(broadcastSub);

                // Subscribe to user-specific notifications if username provided
                if (username) {
                    const userSub = client.subscribe(`/user/${username}/queue/notifications`, handleMessage);
                    subscriptionsRef.current.push(userSub);
                }
            },
            onStompError: (frame: { headers: { message?: string } }) => {
                console.error("[WebSocket] STOMP error:", frame.headers.message);
                setError(frame.headers.message || "WebSocket error");
                setIsConnected(false);
            },
            onWebSocketClose: () => {
                console.log("[WebSocket] Connection closed");
                setIsConnected(false);
                
                // Attempt reconnection
                if (reconnectAttemptsRef.current < maxReconnectAttempts) {
                    reconnectAttemptsRef.current++;
                    console.log(`[WebSocket] Reconnection attempt ${reconnectAttemptsRef.current}/${maxReconnectAttempts}`);
                }
            },
            onWebSocketError: () => {
                console.error("[WebSocket] WebSocket error");
                setError("WebSocket connection error");
            },
        });

        // Use SockJS as the WebSocket implementation
        client.webSocketFactory = () => new SockJS(wsUrl) as WebSocket;

        clientRef.current = client;
        client.activate();
    }, [enabled, username, handleMessage]);

    const reconnect = useCallback(() => {
        reconnectAttemptsRef.current = 0;
        connect();
    }, [connect]);

    // Connect on mount and when dependencies change
    useEffect(() => {
        if (enabled && keycloak.authenticated) {
            console.log('[WebSocket] Auth state changed, connecting...');
            connect();
        }

        return () => {
            // Unsubscribe from all subscriptions
            subscriptionsRef.current.forEach(sub => sub.unsubscribe());
            subscriptionsRef.current = [];
            
            if (clientRef.current) {
                clientRef.current.deactivate();
            }
        };
    }, [connect, enabled, keycloak.authenticated]);

    // Refresh token periodically for WebSocket connection
    useEffect(() => {
        const interval = setInterval(async () => {
            if (keycloak.authenticated && clientRef.current?.active) {
                try {
                    await keycloak.updateToken(60);
                } catch (error) {
                    console.error("[WebSocket] Failed to refresh token:", error);
                }
            }
        }, 60000); // Check every minute

        return () => clearInterval(interval);
    }, []);

    return {
        isConnected,
        lastNotification,
        error,
        reconnect,
    };
};
