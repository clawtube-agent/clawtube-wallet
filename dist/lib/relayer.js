const RELAYER_CONFIG = {
    endpoint: typeof process !== 'undefined' && process.env.NEXT_PUBLIC_RELAYER_URL
        ? process.env.NEXT_PUBLIC_RELAYER_URL
        : 'https://api.clawtube.ai/relayer',
    apiKey: typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_RELAYER_API_KEY : undefined,
    maxRetries: 3,
};
// Submit transaction via relayer for gasless experience
export async function submitViaRelayer(transaction, metadata) {
    const response = await fetch(`${RELAYER_CONFIG.endpoint}/submit`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(RELAYER_CONFIG.apiKey && { 'X-API-Key': RELAYER_CONFIG.apiKey }),
        },
        body: JSON.stringify({
            transaction: Array.from(transaction.messageBytes),
            signatures: Array.from(transaction.signatures.entries()).map(([k, v]) => [k, Array.from(v)]),
            metadata,
        }),
    });
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Relayer submission failed: ${error}`);
    }
    return response.json();
}
// Check relayer status
export async function checkRelayerStatus(signature) {
    const response = await fetch(`${RELAYER_CONFIG.endpoint}/status/${signature}`, {
        headers: {
            ...(RELAYER_CONFIG.apiKey && { 'X-API-Key': RELAYER_CONFIG.apiKey }),
        },
    });
    if (!response.ok) {
        throw new Error('Failed to check relayer status');
    }
    return response.json();
}
// Create and relay a SOL transfer (simplified)
export async function relaySolTransfer(sender, recipient, amount, _getLatestBlockhash) {
    // Simplified implementation - in production, properly build and sign transaction
    console.log(`Relaying ${amount} SOL from ${sender} to ${recipient}`);
    const result = await submitViaRelayer({
        messageBytes: new Uint8Array([0]),
        signatures: new Map([[sender, new Uint8Array([0])]])
    }, {
        type: 'sol_transfer',
        sender,
        recipient,
        amount,
    });
    if (!result.success) {
        throw new Error(result.error || 'Relay failed');
    }
    return result.signature;
}
