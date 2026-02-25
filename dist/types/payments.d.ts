export type SupportedWallet = 'phantom' | 'solflare' | 'backpack';
export interface WalletInfo {
    name: string;
    id: SupportedWallet;
    url: string;
    icon: string;
}
export type PaymentType = 'tip' | 'x402' | 'subscription';
export interface PaymentRequest {
    id: string;
    type: PaymentType;
    sender: string;
    recipient: string;
    amount: number;
    token: string;
    memo?: string;
    expiresAt?: number;
}
export interface PaymentRecord {
    id: string;
    requestId?: string;
    type: PaymentType;
    sender: string;
    recipient: string;
    amount: number;
    token: string;
    signature: string;
    status: 'pending' | 'confirmed' | 'failed';
    timestamp: number;
    memo?: string;
    metadata?: Record<string, unknown>;
}
export interface X402PaymentPayload {
    requestId: string;
    sender: string;
    recipient: string;
    amount: number;
    token: string;
    memo: string;
    expiresAt: number;
    signature?: string;
}
export interface GasEstimate {
    fee: bigint;
    priorityFee?: bigint;
    formatted: string;
    total: string;
}
export interface ConnectionState {
    connected: boolean;
    connecting: boolean;
    disconnecting: boolean;
    wallet: SupportedWallet | null;
    address: string | null;
    error: Error | null;
}
export interface TransactionConfig {
    skipPreflight?: boolean;
    commitment: 'processed' | 'confirmed' | 'finalized';
    maxRetries?: number;
    preflightCommitment?: 'processed' | 'confirmed' | 'finalized';
}
export declare const DEFAULT_TRANSACTION_CONFIG: TransactionConfig;
//# sourceMappingURL=payments.d.ts.map