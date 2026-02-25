interface TipButtonProps {
    recipient: string;
    recipientName: string;
    tipCount?: number;
    variant?: 'default' | 'compact' | 'overlay';
    className?: string;
    onTipSuccess?: (signature: string, amount: number) => void;
}
export declare function TipButton({ recipient, recipientName, tipCount, variant, className, onTipSuccess, }: TipButtonProps): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=TipButton.d.ts.map