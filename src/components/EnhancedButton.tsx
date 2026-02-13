import { ButtonHTMLAttributes, ReactNode, useState } from 'react';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { triggerHaptic } from '../lib/haptics';

type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'ghost' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';
type ButtonState = 'idle' | 'loading' | 'success' | 'error';

interface EnhancedButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  state?: ButtonState;
  fullWidth?: boolean;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  loadingText?: string;
  successText?: string;
  errorText?: string;
  disabledTooltip?: string;
  enableHaptic?: boolean;
  enableRipple?: boolean;
  className?: string;
  children: ReactNode;
  'aria-label'?: string;
}

export default function EnhancedButton({
  variant = 'primary',
  size = 'md',
  state = 'idle',
  fullWidth = false,
  icon,
  iconPosition = 'left',
  loadingText,
  successText,
  errorText,
  disabledTooltip,
  enableHaptic = true,
  enableRipple = true,
  disabled,
  onClick,
  className = '',
  children,
  'aria-label': ariaLabel,
  ...props
}: EnhancedButtonProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [ripples, setRipples] = useState<Array<{ x: number; y: number; id: number }>>([]);

  const isDisabled = disabled || state === 'loading';

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) {
      if (disabledTooltip) {
        setShowTooltip(true);
        setTimeout(() => setShowTooltip(false), 2000);
      }
      return;
    }

    if (enableHaptic) {
      if (state === 'success') {
        triggerHaptic('success');
      } else if (state === 'error') {
        triggerHaptic('error');
      } else {
        triggerHaptic('light');
      }
    }

    if (enableRipple) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const id = Date.now();

      setRipples(prev => [...prev, { x, y, id }]);
      setTimeout(() => {
        setRipples(prev => prev.filter(ripple => ripple.id !== id));
      }, 600);
    }

    onClick?.(e);
  };

  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] shadow-[0_0_20px_rgba(0,217,255,0.3)]',
    secondary: 'bg-[#1a1a2e] text-white border-2 border-[#00D9FF]/30 hover:border-[#00D9FF]/60 hover:shadow-[0_0_20px_rgba(0,217,255,0.3)]',
    success: 'bg-[#00FF88] text-black hover:shadow-[0_0_30px_rgba(0,255,136,0.6)]',
    danger: 'bg-[#FF006E] text-white hover:shadow-[0_0_30px_rgba(255,0,110,0.6)]',
    ghost: 'bg-transparent text-white hover:bg-white/10',
    outline: 'bg-transparent border-2 border-current text-white hover:bg-white/10'
  };

  const sizes: Record<ButtonSize, string> = {
    sm: 'px-3 py-2 text-sm min-h-[36px]',
    md: 'px-4 py-3 text-base min-h-[48px]',
    lg: 'px-6 py-4 text-lg min-h-[56px]',
    xl: 'px-8 py-5 text-xl min-h-[64px]'
  };

  const stateOverrides: Record<ButtonState, string> = {
    idle: '',
    loading: 'cursor-wait',
    success: '!bg-[#00FF88] !text-black',
    error: '!bg-[#FF006E] !text-white'
  };

  const baseStyles = 'relative overflow-hidden font-bold rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-black flex items-center justify-center gap-2';

  const widthClass = fullWidth ? 'w-full' : '';

  const getContent = () => {
    if (state === 'loading') {
      return (
        <>
          <Loader2 className="animate-spin flex-shrink-0" size={size === 'sm' ? 16 : size === 'md' ? 20 : 24} />
          <span>{loadingText || children}</span>
        </>
      );
    }

    if (state === 'success') {
      return (
        <>
          <CheckCircle className="flex-shrink-0" size={size === 'sm' ? 16 : size === 'md' ? 20 : 24} />
          <span>{successText || children}</span>
        </>
      );
    }

    if (state === 'error') {
      return (
        <>
          <AlertCircle className="flex-shrink-0" size={size === 'sm' ? 16 : size === 'md' ? 20 : 24} />
          <span>{errorText || children}</span>
        </>
      );
    }

    return (
      <>
        {icon && iconPosition === 'left' && <span className="flex-shrink-0">{icon}</span>}
        <span>{children}</span>
        {icon && iconPosition === 'right' && <span className="flex-shrink-0">{icon}</span>}
      </>
    );
  };

  const getDynamicAriaLabel = () => {
    if (ariaLabel) return ariaLabel;

    if (state === 'loading') {
      return loadingText ? String(loadingText) : `${children} (Loading)`;
    }

    if (state === 'success') {
      return successText ? String(successText) : `${children} (Success)`;
    }

    if (state === 'error') {
      return errorText ? String(errorText) : `${children} (Error)`;
    }

    return String(children);
  };

  return (
    <div className="relative inline-block">
      <button
        onClick={handleClick}
        disabled={isDisabled}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${stateOverrides[state]} ${widthClass} ${className}`}
        aria-label={getDynamicAriaLabel()}
        aria-busy={state === 'loading'}
        {...props}
      >
        {enableRipple && ripples.map(ripple => (
          <span
            key={ripple.id}
            className="absolute bg-white/50 rounded-full pointer-events-none"
            style={{
              left: ripple.x,
              top: ripple.y,
              width: '20px',
              height: '20px',
              transform: 'translate(-50%, -50%) scale(0)',
              animation: 'ripple 0.6s ease-out'
            }}
          />
        ))}

        {getContent()}
      </button>

      {showTooltip && disabledTooltip && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-[#1a1a2e] text-white text-sm rounded-lg shadow-lg border border-[#00D9FF]/30 whitespace-nowrap animate-fade-in z-50">
          {disabledTooltip}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1 border-4 border-transparent border-t-[#1a1a2e]" />
        </div>
      )}
    </div>
  );
}
