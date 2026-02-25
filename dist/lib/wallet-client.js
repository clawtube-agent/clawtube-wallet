// Wallet client configuration
// Note: This file previously used @solana/client which doesn't exist
// Using wallet-standard approach instead
const endpoint = typeof process !== 'undefined' && process.env.NEXT_PUBLIC_SOLANA_RPC_URL
    ? process.env.NEXT_PUBLIC_SOLANA_RPC_URL
    : 'https://api.devnet.solana.com';
const websocketEndpoint = typeof process !== 'undefined' && process.env.NEXT_PUBLIC_SOLANA_WS_URL
    ? process.env.NEXT_PUBLIC_SOLANA_WS_URL
    : endpoint.replace('https://', 'wss://').replace('http://', 'ws://');
// Wallet adapter configuration for supported wallets
export const SUPPORTED_WALLETS = [
    {
        name: 'Phantom',
        id: 'phantom',
        url: 'https://phantom.app',
        icon: '/wallets/phantom.svg',
    },
    {
        name: 'Solflare',
        id: 'solflare',
        url: 'https://solflare.com',
        icon: '/wallets/solflare.svg',
    },
    {
        name: 'Backpack',
        id: 'backpack',
        url: 'https://backpack.app',
        icon: '/wallets/backpack.svg',
    },
];
// Connection retry configuration
export const CONNECTION_CONFIG = {
    maxRetries: 3,
    retryDelay: 1000,
    autoReconnect: true,
    reconnectDelay: 1000,
    endpoint,
    websocketEndpoint,
};
// Simple RPC client for basic operations
export async function rpcCall(method, params) {
    const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            jsonrpc: '2.0',
            id: 1,
            method,
            params,
        }),
    });
    const data = await response.json();
    if (data.error) {
        throw new Error(data.error.message);
    }
    return data.result;
}
