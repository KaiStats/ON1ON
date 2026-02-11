import { useState, useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import Modal from './Modal';

interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  requireTyping?: boolean;
  confirmPhrase?: string;
}

export default function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  destructive = false,
  requireTyping = false,
  confirmPhrase = ''
}: ConfirmationDialogProps) {
  const [typedPhrase, setTypedPhrase] = useState('');
  const [isConfirmEnabled, setIsConfirmEnabled] = useState(!requireTyping);

  useEffect(() => {
    if (requireTyping && confirmPhrase) {
      setIsConfirmEnabled(typedPhrase === confirmPhrase);
    }
  }, [typedPhrase, requireTyping, confirmPhrase]);

  useEffect(() => {
    if (!isOpen) {
      setTypedPhrase('');
      setIsConfirmEnabled(!requireTyping);
    }
  }, [isOpen, requireTyping]);

  const handleConfirm = () => {
    if (isConfirmEnabled) {
      onConfirm();
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && isConfirmEnabled) {
      handleConfirm();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-md">
      <div className="p-6">
        <div className="flex items-start gap-4 mb-4">
          {destructive && (
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="text-red-500" size={24} />
              </div>
            </div>
          )}
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white mb-2">{title}</h2>
            <p className="text-gray-300 text-sm leading-relaxed">{message}</p>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 text-gray-400 hover:text-white transition-colors"
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        {requireTyping && confirmPhrase && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Type <span className="font-bold text-white">{confirmPhrase}</span> to confirm
            </label>
            <input
              type="text"
              value={typedPhrase}
              onChange={(e) => setTypedPhrase(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full px-4 py-2 bg-black/30 border-2 border-gray-600 rounded-lg text-white focus:border-[#00D9FF] focus:outline-none"
              placeholder="Type here..."
              autoFocus
            />
          </div>
        )}

        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-700 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors min-h-[44px]"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            disabled={!isConfirmEnabled}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors min-h-[44px] ${
              destructive
                ? 'bg-red-500 hover:bg-red-600 text-white disabled:bg-red-500/50'
                : 'bg-[#00FF88] hover:bg-[#00FF88]/90 text-black disabled:bg-[#00FF88]/50'
            } disabled:cursor-not-allowed`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
}
