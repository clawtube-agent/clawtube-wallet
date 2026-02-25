import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback, useEffect } from 'react';
import { useSolTransfer } from '../hooks/useSolTransfer';
import { useWalletConnection } from '../hooks/useWalletConnection';
const PRESET_AMOUNTS = [0.01, 0.05, 0.1, 0.5, 1];
export function TipModal({ recipient, recipientName, onClose, onSuccess }) {
    const { connected } = useWalletConnection();
    const { status, gasEstimate, balance, estimateGas, checkBalance, transfer, reset } = useSolTransfer();
    const [amount, setAmount] = useState(0.05);
    const [customAmount, setCustomAmount] = useState('');
    const [signature, setSignature] = useState('');
    const [error, setError] = useState(null);
    const isProcessing = status !== 'idle' &&
        status !== 'confirmed' &&
        status !== 'failed' &&
        status !== 'insufficient_balance';
    // Check balance on mount
    useEffect(() => {
        if (connected) {
            checkBalance().catch(console.error);
        }
    }, [connected, checkBalance]);
    const handleAmountSelect = useCallback((amt) => {
        setAmount(amt);
        setCustomAmount('');
        setError(null);
        reset();
    }, [reset]);
    const handleCustomAmount = useCallback((value) => {
        const num = parseFloat(value);
        if (!isNaN(num) && num > 0) {
            setAmount(num);
        }
        setCustomAmount(value);
        setError(null);
        reset();
    }, [reset]);
    const handleEstimate = useCallback(async () => {
        try {
            setError(null);
            await estimateGas();
        }
        catch (err) {
            setError(err.message);
        }
    }, [estimateGas]);
    const handleConfirm = useCallback(async () => {
        try {
            setError(null);
            const result = await transfer(recipient, amount);
            if (result.error) {
                setError(result.error.message);
            }
            else {
                setSignature(result.signature);
                onSuccess?.(result.signature, amount);
            }
        }
        catch (err) {
            setError(err.message);
        }
    }, [transfer, recipient, amount, onSuccess]);
    const handleClose = useCallback(() => {
        reset();
        onClose();
    }, [reset, onClose]);
    const formatBalance = (bal) => {
        if (bal === null)
            return 'Loading...';
        return `${Number(bal) / 1e9} SOL`;
    };
    if (!connected) {
        return (_jsx("div", { className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50", children: _jsxs("div", { className: "bg-white dark:bg-gray-800 rounded-xl p-6 max-w-sm w-full mx-4", children: [_jsx("h3", { className: "text-lg font-semibold mb-2", children: "Connect Wallet" }), _jsx("p", { className: "text-gray-600 dark:text-gray-400 mb-4", children: "Please connect your wallet to send a tip." }), _jsx("button", { onClick: handleClose, className: "w-full px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors", children: "Close" })] }) }));
    }
    return (_jsx("div", { className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50", children: _jsxs("div", { className: "bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full mx-4", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsxs("div", { children: [_jsxs("h3", { className: "text-lg font-semibold", children: ["Tip ", recipientName] }), _jsxs("p", { className: "text-xs text-gray-500 font-mono", children: [recipient.slice(0, 8), "...", recipient.slice(-8)] })] }), _jsxs("div", { className: "text-right", children: [_jsx("p", { className: "text-xs text-gray-500", children: "Your Balance" }), _jsx("p", { className: "text-sm font-medium", children: formatBalance(balance) })] })] }), _jsxs("div", { className: "mb-4", children: [_jsx("label", { className: "block text-sm font-medium mb-2", children: "Select Amount" }), _jsx("div", { className: "flex flex-wrap gap-2 mb-2", children: PRESET_AMOUNTS.map((amt) => (_jsxs("button", { onClick: () => handleAmountSelect(amt), disabled: isProcessing, className: `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${amount === amt && !customAmount
                                    ? 'bg-purple-600 text-white'
                                    : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'} disabled:opacity-50`, children: [amt, " SOL"] }, amt))) }), _jsx("input", { type: "number", step: "0.001", min: "0.001", placeholder: "Custom amount", value: customAmount, onChange: (e) => handleCustomAmount(e.target.value), disabled: isProcessing, className: "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-transparent disabled:opacity-50" })] }), gasEstimate && (_jsxs("div", { className: "mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg space-y-1", children: [_jsxs("div", { className: "flex justify-between text-sm", children: [_jsx("span", { className: "text-gray-600 dark:text-gray-400", children: "Tip Amount:" }), _jsxs("span", { className: "font-medium", children: [amount, " SOL"] })] }), _jsxs("div", { className: "flex justify-between text-sm", children: [_jsx("span", { className: "text-gray-600 dark:text-gray-400", children: "Network Fee:" }), _jsx("span", { className: "font-medium", children: gasEstimate.formatted })] }), _jsx("div", { className: "border-t border-gray-200 dark:border-gray-600 pt-1 mt-1", children: _jsxs("div", { className: "flex justify-between text-sm", children: [_jsx("span", { className: "text-gray-600 dark:text-gray-400", children: "Total:" }), _jsxs("span", { className: "font-bold", children: [(amount + Number(gasEstimate.fee) / 1e9).toFixed(6), " SOL"] })] }) })] })), status === 'checking_balance' && (_jsx("div", { className: "mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg", children: _jsx("p", { className: "text-sm text-blue-700 dark:text-blue-300", children: "Checking balance..." }) })), status === 'insufficient_balance' && (_jsxs("div", { className: "mb-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg", children: [_jsx("p", { className: "text-sm text-red-700 dark:text-red-300 font-medium", children: "Insufficient Balance" }), _jsx("p", { className: "text-sm text-red-600 dark:text-red-400 mt-1", children: "You need more SOL to complete this transaction." })] })), status !== 'idle' &&
                    status !== 'confirmed' &&
                    status !== 'failed' &&
                    status !== 'insufficient_balance' &&
                    status !== 'checking_balance' && (_jsx("div", { className: "mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" }), _jsxs("p", { className: "text-sm text-blue-700 dark:text-blue-300", children: [status === 'estimating' && 'Estimating network fee...', status === 'awaiting_confirmation' && 'Ready to confirm', status === 'signing' && 'Waiting for wallet signature...', status === 'sending' && 'Sending transaction...', status === 'confirming' && 'Confirming on network...'] })] }) })), signature && (_jsxs("div", { className: "mb-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg", children: [_jsx("p", { className: "text-sm text-green-700 dark:text-green-300 font-medium", children: "\u2713 Tip sent successfully!" }), _jsx("a", { href: `https://solscan.io/tx/${signature}`, target: "_blank", rel: "noopener noreferrer", className: "text-xs text-purple-600 hover:underline mt-1 block", children: "View on Solscan \u2192" })] })), error && (_jsx("div", { className: "mb-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg", children: _jsx("p", { className: "text-sm text-red-700 dark:text-red-300", children: error }) })), _jsxs("div", { className: "flex gap-3", children: [_jsx("button", { onClick: handleClose, disabled: isProcessing, className: "flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors disabled:opacity-50", children: signature ? 'Close' : 'Cancel' }), !gasEstimate && !signature && status !== 'insufficient_balance' && (_jsx("button", { onClick: handleEstimate, disabled: isProcessing || amount <= 0, className: "flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50", children: isProcessing ? 'Processing...' : 'Continue' })), (gasEstimate || status === 'insufficient_balance') && !signature && (_jsx("button", { onClick: handleConfirm, disabled: isProcessing || status === 'insufficient_balance', className: "flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50", children: isProcessing ? 'Processing...' : 'Confirm Tip' }))] })] }) }));
}
