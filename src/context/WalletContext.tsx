import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { SupportedWallet, ConnectionState, WalletInfo } from '../types/payments';

// Wallet Standard types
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
  connect: (options?: { silent?: boolean }) => Promise<{ accounts: WalletAccount[] }>;
  disconnect: () => Promise<void>;
  signMessage?: (message: Uint8Array) => Promise<{ signature: Uint8Array }>;
  signTransaction?: (transaction: Uint8Array) => Promise<{ signedTransaction: Uint8Array }>;
  signAndSendTransaction?: (transaction: Uint8Array) => Promise<{ signature: string }>;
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

const WalletContext = createContext<WalletContextType | null>(null);

const SUPPORTED_WALLET_INFO: WalletInfo[] = [
  { name: 'Phantom', id: 'phantom', url: 'https://phantom.app', icon: '/wallets/phantom.svg' },
  { name: 'Solflare', id: 'solflare', url: 'https://solflare.com', icon: '/wallets/solflare.svg' },
  { name: 'Backpack', id: 'backpack', url: 'https://backpack.app', icon: '/wallets/backpack.svg' },
];

const RECONNECT_KEY = 'clawtube_wallet_reconnect';
const RECONNECT_DELAY = 1000;

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ConnectionState>({
    connected: false,
    connecting: false,
    disconnecting: false,
    wallet: null,
    address: null,
    error: null,
  });
  const [wallet, setWallet] = useState<StandardWallet | null>(null);
  const disconnectListenerRef = useRef<(() => void) | null>(null);
  const accountChangeListenerRef = useRef<(() => void) | null>(null);

  // Get wallet adapter from window
  const getWalletAdapter = useCallback((walletId: SupportedWallet): StandardWallet | null => {
    switch (walletId) {
      case 'phantom':
        return window.phantom?.solana || null;
      case 'solflare':
        return window.solflare || null;
      case 'backpack':
        return window.backpack || null;
      default:
        return null;
    }
  }, []);

  // Setup wallet event listeners
  const setupListeners = useCallback((walletAdapter: StandardWallet) => {
    // Cleanup previous listeners
    if (disconnectListenerRef.current) {
      disconnectListenerRef.current();
    }
    if (accountChangeListenerRef.current) {
      accountChangeListenerRef.current();
    }

    // Setup disconnect listener
    if (walletAdapter.on) {
      disconnectListenerRef.current = walletAdapter.on('disconnect', () => {
        localStorage.removeItem(RECONNECT_KEY);
        setState({
          connected: false,
          connecting: false,
          disconnecting: false,
          wallet: null,
          address: null,
          error: null,
        });
        setWallet(null);
      });

      accountChangeListenerRef.current = walletAdapter.on('accountsChanged', () => {
        // Refresh connection on account change
        if (walletAdapter.accounts[0]) {
          setState(prev => ({
            ...prev,
            address: walletAdapter.accounts[0].address,
          }));
        }
      });
    }
  }, []);

  // Connect to wallet
  const connect = useCallback(async (walletId: SupportedWallet, silent = false) => {
    setState(prev => ({ ...prev, connecting: true, error: null }));

    try {
      const walletAdapter = getWalletAdapter(walletId);
      
      if (!walletAdapter) {
        throw new Error(`${walletId} wallet not found. Please install the wallet extension.`);
      }

      const result = await walletAdapter.connect({ silent });
      
      if (!result.accounts[0]) {
        throw new Error('No accounts found in wallet');
      }

      const address = result.accounts[0].address;

      // Persist for auto-reconnect
      localStorage.setItem(RECONNECT_KEY, walletId);

      setupListeners(walletAdapter);
      setWallet(walletAdapter);
      setState({
        connected: true,
        connecting: false,
        disconnecting: false,
        wallet: walletId,
        address,
        error: null,
      });
    } catch (error) {
      localStorage.removeItem(RECONNECT_KEY);
      setState(prev => ({
        ...prev,
        connecting: false,
        error: error as Error,
      }));
      throw error;
    }
  }, [getWalletAdapter, setupListeners]);

  // Disconnect wallet
  const disconnect = useCallback(async () => {
    setState(prev => ({ ...prev, disconnecting: true }));

    try {
      if (wallet?.disconnect) {
        await wallet.disconnect();
      }

      // Cleanup listeners
      if (disconnectListenerRef.current) {
        disconnectListenerRef.current();
      }
      if (accountChangeListenerRef.current) {
        accountChangeListenerRef.current();
      }
    } catch (error) {
      console.error('Disconnect error:', error);
    } finally {
      localStorage.removeItem(RECONNECT_KEY);
      setWallet(null);
      setState({
        connected: false,
        connecting: false,
        disconnecting: false,
        wallet: null,
        address: null,
        error: null,
      });
    }
  }, [wallet]);

  // Sign message
  const signMessage = useCallback(async (message: Uint8Array): Promise<Uint8Array> => {
    if (!wallet?.signMessage) {
      throw new Error('Wallet does not support message signing');
    }
    const result = await wallet.signMessage(message);
    return result.signature;
  }, [wallet]);

  // Sign transaction
  const signTransaction = useCallback(async (transaction: Uint8Array): Promise<Uint8Array> => {
    if (!wallet?.signTransaction) {
      throw new Error('Wallet does not support transaction signing');
    }
    const result = await wallet.signTransaction(transaction);
    return result.signedTransaction;
  }, [wallet]);

  // Sign and send transaction
  const signAndSendTransaction = useCallback(async (_transaction: Uint8Array): Promise<string> => {
    const signAndSend = wallet?.signAndSendTransaction;
    if (!signAndSend) {
      throw new Error('Wallet does not support sign and send');
    }
    // In real implementation, properly serialize the transaction
    // For now, return a mock signature for type checking
    const result = await signAndSend(new Uint8Array());
    return result.signature;
  }, [wallet]);

  // Auto-reconnect on mount
  useEffect(() => {
    const savedWallet = localStorage.getItem(RECONNECT_KEY) as SupportedWallet | null;
    if (!savedWallet) return undefined;
    const timer = setTimeout(() => {
      connect(savedWallet, true).catch(() => {
        // Silent fail on auto-reconnect
        localStorage.removeItem(RECONNECT_KEY);
      });
    }, RECONNECT_DELAY);
    return () => clearTimeout(timer);
  }, [connect]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (disconnectListenerRef.current) {
        disconnectListenerRef.current();
      }
      if (accountChangeListenerRef.current) {
        accountChangeListenerRef.current();
      }
    };
  }, []);

  return (
    <WalletContext.Provider
      value={{
        state,
        supportedWallets: SUPPORTED_WALLET_INFO,
        connect,
        disconnect,
        wallet,
        signMessage,
        signTransaction,
        signAndSendTransaction,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
}
