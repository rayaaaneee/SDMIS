declare module '@stomp/stompjs' {
    export interface StompFrame {
        command: string;
        headers: Record<string, string>;
        body: string;
    }

    export interface StompMessage {
        body: string;
        headers?: Record<string, string>;
        command?: string;
    }

    export interface StompSubscription {
        id: string;
        unsubscribe: () => void;
    }

    export interface StompClientOptions {
        brokerURL?: string;
        connectHeaders?: Record<string, string>;
        reconnectDelay?: number;
        heartbeatIncoming?: number;
        heartbeatOutgoing?: number;
        debug?: (str: string) => void;
        onConnect?: () => void;
        onStompError?: (frame: { headers: { message?: string } }) => void;
        onWebSocketClose?: () => void;
        onWebSocketError?: () => void;
    }

    export class Client {
        constructor(options?: StompClientOptions);
        activate(): void;
        deactivate(): void;
        subscribe(destination: string, callback: (message: StompMessage) => void): StompSubscription;
        onConnect?: () => void;
        onStompError?: (frame: { headers: { message?: string } }) => void;
        webSocketFactory?: () => WebSocket;
        active?: boolean;
        publish?(opts: { destination: string; body?: string; headers?: Record<string, string> }): void;
    }

    export type Frame = StompFrame;
    export type Message = StompMessage;
}
