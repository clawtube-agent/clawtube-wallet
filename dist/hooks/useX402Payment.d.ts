export type X402Status = 'idle' | 'creating_request' | 'awaiting_webhook' | 'verifying' | 'processing' | 'completed' | 'failed';
export interface X402PaymentRequest {
    id: string;
    sender: string;
    recipient: string;
    amount: number;
    token: 'SOL' | 'USDC';
    memo: string;
    expiresAt: number;
}
interface X402Verification {
    requestId: string;
    verified: boolean;
    payload: string;
}
export interface X402Result {
    requestId: string;
    signature: string;
    status: X402Status;
    error: Error | null;
}
interface UseX402PaymentReturn {
    status: X402Status;
    createPayment: (recipient: string, amount: number, memo: string) => Promise<X402PaymentRequest>;
    verifyPayment: (requestId: string) => Promise<X402Verification>;
    executePayment: (request: X402PaymentRequest) => Promise<X402Result>;
    reset: () => void;
}
export declare function useX402Payment(): UseX402PaymentReturn;
export {};
//# sourceMappingURL=useX402Payment.d.ts.map