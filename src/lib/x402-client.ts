// x402 Protocol Client Configuration
// https://github.com/coinbase/x402

interface X402Config {
  webhookUrl: string;
  settlementAddress: string;
  supportedTokens: string[];
  defaultToken: string;
  maxAmount: number;
  timeoutMs: number;
}

export const X402_CONFIG: X402Config = {
  webhookUrl: process.env.NEXT_PUBLIC_X402_WEBHOOK_URL || 'https://api.clawtube.ai/x402',
  settlementAddress: process.env.NEXT_PUBLIC_X402_SETTLEMENT_ADDRESS || '',
  supportedTokens: ['SOL', 'USDC'],
  defaultToken: 'SOL',
  maxAmount: 100, // Max 100 SOL per transaction
  timeoutMs: 5 * 60 * 1000, // 5 minutes
};

// x402 Payment Headers for HTTP requests
export function createX402Headers(requestId: string, signature: string): Record<string, string> {
  return {
    'X-X402-Request-ID': requestId,
    'X-X402-Signature': signature,
    'X-X402-Version': '1.0',
  };
}

// Parse x402 payment response
export interface X402Response {
  requestId: string;
  status: 'pending' | 'verified' | 'completed' | 'failed';
  amount: number;
  token: string;
  recipient: string;
  expiresAt: number;
  verification?: {
    payload: string;
    signature: string;
  };
}

export function parseX402Response(data: unknown): X402Response {
  const response = data as Record<string, unknown>;
  
  return {
    requestId: String(response.requestId || ''),
    status: response.status as X402Response['status'],
    amount: Number(response.amount || 0),
    token: String(response.token || 'SOL'),
    recipient: String(response.recipient || ''),
    expiresAt: Number(response.expiresAt || 0),
    verification: response.verification as X402Response['verification'],
  };
}
