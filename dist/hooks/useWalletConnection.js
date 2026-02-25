import { useCallback } from 'react';
import { useWallet } from '../context/WalletContext';
export function useWalletConnection() {
    const { state, connect, disconnect } = useWallet();
    const handleConnect = useCallback(async (options) => {
        await connect(options.walletName, options.silent);
    }, [connect]);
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
