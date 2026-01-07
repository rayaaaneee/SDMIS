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

    export interface StompClientOptions {
        brokerURL?: string;
        connectHeaders?: Record<string, string>;
        reconnectDelay?: number;
        debug?: (str: string) => void;
    }

    export class Client {
        constructor(options?: StompClientOptions);
        activate(): void;
        deactivate(): void;
        subscribe(destination: string, callback: (message: StompMessage) => void): { id: string; unsubscribe: () => void };
        onConnect?: (frame?: StompFrame) => void;
        onStompError?: (frame?: StompFrame) => void;
        publish?(opts: { destination: string; body?: string; headers?: Record<string, string> }): void;
    }

    export type Frame = StompFrame;
    export type Message = StompMessage;
}
