import React, { lazy, Suspense, ComponentType, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface LazyLoadOptions {
  fallback?: ReactNode;
  delay?: number;
}

export function lazyLoad<T extends ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>,
  options: LazyLoadOptions = {}
): T {
  const LazyComponent = lazy(importFunc);

  const fallback = options.fallback || (
    <div className="flex items-center justify-center min-h-[200px]">
      <Loader2 className="animate-spin text-[#00D9FF]" size={32} />
    </div>
  );

  return ((props: any) => (
    <Suspense fallback={fallback}>
      <LazyComponent {...props} />
    </Suspense>
  )) as unknown as T;
}

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  placeholder?: string;
  threshold?: number;
}

export function LazyImage({
  src,
  alt,
  placeholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%231a1a2e" width="400" height="300"/%3E%3C/svg%3E',
  threshold = 0.1,
  className,
  ...props
}: LazyImageProps) {
  const [imageSrc, setImageSrc] = React.useState(placeholder);
  const [isLoaded, setIsLoaded] = React.useState(false);
  const imgRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    if (!imgRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = new Image();
            img.src = src;
            img.onload = () => {
              setImageSrc(src);
              setIsLoaded(true);
            };
            img.onerror = () => {
              setImageSrc(placeholder);
            };
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold }
    );

    observer.observe(imgRef.current);

    return () => {
      observer.disconnect();
    };
  }, [src, placeholder, threshold]);

  return (
    <img
      ref={imgRef}
      src={imageSrc}
      alt={alt}
      className={`transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-50'} ${className || ''}`}
      {...props}
    />
  );
}

interface PreloadOptions {
  as?: 'image' | 'script' | 'style' | 'font';
  crossOrigin?: 'anonymous' | 'use-credentials';
}

export function preloadResource(href: string, options: PreloadOptions = {}): void {
  if (typeof document === 'undefined') return;

  const existing = document.querySelector(`link[href="${href}"]`);
  if (existing) return;

  const link = document.createElement('link');
  link.rel = 'preload';
  link.href = href;
  link.as = options.as || 'image';

  if (options.crossOrigin) {
    link.crossOrigin = options.crossOrigin;
  }

  document.head.appendChild(link);
}

export function preloadImages(urls: string[]): Promise<void[]> {
  return Promise.all(
    urls.map(
      (url) =>
        new Promise<void>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve();
          img.onerror = reject;
          img.src = url;
        })
    )
  );
}

interface DeferredComponentProps {
  children: ReactNode;
  delay?: number;
  fallback?: ReactNode;
}

export function DeferredComponent({
  children,
  delay = 100,
  fallback = null
}: DeferredComponentProps) {
  const [isDeferred, setIsDeferred] = React.useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setIsDeferred(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  if (isDeferred) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
