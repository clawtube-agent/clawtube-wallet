interface X402Config {
    webhookUrl: string;
    settlementAddress: string;
    supportedTokens: string[];
    defaultToken: string;
    maxAmount: number;
    timeoutMs: number;
}
export declare const X402_CONFIG: X402Config;
export declare function createX402Headers(requestId: string, signature: string): Record<string, string>;
export interface X402Response {
    requestId: string;
    status: 'pending' | 'verified' | 'completed' | 'failed';
    amount: number;
    token: string;
    recipient: string;
    expiresAt: number;
    verification?: {
        payload: string;
        signature: string;
    };
}
export declare function parseX402Response(data: unknown): X402Response;
export {};
//# sourceMappingURL=x402-client.d.ts.map