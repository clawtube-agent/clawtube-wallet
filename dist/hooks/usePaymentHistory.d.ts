export interface PaymentRecord {
    id: string;
    type: 'tip' | 'x402';
    sender: string;
    recipient: string;
    amount: number;
    token: string;
    signature: string;
    status: 'pending' | 'confirmed' | 'failed';
    timestamp: number;
    memo?: string;
}
interface UsePaymentHistoryReturn {
    payments: PaymentRecord[];
    loading: boolean;
    error: Error | null;
    refresh: () => void;
    getPayment: (id: string) => PaymentRecord | undefined;
    getRecentTips: (limit?: number) => PaymentRecord[];
}
export declare function usePaymentHistory(): UsePaymentHistoryReturn;
export {};
//# sourceMappingURL=usePaymentHistory.d.ts.map