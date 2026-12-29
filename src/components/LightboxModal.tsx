import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { GalleryPhoto } from '../types';
import { LazyImage } from './LazyImage';

interface LightboxModalProps {
  photos: GalleryPhoto[];
  activeIndex: number;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  photos,
  activeIndex,
  onClose,
  onSelectIndex,
}) => {
  const currentPhoto = photos[activeIndex];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onSelectIndex((activeIndex + 1) % photos.length);
      if (e.key === 'ArrowLeft') onSelectIndex((activeIndex - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, photos.length, onClose, onSelectIndex]);

  if (!currentPhoto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 transition-opacity duration-300">
      <button
        onClick={onClose}
        className="absolute top-5 right-5 text-stone-300 hover:text-white p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-all z-10"
        aria-label="Tutup foto"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Prev button */}
      {photos.length > 1 && (
        <button
          onClick={() => onSelectIndex((activeIndex - 1 + photos.length) % photos.length)}
          className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 text-stone-300 hover:text-white p-3 rounded-full bg-white/10 hover:bg-white/20 transition-all z-10"
          aria-label="Foto sebelumnya"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {/* Next button */}
      {photos.length > 1 && (
        <button
          onClick={() => onSelectIndex((activeIndex + 1) % photos.length)}
          className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 text-stone-300 hover:text-white p-3 rounded-full bg-white/10 hover:bg-white/20 transition-all z-10"
          aria-label="Foto selanjutnya"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      <div className="max-w-4xl w-full flex flex-col items-center">
        <div className="relative max-h-[75vh] w-full flex items-center justify-center">
          <LazyImage
            src={currentPhoto.url}
            alt={currentPhoto.caption || 'Foto Galeri Pernikahan'}
            containerClassName="max-h-[75vh] max-w-full flex items-center justify-center rounded-lg overflow-hidden shadow-2xl"
            className="max-h-[75vh] max-w-full object-contain rounded-lg"
          />
        </div>
        <div className="mt-4 text-center max-w-xl text-[#FBF8F3]">
          <span className="text-xs tracking-widest uppercase text-[#C5A880] font-medium">
            {currentPhoto.category || 'Galeri Prewedding'} · {activeIndex + 1} / {photos.length}
          </span>
          <p className="mt-1 text-sm font-light text-stone-300 font-sans">
            {currentPhoto.caption}
          </p>
        </div>
      </div>
    </div>
  );
};
