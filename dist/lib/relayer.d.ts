interface RelayerResponse {
    success: boolean;
    signature: string;
    status: 'submitted' | 'confirmed' | 'failed';
    error?: string;
}
export declare function submitViaRelayer(transaction: {
    messageBytes: Uint8Array;
    signatures: Map<string, Uint8Array>;
}, metadata?: Record<string, unknown>): Promise<RelayerResponse>;
export declare function checkRelayerStatus(signature: string): Promise<RelayerResponse>;
export declare function relaySolTransfer(sender: string, recipient: string, amount: number, _getLatestBlockhash: () => Promise<{
    blockhash: string;
    lastValidBlockHeight: bigint;
}>): Promise<string>;
export {};
//# sourceMappingURL=relayer.d.ts.map