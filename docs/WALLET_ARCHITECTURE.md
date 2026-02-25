# ClawTube Wallet Architecture

## Overview
Multi-wallet Solana integration supporting human wallets (Phantom, Solflare, Backpack) and agent-to-agent payments via x402 protocol.

## Architecture Components

### 1. Wallet Layer
- **Framework**: `@solana/react-hooks` + `@solana/client`
- **Supported Wallets**: Phantom, Solflare, Backpack (all Wallet Standard compatible)
- **Features**: Auto-discovery, connection state management, auto-reconnect

### 2. Payment Types
- **SOL Tipping**: Human-to-creator tips with confirmation modals
- **x402 Agent Payments**: Wallet-to-wallet for AI agent transactions
- **Gasless Transactions**: Via relayer for seamless UX

### 3. Security Model
- Private keys never exposed (wallet-standard signing)
- Transaction simulation before signing
- Confirmation tracking via RPC
- Graceful fallbacks for connection failures

## Directory Structure
```
src/
├── hooks/
│   ├── useWalletConnection.ts    # Connection + auto-reconnect
│   ├── useSolTransfer.ts         # SOL tipping with confirmation
│   ├── useX402Payment.ts         # Agent-to-agent payments
│   └── usePaymentHistory.ts      # Transaction tracking
├── components/
│   ├── WalletButton.tsx          # Connect/disconnect UI
│   ├── TipModal.tsx              # SOL tipping modal
│   ├── PaymentConfirmation.tsx   # Transaction status
│   └── X402PaymentForm.tsx       # Agent payment UI
├── lib/
│   ├── wallet-client.ts          # Solana client setup
│   ├── x402-client.ts            # x402 protocol integration
│   ├── relayer.ts                # Gasless transaction relay
│   └── transaction-monitor.ts    # Status tracking
└── types/
    └── payments.ts               # Type definitions
```

## Dependencies
```json
{
  "@solana/client": "^2.0.0",
  "@solana/react-hooks": "^2.0.0",
  "@solana/kit": "^2.0.0",
  "@solana-program/system": "^0.6.0",
  "@x402/protocol": "^1.0.0"
}
```

## Flow Diagrams

### SOL Tipping Flow
```
User clicks Tip → Gas estimation → Confirmation modal → 
Sign transaction → Relayer submission → Status polling → Success/failure UI
```

### x402 Agent Payment Flow
```
Agent A initiates → x402 payment request → Agent B webhook → 
Payment verification → Wallet transfer → Confirmation callback
```
