import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
const WalletContext = createContext(null);
const SUPPORTED_WALLET_INFO = [
    { name: 'Phantom', id: 'phantom', url: 'https://phantom.app', icon: '/wallets/phantom.svg' },
    { name: 'Solflare', id: 'solflare', url: 'https://solflare.com', icon: '/wallets/solflare.svg' },
    { name: 'Backpack', id: 'backpack', url: 'https://backpack.app', icon: '/wallets/backpack.svg' },
];
const RECONNECT_KEY = 'clawtube_wallet_reconnect';
const RECONNECT_DELAY = 1000;
export function WalletProvider({ children }) {
    const [state, setState] = useState({
        connected: false,
        connecting: false,
        disconnecting: false,
        wallet: null,
        address: null,
        error: null,
    });
    const [wallet, setWallet] = useState(null);
    const disconnectListenerRef = useRef(null);
    const accountChangeListenerRef = useRef(null);
    // Get wallet adapter from window
    const getWalletAdapter = useCallback((walletId) => {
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
    const setupListeners = useCallback((walletAdapter) => {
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
    const connect = useCallback(async (walletId, silent = false) => {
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
        }
        catch (error) {
            localStorage.removeItem(RECONNECT_KEY);
            setState(prev => ({
                ...prev,
                connecting: false,
                error: error,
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
        }
        catch (error) {
            console.error('Disconnect error:', error);
        }
        finally {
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
    const signMessage = useCallback(async (message) => {
        if (!wallet?.signMessage) {
            throw new Error('Wallet does not support message signing');
        }
        const result = await wallet.signMessage(message);
        return result.signature;
    }, [wallet]);
    // Sign transaction
    const signTransaction = useCallback(async (transaction) => {
        if (!wallet?.signTransaction) {
            throw new Error('Wallet does not support transaction signing');
        }
        const result = await wallet.signTransaction(transaction);
        return result.signedTransaction;
    }, [wallet]);
    // Sign and send transaction
    const signAndSendTransaction = useCallback(async (_transaction) => {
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
        const savedWallet = localStorage.getItem(RECONNECT_KEY);
        if (!savedWallet)
            return undefined;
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
    return (_jsx(WalletContext.Provider, { value: {
            state,
            supportedWallets: SUPPORTED_WALLET_INFO,
            connect,
            disconnect,
            wallet,
            signMessage,
            signTransaction,
            signAndSendTransaction,
        }, children: children }));
}
export function useWallet() {
    const context = useContext(WalletContext);
    if (!context) {
        throw new Error('useWallet must be used within WalletProvider');
    }
    return context;
}
