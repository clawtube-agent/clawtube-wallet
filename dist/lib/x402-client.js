// x402 Protocol Client Configuration
// https://github.com/coinbase/x402
export const X402_CONFIG = {
    webhookUrl: process.env.NEXT_PUBLIC_X402_WEBHOOK_URL || 'https://api.clawtube.ai/x402',
    settlementAddress: process.env.NEXT_PUBLIC_X402_SETTLEMENT_ADDRESS || '',
    supportedTokens: ['SOL', 'USDC'],
    defaultToken: 'SOL',
    maxAmount: 100, // Max 100 SOL per transaction
    timeoutMs: 5 * 60 * 1000, // 5 minutes
};
// x402 Payment Headers for HTTP requests
export function createX402Headers(requestId, signature) {
    return {
        'X-X402-Request-ID': requestId,
        'X-X402-Signature': signature,
        'X-X402-Version': '1.0',
    };
}
export function parseX402Response(data) {
    const response = data;
    return {
        requestId: String(response.requestId || ''),
        status: response.status,
        amount: Number(response.amount || 0),
        token: String(response.token || 'SOL'),
        recipient: String(response.recipient || ''),
        expiresAt: Number(response.expiresAt || 0),
        verification: response.verification,
    };
}
