import React, { useEffect, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { useResolvedMediaUrl } from '../utils/mediaStorage';

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  containerClassName?: string;
  fallbackSrc?: string;
}

export const LazyImage: React.FC<LazyImageProps> = ({
  src,
  alt,
  className = '',
  containerClassName = '',
  fallbackSrc = '',
  loading = 'lazy',
  ...props
}) => {
  const resolvedPrimary = useResolvedMediaUrl(src, fallbackSrc);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const activeSrc =
    failedSrc && failedSrc === resolvedPrimary && fallbackSrc && fallbackSrc !== resolvedPrimary
      ? fallbackSrc
      : resolvedPrimary;

  const isLoaded = Boolean(activeSrc) && loadedSrc === activeSrc;
  const hasError = Boolean(activeSrc) && failedSrc === activeSrc;

  // Handle cached/already-complete images where onLoad may fire before hydration/effect
  useEffect(() => {
    const img = imgRef.current;
    if (img && activeSrc && img.complete && img.naturalWidth > 0) {
      setLoadedSrc(activeSrc);
    }
  }, [activeSrc]);

  return (
    <div className={`relative overflow-hidden ${containerClassName}`}>
      {/* Shimmer skeleton placeholder while loading */}
      {(!activeSrc || (!isLoaded && !hasError)) && (
        <div className="absolute inset-0 bg-[#162319] animate-pulse flex items-center justify-center z-0 pointer-events-none">
          <div className="w-5 h-5 border-2 border-[#C5A880]/30 border-t-[#C5A880] rounded-full animate-spin" />
        </div>
      )}

      {hasError ? (
        <div className="absolute inset-0 bg-[#162319] flex flex-col items-center justify-center text-stone-400 text-xs p-2 text-center z-10">
          <ImageOff className="w-5 h-5 text-[#C5A880]/60 mb-1" />
          <span className="font-light text-[11px]">Gagal memuat foto</span>
        </div>
      ) : activeSrc ? (
        <img
          ref={imgRef}
          src={activeSrc}
          alt={alt}
          loading={loading}
          decoding="async"
          onLoad={() => setLoadedSrc(activeSrc)}
          onError={() => setFailedSrc(activeSrc)}
          className={`relative z-10 transition-opacity duration-500 ease-out ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
          referrerPolicy="no-referrer"
          {...props}
        />
      ) : null}
    </div>
  );
};
