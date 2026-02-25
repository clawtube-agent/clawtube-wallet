export type TransferStatus = 'idle' | 'checking_balance' | 'insufficient_balance' | 'estimating' | 'awaiting_confirmation' | 'signing' | 'sending' | 'confirming' | 'confirmed' | 'failed';
export interface GasEstimate {
    fee: bigint;
    formatted: string;
    total: string;
}
export interface TransferResult {
    signature: string;
    status: TransferStatus;
    error: Error | null;
}
interface UseSolTransferReturn {
    status: TransferStatus;
    gasEstimate: GasEstimate | null;
    balance: bigint | null;
    estimateGas: () => Promise<GasEstimate>;
    checkBalance: () => Promise<bigint>;
    transfer: (recipient: string, amount: number) => Promise<TransferResult>;
    reset: () => void;
}
export declare function useSolTransfer(): UseSolTransferReturn;
export {};
//# sourceMappingURL=useSolTransfer.d.ts.map