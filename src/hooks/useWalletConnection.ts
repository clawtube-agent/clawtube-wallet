import { useCallback } from 'react';
import { useWallet } from '../context/WalletContext';

export interface WalletConnectionResult {
  connected: boolean;
  connecting: boolean;
  disconnecting: boolean;
  wallet: string | null;
  address: string | null;
  error: Error | null;
  connect: (options: { walletName: string; silent?: boolean }) => Promise<void>;
  disconnect: () => Promise<void>;
}

export function useWalletConnection(): WalletConnectionResult {
  const { state, connect, disconnect } = useWallet();

  const handleConnect = useCallback(
    async (options: { walletName: string; silent?: boolean }) => {
      await connect(options.walletName as 'phantom' | 'solflare' | 'backpack', options.silent);
    },
    [connect]
  );

  return {
    connected: state.connected,
    connecting: state.connecting,
    disconnecting: state.disconnecting,
    wallet: state.wallet,
    address: state.address,
    error: state.error,
    connect: handleConnect,
    disconnect,
  };
}
