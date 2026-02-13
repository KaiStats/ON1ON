import { ReactNode } from 'react';
import { useBreakpoint, useIsMobile } from '../hooks/useResponsive';

interface ResponsiveContainerProps {
  children: ReactNode;
  className?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  padding?: boolean;
  mobileFullWidth?: boolean;
}

export default function ResponsiveContainer({
  children,
  className = '',
  maxWidth = '2xl',
  padding = true,
  mobileFullWidth = false
}: ResponsiveContainerProps) {
  const isMobile = useIsMobile();

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-7xl',
    full: 'max-w-full'
  };

  const paddingClass = padding ? (isMobile && mobileFullWidth ? 'px-4' : 'px-4 sm:px-6 lg:px-8') : '';

  return (
    <div className={`mx-auto ${maxWidthClasses[maxWidth]} ${paddingClass} ${className}`}>
      {children}
    </div>
  );
}

interface ResponsiveGridProps {
  children: ReactNode;
  cols?: {
    mobile?: number;
    tablet?: number;
    desktop?: number;
    large?: number;
  };
  gap?: number;
  className?: string;
}

export function ResponsiveGrid({
  children,
  cols = { mobile: 1, tablet: 2, desktop: 3, large: 4 },
  gap = 6,
  className = ''
}: ResponsiveGridProps) {
  const breakpoint = useBreakpoint();

  const getGridCols = () => {
    switch (breakpoint) {
      case 'mobile':
        return `grid-cols-${cols.mobile || 1}`;
      case 'tablet':
        return `sm:grid-cols-${cols.tablet || 2}`;
      case 'desktop':
        return `lg:grid-cols-${cols.desktop || 3}`;
      case 'large':
        return `xl:grid-cols-${cols.large || 4}`;
      default:
        return 'grid-cols-1';
    }
  };

  return (
    <div className={`grid gap-${gap} ${getGridCols()} ${className}`}>
      {children}
    </div>
  );
}

interface ResponsiveStackProps {
  children: ReactNode;
  direction?: 'vertical' | 'horizontal';
  spacing?: number;
  breakpoint?: 'mobile' | 'tablet';
  className?: string;
}

export function ResponsiveStack({
  children,
  direction = 'vertical',
  spacing = 4,
  breakpoint = 'mobile',
  className = ''
}: ResponsiveStackProps) {
  const isMobile = useIsMobile();

  const shouldStack = breakpoint === 'mobile' ? isMobile : isMobile || useBreakpoint() === 'tablet';

  if (shouldStack) {
    return (
      <div className={`flex flex-col gap-${spacing} ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <div className={`flex ${direction === 'horizontal' ? 'flex-row' : 'flex-col'} gap-${spacing} ${className}`}>
      {children}
    </div>
  );
}
