import React from 'react';
import type { SupportedWallet, ConnectionState, WalletInfo } from '../types/payments';
interface WalletAccount {
    address: string;
    publicKey: Uint8Array;
    chains: string[];
    features: string[];
}
interface StandardWallet {
    name: string;
    icon: string;
    chains: string[];
    features: Record<string, unknown>;
    accounts: WalletAccount[];
    connect: (options?: {
        silent?: boolean;
    }) => Promise<{
        accounts: WalletAccount[];
    }>;
    disconnect: () => Promise<void>;
    signMessage?: (message: Uint8Array) => Promise<{
        signature: Uint8Array;
    }>;
    signTransaction?: (transaction: Uint8Array) => Promise<{
        signedTransaction: Uint8Array;
    }>;
    signAndSendTransaction?: (transaction: Uint8Array) => Promise<{
        signature: string;
    }>;
    on?: (event: string, callback: () => void) => () => void;
}
declare global {
    interface Window {
        phantom?: {
            solana?: StandardWallet;
        };
        solflare?: StandardWallet;
        backpack?: StandardWallet;
    }
}
interface WalletContextType {
    state: ConnectionState;
    supportedWallets: WalletInfo[];
    connect: (walletId: SupportedWallet, silent?: boolean) => Promise<void>;
    disconnect: () => Promise<void>;
    wallet: StandardWallet | null;
    signMessage: (message: Uint8Array) => Promise<Uint8Array>;
    signTransaction: (transaction: Uint8Array) => Promise<Uint8Array>;
    signAndSendTransaction: (transaction: Uint8Array) => Promise<string>;
}
export declare function WalletProvider({ children }: {
    children: React.ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function useWallet(): WalletContextType;
export {};
//# sourceMappingURL=WalletContext.d.ts.map