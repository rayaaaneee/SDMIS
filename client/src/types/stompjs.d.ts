declare module '@stomp/stompjs' {
    export class Client {
        constructor(options?: any);
        activate(): void;
        deactivate(): void;
        subscribe(destination: string, callback: (message: any) => void): any;
        onConnect?: (frame?: any) => void;
        onStompError?: (frame?: any) => void;
        publish?(opts: any): void;
    }

    export type Frame = any;
    export type Message = { body: string; headers?: any; command?: any; };
}
