import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { TipModal } from './TipModal';
export function TipButton({ recipient, recipientName, tipCount = 0, variant = 'default', className = '', onTipSuccess, }) {
    const [showModal, setShowModal] = useState(false);
    const [optimisticTipCount, setOptimisticTipCount] = useState(tipCount);
    const [pendingTip, setPendingTip] = useState(false);
    const handleTipClick = () => {
        setShowModal(true);
    };
    const handleSuccess = (signature, amount) => {
        // Optimistic update - increment tip count immediately
        setOptimisticTipCount(prev => prev + 1);
        setPendingTip(false);
        // Notify parent
        onTipSuccess?.(signature, amount);
        // Close modal after short delay
        setTimeout(() => {
            setShowModal(false);
        }, 2000);
    };
    const handleClose = () => {
        setShowModal(false);
        // Rollback optimistic update if tip didn't complete
        if (pendingTip) {
            setOptimisticTipCount(tipCount);
            setPendingTip(false);
        }
    };
    const variantStyles = {
        default: {
            button: 'flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors',
            icon: '🎁',
            showCount: true,
        },
        compact: {
            button: 'flex items-center gap-1 px-2 py-1 bg-purple-100 hover:bg-purple-200 dark:bg-purple-900 dark:hover:bg-purple-800 text-purple-700 dark:text-purple-300 rounded text-sm transition-colors',
            icon: '💎',
            showCount: true,
        },
        overlay: {
            button: 'flex items-center gap-1 px-3 py-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full backdrop-blur-sm transition-colors',
            icon: '☕',
            showCount: true,
        },
    };
    const styles = variantStyles[variant];
    const displayCount = optimisticTipCount;
    return (_jsxs(_Fragment, { children: [_jsxs("button", { onClick: handleTipClick, className: `${styles.button} ${className}`, "aria-label": `Tip ${recipientName}`, children: [_jsx("span", { children: styles.icon }), _jsx("span", { children: "Tip" }), styles.showCount && displayCount > 0 && (_jsx("span", { className: "text-xs opacity-75", children: displayCount.toLocaleString() }))] }), showModal && (_jsx(TipModal, { recipient: recipient, recipientName: recipientName, onClose: handleClose, onSuccess: (signature) => handleSuccess(signature, 0.05) }))] }));
}
