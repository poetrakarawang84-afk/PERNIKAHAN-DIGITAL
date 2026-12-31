import React from 'react';
import { MailOpen, Heart, Sparkles } from 'lucide-react';
import { WeddingData } from '../types';
import { DEFAULT_WEDDING_DATA } from '../data/defaultData';
import { useResolvedMediaUrl } from '../utils/mediaStorage';
import { LazyImage } from './LazyImage';

interface WeddingCoverProps {
  data: WeddingData;
  guestName: string;
  onOpenInvitation: () => void;
}

export const WeddingCover: React.FC<WeddingCoverProps> = ({
  data,
  guestName,
  onOpenInvitation,
}) => {
  const resolvedBg = useResolvedMediaUrl(
    data.backgroundImageUrl || data.coverPhotoUrl,
    DEFAULT_WEDDING_DATA.backgroundImageUrl
  );

  const coupleCoverSrc = data.coverPhotoUrl || data.groom.photoUrl || DEFAULT_WEDDING_DATA.coverPhotoUrl;

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center gap-5 sm:gap-6 py-8 sm:py-10 px-6 overflow-x-hidden bg-[#241E1A] text-[#FBF8F3]">
      {/* Background Image with Dark Vignette Overlay */}
      <div className="absolute inset-0 z-0">
        {resolvedBg && (
          <img
            src={resolvedBg}
            alt="Cover Background Pernikahan"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center scale-105 transition-transform duration-1000 ease-out animate-in fade-in"
          />
        )}
        {/* Gradients and Scrim for AA contrast on lush grass */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#111A13]/85 via-[#152217]/70 to-[#0F1811]/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(12,20,13,0.7)_100%)]" />
      </div>

      {/* Header Title & Names */}
      <div className="relative z-10 w-full max-w-lg mx-auto text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 text-[#C5A880] text-[11px] sm:text-xs uppercase tracking-[0.3em] font-medium mb-2">
          <Sparkles className="w-3.5 h-3.5 text-[#C5A880]" />
          <span>The Wedding Invitation</span>
          <Sparkles className="w-3.5 h-3.5 text-[#C5A880]" />
        </div>

        <h1 className="font-cormorant text-4xl sm:text-5xl md:text-6xl font-normal tracking-wide text-white drop-shadow-md flex items-center justify-center flex-wrap gap-1 sm:gap-2">
          <span className="inline-block animate-fly-left animate-float-groom text-[#FBF8F3]">
            {data.groom.callName}
          </span>
          <span className="font-script text-3xl sm:text-4xl text-[#C5A880] mx-1 inline-block animate-in fade-in duration-700">
            &
          </span>
          <span className="inline-block animate-fly-right animate-float-bride text-[#FBF8F3]">
            {data.bride.callName}
          </span>
        </h1>

        <div className="flex items-center justify-center gap-3 mt-1.5 text-stone-300 text-xs sm:text-sm tracking-widest uppercase">
          <span>{data.akad.dateStr.split(',')[1] || data.akad.dateStr}</span>
        </div>
      </div>

      {/* Framed Couple Portrait */}
      <div className="relative z-10 flex items-center justify-center animate-float-card">
        <div className="relative p-2 rounded-[2.5rem] rounded-t-[999px] sm:rounded-[2.75rem] sm:rounded-t-[999px] bg-gradient-to-b from-[#C5A880]/60 via-[#A67C52]/30 to-[#C5A880]/50 shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
          <div className="w-56 h-48 sm:w-72 sm:h-56 md:w-80 md:h-60 rounded-[2.1rem] rounded-t-[999px] sm:rounded-[2.3rem] sm:rounded-t-[999px] overflow-hidden border border-[#FBF8F3]/25 bg-[#1B261C] relative">
            <LazyImage
              src={coupleCoverSrc}
              fallbackSrc={DEFAULT_WEDDING_DATA.coverPhotoUrl}
              alt={`${data.groom.callName} & ${data.bride.callName}`}
              loading="eager"
              containerClassName="w-full h-full"
              className="w-full h-full object-cover object-[52%_25%]"
            />
            <div className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-t from-[#111A13]/45 via-transparent to-transparent" />
          </div>
        </div>
      </div>

      {/* Guest Invitation Box & Open Button */}
      <div className="relative z-10 w-full max-w-md mx-auto text-center flex flex-col items-center">
        {/* Guest Name Card */}
        <div className="w-full bg-[#2F2722]/85 backdrop-blur-md border border-[#A67C52]/30 rounded-2xl p-4 sm:p-5 shadow-2xl mb-4 sm:mb-5 animate-float-card">
          <p className="text-[11px] sm:text-xs uppercase tracking-wider text-stone-300 font-light mb-1">
            Kepada Yth. Bapak/Ibu/Saudara/i:
          </p>
          <h2 className="text-lg sm:text-2xl font-serif font-semibold text-[#FBF8F3] tracking-wide my-0.5 sm:my-1">
            {guestName || 'Tamu Undangan Terhormat'}
          </h2>
          <p className="text-[11px] text-stone-300 italic mt-1">
            *Mohon maaf apabila ada kesalahan penulisan nama/gelar
          </p>
        </div>

        {/* Open Invitation CTA */}
        <button
          onClick={onOpenInvitation}
          className="group relative inline-flex items-center justify-center gap-3 px-8 py-3 rounded-full bg-gradient-to-r from-[#A67C52] via-[#C5A880] to-[#A67C52] text-[#241E1A] font-medium text-sm shadow-xl hover:shadow-[#C5A880]/30 hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 cursor-pointer"
        >
          <MailOpen className="w-4 h-4 text-[#241E1A] group-hover:-translate-y-0.5 transition-transform" />
          <span className="tracking-wider uppercase font-semibold text-xs">Buka Undangan</span>
          <Heart className="w-3.5 h-3.5 fill-[#241E1A] text-[#241E1A] opacity-70" />
        </button>

        <p className="text-stone-400 text-xs mt-3 tracking-wide font-light">
          Sentuh tombol untuk membuka & memutar musik
        </p>
      </div>
    </div>
  );
};
