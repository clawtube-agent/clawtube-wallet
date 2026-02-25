import { useState, useEffect, useCallback } from 'react';
import { useWalletConnection } from './useWalletConnection';

export interface PaymentRecord {
  id: string;
  type: 'tip' | 'x402';
  sender: string;
  recipient: string;
  amount: number;
  token: string;
  signature: string;
  status: 'pending' | 'confirmed' | 'failed';
  timestamp: number;
  memo?: string;
}

interface UsePaymentHistoryReturn {
  payments: PaymentRecord[];
  loading: boolean;
  error: Error | null;
  refresh: () => void;
  getPayment: (id: string) => PaymentRecord | undefined;
  getRecentTips: (limit?: number) => PaymentRecord[];
}

const HISTORY_KEY = 'clawtube_payment_history';
const MAX_HISTORY = 100;

export function usePaymentHistory(): UsePaymentHistoryReturn {
  const { address } = useWalletConnection();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Load from localStorage + indexers
  const loadHistory = useCallback(async () => {
    if (!address) {
      setPayments([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Load cached history
      const cached = localStorage.getItem(`${HISTORY_KEY}_${address}`);
      let history: PaymentRecord[] = cached ? JSON.parse(cached) : [];

      // Fetch from indexer (Helius or similar)
      const indexerUrl = process.env.NEXT_PUBLIC_HELIUS_API_URL;
      if (indexerUrl) {
        const response = await fetch(
          `${indexerUrl}/v0/addresses/?transactions=true&api-key=${process.env.NEXT_PUBLIC_HELIUS_API_KEY}`
        );
        if (response.ok) {
          const data = await response.json();
          // Merge with cached, dedupe by signature
          const indexed = parseIndexerTransactions(data.transactions || []);
          history = mergeAndDedupe(history, indexed);
        }
      }

      // Sort by timestamp desc
      history.sort((a, b) => b.timestamp - a.timestamp);
      
      // Trim to max
      if (history.length > MAX_HISTORY) {
        history = history.slice(0, MAX_HISTORY);
      }

      setPayments(history);
      localStorage.setItem(`${HISTORY_KEY}_${address}`, JSON.stringify(history));
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [address]);

  // Initial load
  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Poll for updates
  useEffect(() => {
    if (!address) return;
    
    const interval = setInterval(loadHistory, 30000); // 30s polling
    return () => clearInterval(interval);
  }, [address, loadHistory]);

  const getPayment = useCallback((id: string) => {
    return payments.find(p => p.id === id);
  }, [payments]);

  const getRecentTips = useCallback((limit = 10) => {
    return payments
      .filter(p => p.type === 'tip')
      .slice(0, limit);
  }, [payments]);

  return {
    payments,
    loading,
    error,
    refresh: loadHistory,
    getPayment,
    getRecentTips,
  };
}

// Helper to parse indexer transactions
function parseIndexerTransactions(transactions: any[]): PaymentRecord[] {
  return transactions
    .filter(tx => tx.type === 'TRANSFER')
    .map(tx => ({
      id: `tx_${tx.signature.slice(0, 16)}`,
      type: tx.memo?.includes('x402') ? 'x402' : 'tip',
      sender: tx.feePayer,
      recipient: tx.tokenTransfers?.[0]?.toUserAccount || tx.nativeTransfers?.[0]?.toUserAccount,
      amount: (tx.tokenTransfers?.[0]?.tokenAmount || tx.nativeTransfers?.[0]?.amount) / 1e9,
      token: tx.tokenTransfers?.[0]?.mint || 'SOL',
      signature: tx.signature,
      status: tx.confirmationStatus === 'finalized' ? 'confirmed' : 'pending',
      timestamp: tx.timestamp * 1000,
      memo: tx.memo,
    }));
}

// Merge and dedupe by signature
function mergeAndDedupe(a: PaymentRecord[], b: PaymentRecord[]): PaymentRecord[] {
  const seen = new Set(a.map(p => p.signature));
  const merged = [...a];
  
  for (const payment of b) {
    if (!seen.has(payment.signature)) {
      merged.push(payment);
      seen.add(payment.signature);
    }
  }
  
  return merged;
}
