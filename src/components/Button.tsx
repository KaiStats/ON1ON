import { ButtonHTMLAttributes, forwardRef, memo } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loadingText?: string;
  'aria-label'?: string;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      disabled,
      className = '',
      loadingText = 'Loading...',
      'aria-label': ariaLabel,
      ...props
    },
    ref
  ) => {
    const baseStyles = 'inline-flex items-center justify-center font-bold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none';

    const variantStyles = {
      primary: 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black hover:scale-105 active:scale-95 focus:ring-[#00D9FF] shadow-lg hover:shadow-[#00D9FF]/50',
      secondary: 'bg-gradient-to-r from-[#FF006E] to-[#FF6B35] text-white hover:scale-105 active:scale-95 focus:ring-[#FF006E] shadow-lg hover:shadow-[#FF006E]/50',
      outline: 'border-2 border-gray-300 text-gray-300 hover:border-[#00D9FF] hover:text-[#00D9FF] hover:scale-105 active:scale-95 focus:ring-[#00D9FF]',
      ghost: 'text-gray-400 hover:text-[#00D9FF] hover:bg-gray-900/50 active:scale-95 focus:ring-[#00D9FF]',
      danger: 'bg-gradient-to-r from-red-600 to-red-700 text-white hover:scale-105 active:scale-95 focus:ring-red-500 shadow-lg hover:shadow-red-500/50',
      success: 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white hover:scale-105 active:scale-95 focus:ring-emerald-500 shadow-lg hover:shadow-emerald-500/50',
    };

    const sizeStyles = {
      sm: 'px-4 py-2 text-sm min-h-[48px] gap-2',
      md: 'px-6 py-3 text-base min-h-[48px] gap-2',
      lg: 'px-8 py-4 text-lg min-h-[56px] gap-3',
      xl: 'px-10 py-5 text-xl min-h-[64px] gap-3',
    };

    const widthStyles = fullWidth ? 'w-full' : '';

    const combinedClassName = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${widthStyles} ${className}`;

    const getDynamicAriaLabel = () => {
      if (ariaLabel) return ariaLabel;
      if (isLoading) return loadingText;
      return String(children);
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={combinedClassName}
        aria-label={getDynamicAriaLabel()}
        aria-busy={isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="animate-spin" size={size === 'sm' ? 16 : size === 'md' ? 20 : 24} aria-hidden="true" />
            <span>{loadingText}</span>
          </>
        ) : (
          <>
            {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

// Memoize to prevent unnecessary re-renders when parent updates
export default memo(Button);
