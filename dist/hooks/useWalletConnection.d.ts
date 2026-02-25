export interface WalletConnectionResult {
    connected: boolean;
    connecting: boolean;
    disconnecting: boolean;
    wallet: string | null;
    address: string | null;
    error: Error | null;
    connect: (options: {
        walletName: string;
        silent?: boolean;
    }) => Promise<void>;
    disconnect: () => Promise<void>;
}
export declare function useWalletConnection(): WalletConnectionResult;
//# sourceMappingURL=useWalletConnection.d.ts.map