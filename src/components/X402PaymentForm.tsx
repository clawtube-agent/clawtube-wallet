import React, { useState } from 'react';
import { useX402Payment, X402PaymentRequest } from '../hooks/useX402Payment';
import { useWalletConnection } from '../hooks/useWalletConnection';
import { PaymentConfirmation } from './PaymentConfirmation';

interface X402PaymentFormProps {
  onSuccess?: (result: { requestId: string; signature: string }) => void;
}

export function X402PaymentForm({ onSuccess }: X402PaymentFormProps) {
  const { connected } = useWalletConnection();
  const { status, createPayment, executePayment, reset } = useX402Payment();

  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [request, setRequest] = useState<X402PaymentRequest | null>(null);
  const [result, setResult] = useState<{ requestId: string; signature: string } | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const isProcessing = status !== 'idle' && status !== 'completed' && status !== 'failed';

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    try {
      const req = await createPayment(recipient, parseFloat(amount), memo);
      setRequest(req);
    } catch (err) {
      setError(err as Error);
    }
  };

  const handleExecute = async () => {
    if (!request) return;
    
    try {
      const res = await executePayment(request);
      if (res.error) {
        setError(res.error);
      } else {
        setResult({ requestId: res.requestId, signature: res.signature });
        onSuccess?.({ requestId: res.requestId, signature: res.signature });
      }
    } catch (err) {
      setError(err as Error);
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
    return (
      <div className="p-6 text-center">
        <p className="text-gray-600 dark:text-gray-400">
          Connect your wallet to make agent payments.
        </p>
      </div>
    );
  }

  if (result) {
    return (
      <div className="p-6 space-y-4">
        <PaymentConfirmation
          status="completed"
          signature={result.signature}
          onClose={handleReset}
        />
        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400">Request ID</p>
          <code className="text-sm">{result.requestId}</code>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <h3 className="text-lg font-semibold">Agent Payment (x402)</h3>
      
      {!request ? (
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Recipient Address</label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="Solana address..."
              required
              disabled={isProcessing}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-transparent disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Amount (SOL)</label>
            <input
              type="number"
              step="0.001"
              min="0.001"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
              disabled={isProcessing}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-transparent disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Memo (optional)</label>
            <input
              type="text"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="Payment purpose..."
              disabled={isProcessing}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-transparent disabled:opacity-50"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <p className="text-sm text-red-700 dark:text-red-300">{error.message}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isProcessing || !recipient || !amount}
            className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            {isProcessing ? 'Creating...' : 'Create Payment Request'}
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-2">
            <p className="text-sm">
              <span className="text-gray-600 dark:text-gray-400">To:</span>{' '}
              <span className="font-mono">{request.recipient.slice(0, 8)}...{request.recipient.slice(-8)}</span>
            </p>
            <p className="text-sm">
              <span className="text-gray-600 dark:text-gray-400">Amount:</span>{' '}
              <span className="font-medium">{request.amount} SOL</span>
            </p>
            {request.memo && (
              <p className="text-sm">
                <span className="text-gray-600 dark:text-gray-400">Memo:</span>{' '}
                {request.memo}
              </p>
            )}
          </div>

          <PaymentConfirmation
            status={status}
            error={error}
            onRetry={handleExecute}
            onClose={handleReset}
          />

          {status === 'idle' && (
            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExecute}
                className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
              >
                Execute Payment
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
