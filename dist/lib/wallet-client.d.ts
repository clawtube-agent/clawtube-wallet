export declare const SUPPORTED_WALLETS: {
    name: string;
    id: string;
    url: string;
    icon: string;
}[];
export declare const CONNECTION_CONFIG: {
    maxRetries: number;
    retryDelay: number;
    autoReconnect: boolean;
    reconnectDelay: number;
    endpoint: string;
    websocketEndpoint: string;
};
export declare function rpcCall<T>(method: string, params: unknown[]): Promise<T>;
//# sourceMappingURL=wallet-client.d.ts.map