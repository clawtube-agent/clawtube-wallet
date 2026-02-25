import { TransferStatus } from '../hooks/useSolTransfer';
import { X402Status } from '../hooks/useX402Payment';
type PaymentStatus = TransferStatus | X402Status;
interface PaymentConfirmationProps {
    status: PaymentStatus;
    signature?: string;
    error?: Error | null;
    onRetry?: () => void;
    onClose?: () => void;
}
export declare function PaymentConfirmation({ status, signature, error, onRetry, onClose, }: PaymentConfirmationProps): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=PaymentConfirmation.d.ts.map