import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { useResolvedMediaUrl } from '../utils/mediaStorage';

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  containerClassName?: string;
}

export const LazyImage: React.FC<LazyImageProps> = ({
  src,
  alt,
  className = '',
  containerClassName = '',
  ...props
}) => {
  const resolvedSrc = useResolvedMediaUrl(src);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setIsLoaded(false);
    setHasError(false);
  }, [resolvedSrc]);

  return (
    <div className={`relative overflow-hidden ${containerClassName}`}>
      {/* Shimmer skeleton placeholder while loading */}
      {(!resolvedSrc || (!isLoaded && !hasError)) && (
        <div className="absolute inset-0 bg-[#162319] animate-pulse flex items-center justify-center z-0">
          <div className="w-5 h-5 border-2 border-[#C5A880]/30 border-t-[#C5A880] rounded-full animate-spin" />
        </div>
      )}

      {hasError ? (
        <div className="absolute inset-0 bg-[#162319] flex flex-col items-center justify-center text-stone-400 text-xs p-2 text-center z-10">
          <ImageOff className="w-5 h-5 text-[#C5A880]/60 mb-1" />
          <span className="font-light text-[11px]">Gagal memuat foto</span>
        </div>
      ) : resolvedSrc ? (
        <img
          src={resolvedSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={`transition-opacity duration-700 ease-out ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
          referrerPolicy="no-referrer"
          {...props}
        />
      ) : null}
    </div>
  );
};
