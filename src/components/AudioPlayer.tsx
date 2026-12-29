import React, { useEffect, useState } from 'react';
import { Disc3, Volume2, VolumeX } from 'lucide-react';
import { weddingAudio } from '../utils/audio';

interface AudioPlayerProps {
  customMusicUrl?: string;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ customMusicUrl }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setIsPlaying(weddingAudio.getIsPlaying());
    const unsub = weddingAudio.subscribe((playing) => {
      setIsPlaying(playing);
    });
    return unsub;
  }, []);

  const handleToggle = () => {
    weddingAudio.toggle(customMusicUrl);
  };

  return (
    <div className="fixed bottom-6 left-6 z-40 flex items-center gap-2">
      <button
        onClick={handleToggle}
        className={`group flex items-center gap-2.5 px-3.5 py-2.5 rounded-full shadow-lg backdrop-blur-md transition-all duration-300 border ${
          isPlaying
            ? 'bg-[#3D332A]/90 text-[#FBF8F3] border-[#C5A880]/50 shadow-[#3D332A]/20'
            : 'bg-white/90 text-stone-700 border-stone-200 hover:bg-white shadow-stone-200/50'
        }`}
        title={isPlaying ? 'Jeda Musik Latar' : 'Putar Musik Latar'}
        aria-label="Toggle musik pernikahan"
      >
        <div className="relative flex items-center justify-center">
          <Disc3
            className={`w-5 h-5 transition-transform text-[#C5A880] ${
              isPlaying ? 'animate-spin-slow' : 'rotate-0'
            }`}
          />
        </div>
        <span className="text-xs font-medium tracking-wide hidden sm:inline">
          {isPlaying ? 'Musik Aktif' : 'Putar Musik'}
        </span>
        {isPlaying ? (
          <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
        ) : (
          <VolumeX className="w-3.5 h-3.5 text-stone-400" />
        )}
      </button>
    </div>
  );
};
