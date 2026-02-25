interface TipModalProps {
    recipient: string;
    recipientName: string;
    onClose: () => void;
    onSuccess?: (signature: string, amount: number) => void;
}
export declare function TipModal({ recipient, recipientName, onClose, onSuccess }: TipModalProps): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=TipModal.d.ts.map