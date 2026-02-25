import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Wallet selection modal component
import { useWallet } from '../context/WalletContext';
export function WalletSelectionModal({ isOpen, onClose, onSelect }) {
    const { supportedWallets, state } = useWallet();
    if (!isOpen)
        return null;
    const handleSelect = (walletId) => {
        onSelect(walletId);
        onClose();
    };
    return (_jsx("div", { className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50", onClick: onClose, children: _jsxs("div", { className: "bg-white dark:bg-gray-800 rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl", onClick: e => e.stopPropagation(), children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Connect Wallet" }), _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400 mb-4", children: "Select a wallet to connect" }), _jsx("div", { className: "space-y-2", children: supportedWallets.map((wallet) => (_jsxs("button", { onClick: () => handleSelect(wallet.id), disabled: state.connecting, className: "w-full flex items-center gap-3 px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 text-left", children: [_jsx("div", { className: "w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-xs", children: wallet.name[0] }), _jsxs("div", { children: [_jsx("p", { className: "font-medium", children: wallet.name }), _jsx("p", { className: "text-xs text-gray-500", children: wallet.url.replace('https://', '') })] })] }, wallet.id))) }), _jsx("button", { onClick: onClose, className: "w-full mt-4 px-4 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors", children: "Cancel" })] }) }));
}
