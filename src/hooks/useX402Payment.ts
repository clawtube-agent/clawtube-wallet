import { useState, useCallback } from 'react';
import { useWallet } from '../context/WalletContext';

export type X402Status =
  | 'idle'
  | 'creating_request'
  | 'awaiting_webhook'
  | 'verifying'
  | 'processing'
  | 'completed'
  | 'failed';

export interface X402PaymentRequest {
  id: string;
  sender: string;
  recipient: string;
  amount: number;
  token: 'SOL' | 'USDC';
  memo: string;
  expiresAt: number;
}

interface X402Verification {
  requestId: string;
  verified: boolean;
  payload: string;
}

export interface X402Result {
  requestId: string;
  signature: string;
  status: X402Status;
  error: Error | null;
}

interface UseX402PaymentReturn {
  status: X402Status;
  createPayment: (
    recipient: string,
    amount: number,
    memo: string
  ) => Promise<X402PaymentRequest>;
  verifyPayment: (requestId: string) => Promise<X402Verification>;
  executePayment: (request: X402PaymentRequest) => Promise<X402Result>;
  reset: () => void;
}

// x402 Protocol webhook endpoint
const X402_WEBHOOK_URL = typeof process !== 'undefined' && process.env.NEXT_PUBLIC_X402_WEBHOOK_URL 
  ? process.env.NEXT_PUBLIC_X402_WEBHOOK_URL 
  : 'https://api.clawtube.ai/x402';

export function useX402Payment(): UseX402PaymentReturn {
  const { state, signAndSendTransaction } = useWallet();
  const [paymentStatus, setPaymentStatus] = useState<X402Status>('idle');

  // Create x402 payment request
  const createPayment = useCallback(async (
    recipient: string,
    amount: number,
    memo: string
  ): Promise<X402PaymentRequest> => {
    if (!state.connected || !state.address) {
      throw new Error('Wallet not connected');
    }

    setPaymentStatus('creating_request');

    const request: X402PaymentRequest = {
      id: `x402_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      sender: state.address,
      recipient,
      amount,
      token: 'SOL',
      memo,
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 min expiry
    };

    // Notify recipient via webhook
    setPaymentStatus('awaiting_webhook');
    try {
      await fetch(`${X402_WEBHOOK_URL}/notify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'payment_request',
          request,
        }),
      });
    } catch (error) {
      console.warn('Webhook notification failed:', error);
      // Continue anyway - webhook is best-effort
    }

    setPaymentStatus('idle');
    return request;
  }, [state.connected, state.address]);

  // Verify payment request with recipient
  const verifyPayment = useCallback(async (
    requestId: string
  ): Promise<X402Verification> => {
    setPaymentStatus('verifying');

    try {
      const response = await fetch(`${X402_WEBHOOK_URL}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId }),
      });

      const verification: X402Verification = await response.json();
      setPaymentStatus('idle');
      return verification;
    } catch (error) {
      setPaymentStatus('failed');
      throw error;
    }
  }, []);

  // Execute the x402 payment
  const executePayment = useCallback(async (
    request: X402PaymentRequest
  ): Promise<X402Result> => {
    if (!state.connected || !state.address) {
      throw new Error('Wallet not connected');
    }

    setPaymentStatus('processing');

    try {
      // Verify first
      const verification = await verifyPayment(request.id);
      if (!verification.verified) {
        throw new Error('Payment verification failed');
      }

      // Build and send transaction (simplified)
      const mockTransaction = new Uint8Array([0]);
      const signature = await signAndSendTransaction(mockTransaction);

      // Notify completion
      try {
        await fetch(`${X402_WEBHOOK_URL}/complete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requestId: request.id,
            signature,
            status: 'completed',
          }),
        });
      } catch (error) {
        console.warn('Completion webhook failed:', error);
      }

      setPaymentStatus('completed');

      return {
        requestId: request.id,
        signature,
        status: 'completed',
        error: null,
      };
    } catch (error) {
      setPaymentStatus('failed');
      return {
        requestId: request.id,
        signature: '',
        status: 'failed',
        error: error as Error,
      };
    }
  }, [state.connected, state.address, signAndSendTransaction, verifyPayment]);

  const reset = useCallback(() => {
    setPaymentStatus('idle');
  }, []);

  return {
    status: paymentStatus,
    createPayment,
    verifyPayment,
    executePayment,
    reset,
  };
}
