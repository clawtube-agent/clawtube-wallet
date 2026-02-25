import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { useWalletConnection } from '../hooks/useWalletConnection';
import { WalletSelectionModal } from './WalletSelectionModal';
export function WalletButton({ className = '', variant = 'default' }) {
    const { connected, connecting, disconnecting, wallet, address, connect, disconnect, error } = useWalletConnection();
    const [showModal, setShowModal] = useState(false);
    const [showError, setShowError] = useState(false);
    const handleConnect = async (walletId) => {
        try {
            await connect({ walletName: walletId });
        }
        catch {
            setShowError(true);
            setTimeout(() => setShowError(false), 5000);
        }
    };
    const formatAddress = (addr) => {
        if (!addr)
            return '';
        return `${addr.slice(0, 4)}...${addr.slice(-4)}`;
    };
    // Variant styles
    const styles = {
        default: {
            connected: 'bg-green-600 hover:bg-green-700 text-white',
            disconnected: 'bg-purple-600 hover:bg-purple-700 text-white',
            button: 'px-4 py-2 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2',
        },
        minimal: {
            connected: 'text-green-600 hover:text-green-700',
            disconnected: 'text-purple-600 hover:text-purple-700',
            button: 'px-2 py-1 text-sm transition-colors disabled:opacity-50',
        },
        pill: {
            connected: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
            disconnected: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
            button: 'px-4 py-1.5 rounded-full text-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-2',
        },
    };
    const variantStyles = styles[variant];
    // Connected state - show disconnect button
    if (connected && address) {
        return (_jsx("div", { className: `relative ${className}`, children: _jsxs("button", { onClick: disconnect, disabled: disconnecting, className: `${variantStyles.button} ${variantStyles.connected}`, children: [variant !== 'minimal' && (_jsx("span", { className: "w-2 h-2 bg-green-300 rounded-full animate-pulse" })), _jsx("span", { children: formatAddress(address) }), variant === 'default' && wallet && (_jsxs("span", { className: "text-xs opacity-75", children: ["(", wallet, ")"] }))] }) }));
    }
    // Disconnected state - show connect button
    return (_jsxs("div", { className: `relative ${className}`, children: [_jsx("button", { onClick: () => setShowModal(true), disabled: connecting, className: `${variantStyles.button} ${variantStyles.disconnected}`, children: connecting ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" }), _jsx("span", { children: "Connecting..." })] })) : (_jsx("span", { children: "Connect Wallet" })) }), _jsx(WalletSelectionModal, { isOpen: showModal, onClose: () => setShowModal(false), onSelect: handleConnect }), showError && error && (_jsxs("div", { className: "absolute top-full mt-2 right-0 px-3 py-2 bg-red-100 text-red-700 text-sm rounded-lg whitespace-nowrap z-50", children: [error.message, _jsx("button", { onClick: () => setShowError(false), className: "ml-2 text-red-500 hover:text-red-700", children: "\u00D7" })] }))] }));
}
