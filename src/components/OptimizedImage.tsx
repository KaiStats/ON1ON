import { useState, useEffect, useRef } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  loading?: 'lazy' | 'eager';
  priority?: boolean;
  sizes?: string;
  onLoad?: () => void;
  onError?: () => void;
}

export function OptimizedImage({
  src,
  alt,
  className = '',
  width,
  height,
  loading = 'lazy',
  priority = false,
  sizes,
  onLoad,
  onError,
}: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const getOptimizedSrcSet = (baseSrc: string) => {
    if (baseSrc.startsWith('http')) {
      return undefined;
    }

    const ext = baseSrc.split('.').pop() || 'jpg';
    const basePath = baseSrc.replace(`.${ext}`, '');

    return [
      `${basePath}-320w.webp 320w`,
      `${basePath}-640w.webp 640w`,
      `${basePath}-1024w.webp 1024w`,
      `${basePath}-1920w.webp 1920w`,
    ].join(', ');
  };

  const getAvifSource = (baseSrc: string) => {
    if (baseSrc.startsWith('http')) {
      return undefined;
    }

    const ext = baseSrc.split('.').pop() || 'jpg';
    const basePath = baseSrc.replace(`.${ext}`, '');

    return [
      `${basePath}-320w.avif 320w`,
      `${basePath}-640w.avif 640w`,
      `${basePath}-1024w.avif 1024w`,
      `${basePath}-1920w.avif 1920w`,
    ].join(', ');
  };

  useEffect(() => {
    if (priority && imgRef.current) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const img = entry.target as HTMLImageElement;
              if (img.dataset.src) {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
              }
              observer.unobserve(img);
            }
          });
        },
        {
          rootMargin: '50px',
        }
      );

      if (imgRef.current) {
        observer.observe(imgRef.current);
      }

      return () => {
        observer.disconnect();
      };
    }
  }, [priority]);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setHasError(true);
    onError?.();
  };

  if (hasError) {
    return (
      <div
        className={`${className} bg-gray-800 flex items-center justify-center text-gray-500`}
        style={{ width, height }}
      >
        <span className="text-sm">Image failed to load</span>
      </div>
    );
  }

  const srcSet = getOptimizedSrcSet(src);
  const avifSrcSet = getAvifSource(src);
  const defaultSizes = sizes || '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw';

  return (
    <picture>
      {avifSrcSet && (
        <source type="image/avif" srcSet={avifSrcSet} sizes={defaultSizes} />
      )}
      {srcSet && (
        <source type="image/webp" srcSet={srcSet} sizes={defaultSizes} />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        className={`${className} ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        } transition-opacity duration-300`}
        width={width}
        height={height}
        loading={loading}
        onLoad={handleLoad}
        onError={handleError}
        decoding="async"
      />
    </picture>
  );
}

export function LazyImage({
  src,
  alt,
  className = '',
  width,
  height,
  threshold = 0.1,
}: OptimizedImageProps & { threshold?: number }) {
  const [isVisible, setIsVisible] = useState(false);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold,
        rootMargin: '100px',
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [threshold]);

  return (
    <div ref={imgRef} className={className} style={{ width, height }}>
      {isVisible ? (
        <OptimizedImage
          src={src}
          alt={alt}
          className="w-full h-full object-cover"
          width={width}
          height={height}
          loading="lazy"
        />
      ) : (
        <div
          className="w-full h-full bg-gray-800 animate-pulse"
          style={{ width, height }}
        />
      )}
    </div>
  );
}
