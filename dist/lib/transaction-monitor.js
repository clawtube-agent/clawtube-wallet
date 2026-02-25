// Transaction monitor for tracking transaction status
class TransactionMonitor {
    constructor(_websocketEndpoint) {
        this.subscriptions = new Map();
        // RPC subscriptions would be initialized here
    }
    // Subscribe to transaction status updates
    async monitor(signature, callback, commitment = 'confirmed') {
        // Simplified implementation - would use actual RPC subscriptions
        console.log(`Monitoring ${signature} with commitment ${commitment}`);
        // Simulate monitoring with polling
        const interval = setInterval(async () => {
            try {
                const status = await this.getStatus(signature);
                callback(status);
                if (status.status === 'finalized' || status.status === 'failed') {
                    clearInterval(interval);
                    this.subscriptions.delete(signature);
                }
            }
            catch (error) {
                console.error('Monitor error:', error);
            }
        }, 2000);
        // Store unsubscribe function
        this.subscriptions.set(signature, () => clearInterval(interval));
    }
    // Stop monitoring a transaction
    unmonitor(signature) {
        const unsubscribe = this.subscriptions.get(signature);
        if (unsubscribe) {
            unsubscribe();
            this.subscriptions.delete(signature);
        }
    }
    // Stop all monitoring
    unmonitorAll() {
        for (const [signature] of this.subscriptions) {
            this.unmonitor(signature);
        }
    }
    // Get current status (one-time check)
    async getStatus(signature) {
        // Use polling fallback for one-time check
        const rpcUrl = typeof process !== 'undefined' && process.env.NEXT_PUBLIC_SOLANA_RPC_URL
            ? process.env.NEXT_PUBLIC_SOLANA_RPC_URL
            : 'https://api.devnet.solana.com';
        const response = await fetch(rpcUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                jsonrpc: '2.0',
                id: 1,
                method: 'getSignatureStatuses',
                params: [[signature], { searchTransactionHistory: true }],
            }),
        });
        const data = await response.json();
        const status = data.result?.value?.[0];
        return {
            signature,
            status: this.mapConfirmationStatus(status?.confirmationStatus),
            slot: status?.slot ? BigInt(status.slot) : undefined,
            err: status?.err,
        };
    }
    mapConfirmationStatus(status) {
        switch (status) {
            case 'processed':
                return 'processed';
            case 'confirmed':
                return 'confirmed';
            case 'finalized':
                return 'finalized';
            default:
                return 'dropped';
        }
    }
}
// Singleton instance
let monitor = null;
export function getTransactionMonitor(websocketEndpoint) {
    if (!monitor) {
        const endpoint = websocketEndpoint ||
            (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_SOLANA_WS_URL) ||
            'wss://api.devnet.solana.com';
        monitor = new TransactionMonitor(endpoint);
    }
    return monitor;
}
export { TransactionMonitor };
