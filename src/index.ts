// Main exports for @clawtube/wallet

// Context
export { WalletProvider, useWallet } from './context/WalletContext';

// Hooks
export { useWalletConnection } from './hooks/useWalletConnection';
export { useSolTransfer, type TransferStatus, type TransferResult } from './hooks/useSolTransfer';
export { useX402Payment, type X402Status, type X402Result } from './hooks/useX402Payment';
export { usePaymentHistory, type PaymentRecord } from './hooks/usePaymentHistory';

// Components
export { WalletButton } from './components/WalletButton';
export { WalletSelectionModal } from './components/WalletSelectionModal';
export { TipButton } from './components/TipButton';
export { TipModal } from './components/TipModal';
export { PaymentConfirmation } from './components/PaymentConfirmation';
export { X402PaymentForm } from './components/X402PaymentForm';

// Lib
export { SUPPORTED_WALLETS, CONNECTION_CONFIG, rpcCall } from './lib/wallet-client';
export { X402_CONFIG, createX402Headers, parseX402Response, type X402Response } from './lib/x402-client';
export { submitViaRelayer, checkRelayerStatus, relaySolTransfer } from './lib/relayer';
export { getTransactionMonitor, TransactionMonitor, type TransactionStatus, type StatusUpdate } from './lib/transaction-monitor';

// Types
export type {
  SupportedWallet,
  WalletInfo,
  PaymentType,
  PaymentRequest,
  X402PaymentPayload,
  GasEstimate,
  ConnectionState,
  TransactionConfig,
} from './types/payments';
export { DEFAULT_TRANSACTION_CONFIG } from './types/payments';
