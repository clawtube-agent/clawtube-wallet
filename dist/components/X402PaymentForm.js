import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useX402Payment } from '../hooks/useX402Payment';
import { useWalletConnection } from '../hooks/useWalletConnection';
import { PaymentConfirmation } from './PaymentConfirmation';
export function X402PaymentForm({ onSuccess }) {
    const { connected } = useWalletConnection();
    const { status, createPayment, executePayment, reset } = useX402Payment();
    const [recipient, setRecipient] = useState('');
    const [amount, setAmount] = useState('');
    const [memo, setMemo] = useState('');
    const [request, setRequest] = useState(null);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const isProcessing = status !== 'idle' && status !== 'completed' && status !== 'failed';
    const handleCreate = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            const req = await createPayment(recipient, parseFloat(amount), memo);
            setRequest(req);
        }
        catch (err) {
            setError(err);
        }
    };
    const handleExecute = async () => {
        if (!request)
            return;
        try {
            const res = await executePayment(request);
            if (res.error) {
                setError(res.error);
            }
            else {
                setResult({ requestId: res.requestId, signature: res.signature });
                onSuccess?.({ requestId: res.requestId, signature: res.signature });
            }
        }
        catch (err) {
            setError(err);
        }
    };
    const handleReset = () => {
        reset();
        setRequest(null);
        setResult(null);
        setError(null);
        setRecipient('');
        setAmount('');
        setMemo('');
    };
    if (!connected) {
        return (_jsx("div", { className: "p-6 text-center", children: _jsx("p", { className: "text-gray-600 dark:text-gray-400", children: "Connect your wallet to make agent payments." }) }));
    }
    if (result) {
        return (_jsxs("div", { className: "p-6 space-y-4", children: [_jsx(PaymentConfirmation, { status: "completed", signature: result.signature, onClose: handleReset }), _jsxs("div", { className: "p-4 bg-gray-50 dark:bg-gray-800 rounded-lg", children: [_jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: "Request ID" }), _jsx("code", { className: "text-sm", children: result.requestId })] })] }));
    }
    return (_jsxs("div", { className: "p-6 space-y-4", children: [_jsx("h3", { className: "text-lg font-semibold", children: "Agent Payment (x402)" }), !request ? (_jsxs("form", { onSubmit: handleCreate, className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-1", children: "Recipient Address" }), _jsx("input", { type: "text", value: recipient, onChange: (e) => setRecipient(e.target.value), placeholder: "Solana address...", required: true, disabled: isProcessing, className: "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-transparent disabled:opacity-50" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-1", children: "Amount (SOL)" }), _jsx("input", { type: "number", step: "0.001", min: "0.001", value: amount, onChange: (e) => setAmount(e.target.value), placeholder: "0.00", required: true, disabled: isProcessing, className: "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-transparent disabled:opacity-50" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-1", children: "Memo (optional)" }), _jsx("input", { type: "text", value: memo, onChange: (e) => setMemo(e.target.value), placeholder: "Payment purpose...", disabled: isProcessing, className: "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-transparent disabled:opacity-50" })] }), error && (_jsx("div", { className: "p-3 bg-red-50 dark:bg-red-900/20 rounded-lg", children: _jsx("p", { className: "text-sm text-red-700 dark:text-red-300", children: error.message }) })), _jsx("button", { type: "submit", disabled: isProcessing || !recipient || !amount, className: "w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50", children: isProcessing ? 'Creating...' : 'Create Payment Request' })] })) : (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-2", children: [_jsxs("p", { className: "text-sm", children: [_jsx("span", { className: "text-gray-600 dark:text-gray-400", children: "To:" }), ' ', _jsxs("span", { className: "font-mono", children: [request.recipient.slice(0, 8), "...", request.recipient.slice(-8)] })] }), _jsxs("p", { className: "text-sm", children: [_jsx("span", { className: "text-gray-600 dark:text-gray-400", children: "Amount:" }), ' ', _jsxs("span", { className: "font-medium", children: [request.amount, " SOL"] })] }), request.memo && (_jsxs("p", { className: "text-sm", children: [_jsx("span", { className: "text-gray-600 dark:text-gray-400", children: "Memo:" }), ' ', request.memo] }))] }), _jsx(PaymentConfirmation, { status: status, error: error, onRetry: handleExecute, onClose: handleReset }), status === 'idle' && (_jsxs("div", { className: "flex gap-3", children: [_jsx("button", { onClick: handleReset, className: "flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors", children: "Cancel" }), _jsx("button", { onClick: handleExecute, className: "flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors", children: "Execute Payment" })] }))] }))] }));
}
