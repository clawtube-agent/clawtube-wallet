// Wallet selection modal component
import { useWallet } from '../context/WalletContext';

interface WalletSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (walletId: string) => void;
}

export function WalletSelectionModal({ isOpen, onClose, onSelect }: WalletSelectionModalProps) {
  const { supportedWallets, state } = useWallet();

  if (!isOpen) return null;

  const handleSelect = (walletId: string) => {
    onSelect(walletId);
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <h3 className="text-lg font-semibold mb-4">Connect Wallet</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Select a wallet to connect
        </p>

        <div className="space-y-2">
          {supportedWallets.map((wallet) => (
            <button
              key={wallet.id}
              onClick={() => handleSelect(wallet.id)}
              disabled={state.connecting}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 text-left"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-xs">
                {wallet.name[0]}
              </div>
              <div>
                <p className="font-medium">{wallet.name}</p>
                <p className="text-xs text-gray-500">{wallet.url.replace('https://', '')}</p>
              </div>
            </button>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full mt-4 px-4 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
