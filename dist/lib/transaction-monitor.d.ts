type TransactionStatus = 'processed' | 'confirmed' | 'finalized' | 'dropped' | 'failed';
interface StatusUpdate {
    signature: string;
    status: TransactionStatus;
    slot?: bigint;
    err?: unknown;
}
type StatusCallback = (update: StatusUpdate) => void;
declare class TransactionMonitor {
    private subscriptions;
    constructor(_websocketEndpoint: string);
    monitor(signature: string, callback: StatusCallback, commitment?: 'processed' | 'confirmed' | 'finalized'): Promise<void>;
    unmonitor(signature: string): void;
    unmonitorAll(): void;
    getStatus(signature: string): Promise<StatusUpdate>;
    private mapConfirmationStatus;
}
export declare function getTransactionMonitor(websocketEndpoint?: string): TransactionMonitor;
export { TransactionMonitor, type TransactionStatus, type StatusUpdate };
//# sourceMappingURL=transaction-monitor.d.ts.map