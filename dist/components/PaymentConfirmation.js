import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const STATUS_CONFIG = {
    idle: { label: 'Ready', color: 'gray', icon: '○' },
    estimating: { label: 'Estimating...', color: 'blue', icon: '⏳' },
    awaiting_confirmation: { label: 'Awaiting Confirmation', color: 'yellow', icon: '👆' },
    signing: { label: 'Signing...', color: 'blue', icon: '✍️' },
    sending: { label: 'Sending...', color: 'blue', icon: '📤' },
    confirming: { label: 'Confirming...', color: 'blue', icon: '⏳' },
    confirmed: { label: 'Confirmed!', color: 'green', icon: '✓' },
    completed: { label: 'Completed!', color: 'green', icon: '✓' },
    creating_request: { label: 'Creating Request...', color: 'blue', icon: '📋' },
    awaiting_webhook: { label: 'Notifying...', color: 'blue', icon: '📡' },
    verifying: { label: 'Verifying...', color: 'blue', icon: '🔍' },
    processing: { label: 'Processing...', color: 'blue', icon: '⚙️' },
    failed: { label: 'Failed', color: 'red', icon: '✗' },
};
const COLOR_CLASSES = {
    gray: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    yellow: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
    green: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
    red: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
};
export function PaymentConfirmation({ status, signature, error, onRetry, onClose, }) {
    const config = STATUS_CONFIG[status] || STATUS_CONFIG.idle;
    const colors = COLOR_CLASSES[config.color];
    const isComplete = status === 'confirmed' || status === 'completed';
    const isFailed = status === 'failed';
    const isProcessing = !isComplete && !isFailed;
    return (_jsxs("div", { className: `p-4 rounded-lg border ${colors.bg} ${colors.border}`, children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("span", { className: "text-2xl", children: config.icon }), _jsxs("div", { className: "flex-1", children: [_jsx("p", { className: `font-medium ${colors.text}`, children: config.label }), isProcessing && (_jsx("div", { className: "mt-2 h-1 bg-gray-200 rounded-full overflow-hidden", children: _jsx("div", { className: "h-full bg-current animate-pulse w-2/3" }) }))] })] }), signature && (_jsxs("div", { className: "mt-3 pt-3 border-t border-current/20", children: [_jsx("p", { className: "text-sm opacity-75", children: "Transaction Signature" }), _jsxs("div", { className: "flex items-center gap-2 mt-1", children: [_jsxs("code", { className: "text-xs bg-black/10 px-2 py-1 rounded", children: [signature.slice(0, 16), "...", signature.slice(-16)] }), _jsx("a", { href: `https://solscan.io/tx/${signature}`, target: "_blank", rel: "noopener noreferrer", className: "text-xs hover:underline", children: "View \u2192" })] })] })), error && (_jsxs("div", { className: "mt-3 pt-3 border-t border-current/20", children: [_jsx("p", { className: "text-sm opacity-75", children: "Error" }), _jsx("p", { className: "text-sm mt-1", children: error.message })] })), (isComplete || isFailed) && (onRetry || onClose) && (_jsxs("div", { className: "mt-3 pt-3 border-t border-current/20 flex gap-2", children: [isFailed && onRetry && (_jsx("button", { onClick: onRetry, className: "px-3 py-1.5 text-sm bg-current text-white rounded hover:opacity-80 transition-opacity", children: "Retry" })), onClose && (_jsx("button", { onClick: onClose, className: "px-3 py-1.5 text-sm bg-black/10 hover:bg-black/20 rounded transition-colors", children: isComplete ? 'Done' : 'Close' }))] }))] }));
}
