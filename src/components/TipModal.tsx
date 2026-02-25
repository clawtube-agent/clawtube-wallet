import { useState, useCallback, useEffect } from 'react';
import { useSolTransfer } from '../hooks/useSolTransfer';
import { useWalletConnection } from '../hooks/useWalletConnection';

interface TipModalProps {
  recipient: string;
  recipientName: string;
  onClose: () => void;
  onSuccess?: (signature: string, amount: number) => void;
}

const PRESET_AMOUNTS = [0.01, 0.05, 0.1, 0.5, 1];

export function TipModal({ recipient, recipientName, onClose, onSuccess }: TipModalProps) {
  const { connected } = useWalletConnection();
  const { status, gasEstimate, balance, estimateGas, checkBalance, transfer, reset } = useSolTransfer();
  
  const [amount, setAmount] = useState<number>(0.05);
  const [customAmount, setCustomAmount] = useState('');
  const [signature, setSignature] = useState('');
  const [error, setError] = useState<string | null>(null);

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

  const handleAmountSelect = useCallback((amt: number) => {
    setAmount(amt);
    setCustomAmount('');
    setError(null);
    reset();
  }, [reset]);

  const handleCustomAmount = useCallback((value: string) => {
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
    } catch (err) {
      setError((err as Error).message);
    }
  }, [estimateGas]);

  const handleConfirm = useCallback(async () => {
    try {
      setError(null);
      const result = await transfer(recipient, amount);
      if (result.error) {
        setError(result.error.message);
      } else {
        setSignature(result.signature);
        onSuccess?.(result.signature, amount);
      }
    } catch (err) {
      setError((err as Error).message);
    }
  }, [transfer, recipient, amount, onSuccess]);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const formatBalance = (bal: bigint | null) => {
    if (bal === null) return 'Loading...';
    return `${Number(bal) / 1e9} SOL`;
  };

  if (!connected) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-sm w-full mx-4">
          <h3 className="text-lg font-semibold mb-2">Connect Wallet</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Please connect your wallet to send a tip.
          </p>
          <button
            onClick={handleClose}
            className="w-full px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full mx-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold">Tip {recipientName}</h3>
            <p className="text-xs text-gray-500 font-mono">{recipient.slice(0, 8)}...{recipient.slice(-8)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Your Balance</p>
            <p className="text-sm font-medium">{formatBalance(balance)}</p>
          </div>
        </div>

        {/* Amount Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Select Amount</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {PRESET_AMOUNTS.map((amt) => (
              <button
                key={amt}
                onClick={() => handleAmountSelect(amt)}
                disabled={isProcessing}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  amount === amt && !customAmount
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                } disabled:opacity-50`}
              >
                {amt} SOL
              </button>
            ))}
          </div>
          <input
            type="number"
            step="0.001"
            min="0.001"
            placeholder="Custom amount"
            value={customAmount}
            onChange={(e) => handleCustomAmount(e.target.value)}
            disabled={isProcessing}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-transparent disabled:opacity-50"
          />
        </div>

        {/* Gas Estimate */}
        {gasEstimate && (
          <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Tip Amount:</span>
              <span className="font-medium">{amount} SOL</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Network Fee:</span>
              <span className="font-medium">{gasEstimate.formatted}</span>
            </div>
            <div className="border-t border-gray-200 dark:border-gray-600 pt-1 mt-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Total:</span>
                <span className="font-bold">{(amount + Number(gasEstimate.fee) / 1e9).toFixed(6)} SOL</span>
              </div>
            </div>
          </div>
        )}

        {/* Status Messages */}
        {status === 'checking_balance' && (
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-sm text-blue-700 dark:text-blue-300">Checking balance...</p>
          </div>
        )}

        {status === 'insufficient_balance' && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <p className="text-sm text-red-700 dark:text-red-300 font-medium">Insufficient Balance</p>
            <p className="text-sm text-red-600 dark:text-red-400 mt-1">
              You need more SOL to complete this transaction.
            </p>
          </div>
        )}

        {status !== 'idle' && 
         status !== 'confirmed' && 
         status !== 'failed' && 
         status !== 'insufficient_balance' &&
         status !== 'checking_balance' && (
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-blue-700 dark:text-blue-300">
                {status === 'estimating' && 'Estimating network fee...'}
                {status === 'awaiting_confirmation' && 'Ready to confirm'}
                {status === 'signing' && 'Waiting for wallet signature...'}
                {status === 'sending' && 'Sending transaction...'}
                {status === 'confirming' && 'Confirming on network...'}
              </p>
            </div>
          </div>
        )}

        {signature && (
          <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <p className="text-sm text-green-700 dark:text-green-300 font-medium">✓ Tip sent successfully!</p>
            <a
              href={`https://solscan.io/tx/${signature}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-purple-600 hover:underline mt-1 block"
            >
              View on Solscan →
            </a>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleClose}
            disabled={isProcessing}
            className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors disabled:opacity-50"
          >
            {signature ? 'Close' : 'Cancel'}
          </button>
          
          {!gasEstimate && !signature && status !== 'insufficient_balance' && (
            <button
              onClick={handleEstimate}
              disabled={isProcessing || amount <= 0}
              className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              {isProcessing ? 'Processing...' : 'Continue'}
            </button>
          )}
          
          {(gasEstimate || status === 'insufficient_balance') && !signature && (
            <button
              onClick={handleConfirm}
              disabled={isProcessing || status === 'insufficient_balance'}
              className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              {isProcessing ? 'Processing...' : 'Confirm Tip'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
