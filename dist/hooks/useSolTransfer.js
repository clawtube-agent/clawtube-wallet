import { useState, useCallback } from 'react';
import { useWallet } from '../context/WalletContext';
import { rpcCall } from '../lib/wallet-client';
// Base fee for simple SOL transfers (5000 lamports)
const BASE_FEE = BigInt(5000);
const PRIORITY_FEE = BigInt(0);
export function useSolTransfer() {
    const { state, signAndSendTransaction } = useWallet();
    const [transferStatus, setTransferStatus] = useState('idle');
    const [gasEstimate, setGasEstimate] = useState(null);
    const [balance, setBalance] = useState(null);
    // Check wallet balance
    const checkBalance = useCallback(async () => {
        if (!state.connected || !state.address) {
            throw new Error('Wallet not connected');
        }
        setTransferStatus('checking_balance');
        try {
            const result = await rpcCall('getAccountInfo', [
                state.address,
                { encoding: 'jsonParsed' }
            ]);
            const lamports = BigInt(result.value?.lamports || 0);
            setBalance(lamports);
            setTransferStatus('idle');
            return lamports;
        }
        catch (error) {
            setTransferStatus('failed');
            throw error;
        }
    }, [state.connected, state.address]);
    // Estimate gas for transfer
    const estimateGas = useCallback(async () => {
        setTransferStatus('estimating');
        try {
            if (!state.connected)
                throw new Error('Wallet not connected');
            const totalFee = BASE_FEE + PRIORITY_FEE;
            const formatted = `${Number(totalFee) / 1e9} SOL`;
            const total = `${Number(totalFee) / 1e9} SOL`;
            const estimate = { fee: totalFee, formatted, total };
            setGasEstimate(estimate);
            setTransferStatus('awaiting_confirmation');
            return estimate;
        }
        catch (error) {
            setTransferStatus('failed');
            throw error;
        }
    }, [state.connected]);
    // Execute transfer with full status tracking
    const transfer = useCallback(async (recipient, amount) => {
        if (!state.connected || !state.address) {
            throw new Error('Wallet not connected');
        }
        // Check balance first
        const currentBalance = balance ?? await checkBalance();
        const totalNeeded = BigInt(Math.round(amount * 1e9)) + BASE_FEE;
        if (currentBalance < totalNeeded) {
            setTransferStatus('insufficient_balance');
            return {
                signature: '',
                status: 'insufficient_balance',
                error: new Error(`Insufficient balance. Need ${Number(totalNeeded) / 1e9} SOL, have ${Number(currentBalance) / 1e9} SOL`),
            };
        }
        setTransferStatus('awaiting_confirmation');
        try {
            setTransferStatus('signing');
            // Build transaction (simplified for type compatibility)
            // In production, use proper @solana/kit transaction building
            const transactionData = {
                version: 0,
                feePayer: state.address,
                instructions: [{
                        programId: '11111111111111111111111111111111', // System program
                        accounts: [
                            { pubkey: state.address, isSigner: true, isWritable: true },
                            { pubkey: recipient, isSigner: false, isWritable: true },
                        ],
                        data: Buffer.from([2, ...new Uint8Array(8)]), // Transfer instruction
                    }],
            };
            setTransferStatus('sending');
            // Serialize and send
            const serializedMessage = new TextEncoder().encode(JSON.stringify(transactionData));
            const signature = await signAndSendTransaction(serializedMessage);
            setTransferStatus('confirming');
            // Wait for confirmation (poll for status)
            let confirmed = false;
            let attempts = 0;
            const maxAttempts = 30;
            while (!confirmed && attempts < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, 1000));
                try {
                    const sigStatus = await rpcCall('getSignatureStatuses', [
                        [signature]
                    ]);
                    if (sigStatus[0]?.confirmationStatus === 'confirmed' || sigStatus[0]?.confirmationStatus === 'finalized') {
                        confirmed = true;
                    }
                }
                catch {
                    // Continue polling
                }
                attempts++;
            }
            if (!confirmed) {
                throw new Error('Transaction confirmation timeout');
            }
            setTransferStatus('confirmed');
            return {
                signature,
                status: 'confirmed',
                error: null,
            };
        }
        catch (error) {
            setTransferStatus('failed');
            return {
                signature: '',
                status: 'failed',
                error: error,
            };
        }
    }, [state.connected, state.address, balance, signAndSendTransaction, checkBalance]);
    const reset = useCallback(() => {
        setTransferStatus('idle');
        setGasEstimate(null);
    }, []);
    return {
        status: transferStatus,
        gasEstimate,
        balance,
        estimateGas,
        checkBalance,
        transfer,
        reset,
    };
}
