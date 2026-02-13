import { ReactNode, useEffect } from 'react';
import { X } from 'lucide-react';
import { triggerHaptic } from '../lib/haptics';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  position?: 'left' | 'right' | 'top' | 'bottom';
  size?: 'sm' | 'md' | 'lg' | 'full';
  showCloseButton?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
}

export default function Drawer({
  isOpen,
  onClose,
  title,
  children,
  position = 'right',
  size = 'md',
  showCloseButton = true,
  closeOnBackdrop = true,
  closeOnEscape = true
}: DrawerProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (closeOnEscape && e.key === 'Escape') {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, closeOnEscape]);

  const handleClose = () => {
    triggerHaptic('light');
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (closeOnBackdrop && e.target === e.currentTarget) {
      handleClose();
    }
  };

  if (!isOpen) return null;

  const positions = {
    left: 'left-0 top-0 bottom-0',
    right: 'right-0 top-0 bottom-0',
    top: 'top-0 left-0 right-0',
    bottom: 'bottom-0 left-0 right-0'
  };

  const sizes = {
    sm: position === 'left' || position === 'right' ? 'w-80 max-w-[calc(100vw-2rem)]' : 'h-80',
    md: position === 'left' || position === 'right' ? 'w-96 max-w-[calc(100vw-2rem)]' : 'h-96',
    lg: position === 'left' || position === 'right' ? 'w-[32rem] max-w-[calc(100vw-2rem)]' : 'h-[32rem]',
    full: position === 'left' || position === 'right' ? 'w-full' : 'h-full'
  };

  const slideAnimations = {
    left: 'animate-slide-in-left',
    right: 'animate-slide-in-right',
    top: 'animate-slide-in-top',
    bottom: 'animate-slide-in-bottom'
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'drawer-title' : undefined}
      style={{
        willChange: 'opacity'
      }}
    >
      <div
        className={`fixed ${positions[position]} ${sizes[size]} bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] shadow-2xl border-[#00D9FF]/30 ${
          position === 'left' ? 'border-r-2' : position === 'right' ? 'border-l-2' : position === 'top' ? 'border-b-2' : 'border-t-2'
        } ${slideAnimations[position]} flex flex-col`}
        style={{
          willChange: 'transform',
          transform: 'translateZ(0)',
          backfaceVisibility: 'hidden'
        }}
      >
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between p-6 border-b border-gray-700 flex-shrink-0">
            {title && (
              <h2 id="drawer-title" className="text-xl font-bold text-white">
                {title}
              </h2>
            )}
            {showCloseButton && (
              <button
                onClick={handleClose}
                className="ml-auto text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-lg"
                aria-label="Close drawer"
              >
                <X size={24} />
              </button>
            )}
          </div>
        )}

        <div className="p-6 overflow-y-auto flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}
