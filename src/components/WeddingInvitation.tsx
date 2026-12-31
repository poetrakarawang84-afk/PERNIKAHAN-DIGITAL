import React, { useState, useEffect, useMemo } from 'react';
import {
  Heart,
  Calendar,
  Clock,
  MapPin,
  ExternalLink,
  Copy,
  Check,
  Send,
  Video,
  Instagram,
  Gift,
  Sparkles,
  Users,
  Compass,
  MessageSquareHeart,
  ShieldCheck,
  Share2,
} from 'lucide-react';
import { WeddingData, RSVPGuest, GalleryPhoto } from '../types';
import { LightboxModal } from './LightboxModal';
import { LazyImage } from './LazyImage';
import { useResolvedMediaUrl } from '../utils/mediaStorage';
import { DEFAULT_WEDDING_DATA } from '../data/defaultData';
import { motion } from 'motion/react';

interface WeddingInvitationProps {
  data: WeddingData;
  guestName: string;
  rsvps: RSVPGuest[];
  onAddRSVP: (newRsvp: Omit<RSVPGuest, 'id' | 'submittedAt'>) => void;
  onOpenAdmin: () => void;
  showToast: (text: string, type?: 'success' | 'info' | 'error') => void;
}

export const WeddingInvitation: React.FC<WeddingInvitationProps> = ({
  data,
  guestName,
  rsvps,
  onAddRSVP,
  onOpenAdmin,
  showToast,
}) => {
  const resolvedBg = useResolvedMediaUrl(
    data.backgroundImageUrl || data.coverPhotoUrl,
    DEFAULT_WEDDING_DATA.backgroundImageUrl
  );

  // Countdown Timer
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  });

  useEffect(() => {
    const calculateTime = () => {
      const target = new Date(data.weddingDateIso).getTime();
      const now = new Date().getTime();
      const difference = target - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isPast: false });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [data.weddingDateIso]);

  // Gallery filter & Lightbox
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(['Semua']);
    data.galleryPhotos.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [data.galleryPhotos]);

  const filteredPhotos = useMemo(() => {
    if (selectedCategory === 'Semua') return data.galleryPhotos;
    return data.galleryPhotos.filter((p) => p.category === selectedCategory);
  }, [data.galleryPhotos, selectedCategory]);

  // RSVP Form State
  const [formName, setFormName] = useState(guestName || '');
  const [formWhatsapp, setFormWhatsapp] = useState('');
  const [formAttendance, setFormAttendance] = useState<'hadir' | 'tidak_hadir' | 'ragu'>('hadir');
  const [formGuestCount, setFormGuestCount] = useState<number>(1);
  const [formMessage, setFormMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Copy helper
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyText = (text: string, id: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast(`${label} berhasil disalin!`, 'success');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleRSVPSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      showToast('Mohon masukkan nama Anda', 'error');
      return;
    }
    if (!formMessage.trim()) {
      showToast('Mohon tuliskan doa atau ucapan Anda', 'error');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      onAddRSVP({
        name: formName.trim(),
        whatsapp: formWhatsapp.trim(),
        attendance: formAttendance,
        guestCount: formAttendance === 'hadir' ? Number(formGuestCount) : 0,
        message: formMessage.trim(),
      });
      setIsSubmitting(false);
      setFormMessage('');
      showToast('Terima kasih! Konfirmasi & ucapan Anda telah tersimpan.', 'success');
    }, 400);
  };

  // Calendar Event link helper (Google Calendar link)
  const getGoogleCalendarUrl = (event: typeof data.akad) => {
    const title = encodeURIComponent(event.calendarTitle || event.title);
    const details = encodeURIComponent(`Undangan Pernikahan ${data.groom.callName} & ${data.bride.callName} di ${event.venueName}`);
    const location = encodeURIComponent(`${event.venueName}, ${event.venueAddress}`);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}`;
  };

  return (
    <div className="relative min-h-screen text-[#FBF8F3] selection:bg-[#C5A880] selection:text-[#191412] overflow-x-hidden">
      {/* Uploaded Background Layer - Exactly identical to Cover Screen */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-[#111A13]">
        {resolvedBg && (
          <img
            src={resolvedBg}
            alt="Latar Belakang Pernikahan"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        )}
        {/* Exact same Gradients and Scrim as Cover Screen */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#111A13]/85 via-[#152217]/70 to-[#0F1811]/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(12,20,13,0.7)_100%)]" />
      </div>

      <div className="relative z-10">
        {/* Top Navigation Bar adhering to Top Bar Contract */}
        <header className="sticky top-0 z-30 bg-[#111A13]/90 backdrop-blur-md border-b border-[#A67C52]/30 transition-all">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Zone 1: Brand title */}
          <a
            href="#hero"
            className="font-cormorant text-xl font-bold tracking-wider text-white whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-[#C5A880]" />
            <span>{data.groom.callName} & {data.bride.callName}</span>
          </a>

          {/* Zone 2: Navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-xs uppercase tracking-widest font-medium text-stone-300">
            <a href="#mempelai" className="hover:text-[#C5A880] transition-colors whitespace-nowrap shrink-0">Mempelai</a>
            <a href="#acara" className="hover:text-[#C5A880] transition-colors whitespace-nowrap shrink-0">Acara</a>
            <a href="#cerita" className="hover:text-[#C5A880] transition-colors whitespace-nowrap shrink-0">Cerita</a>
            <a href="#galeri" className="hover:text-[#C5A880] transition-colors whitespace-nowrap shrink-0">Galeri</a>
            <a href="#rsvp" className="hover:text-[#C5A880] transition-colors whitespace-nowrap shrink-0">RSVP & Ucapan</a>
            <a href="#kado" className="hover:text-[#C5A880] transition-colors whitespace-nowrap shrink-0">Kado</a>
          </nav>

          {/* Zone 3: 1 Primary Action (Dashboard Admin button) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#FBF8F3] bg-[#2F2722]/90 hover:bg-[#3D332A] border border-[#A67C52]/40 rounded-full shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C5A880]" />
              <span>Kelola Undangan</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Header Section */}
      <section id="hero" className="relative pt-12 pb-16 px-4 text-center overflow-hidden">
        <div className="max-w-2xl mx-auto flex flex-col items-center">
          <span className="text-xs uppercase tracking-[0.25em] text-[#C5A880] font-semibold mb-3">
            {data.invitationTitle}
          </span>
          <h1 className="font-cormorant text-5xl sm:text-6xl md:text-7xl font-normal text-white leading-tight flex items-center justify-center flex-wrap gap-1 sm:gap-2 drop-shadow-md">
            <span className="inline-block animate-fly-left animate-float-groom">
              {data.groom.callName}
            </span>
            <span className="font-script text-4xl sm:text-5xl text-[#C5A880] mx-1">
              &
            </span>
            <span className="inline-block animate-fly-right animate-float-bride">
              {data.bride.callName}
            </span>
          </h1>
          <p className="mt-3 text-sm text-stone-300 tracking-widest font-light uppercase">
            {data.akad.dateStr}
          </p>

          {/* Guest personalization badge */}
          {guestName && (
            <div className="mt-4 px-4 py-1.5 bg-[#1C261E]/80 border border-[#A67C52]/40 rounded-full text-xs text-[#D4BD99] backdrop-blur-xs">
              Spesial untuk: <span className="font-semibold text-white">{guestName}</span>
            </div>
          )}

          {/* Hero Feature Image (Melayang) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="relative mt-8 w-full max-w-lg aspect-[16/10] rounded-2xl overflow-hidden shadow-2xl border border-[#A67C52]/40 animate-float-card"
          >
            <LazyImage
              src={data.coverPhotoUrl}
              fallbackSrc={DEFAULT_WEDDING_DATA.coverPhotoUrl}
              loading="eager"
              alt="Mempelai Berbahagia"
              containerClassName="w-full h-full"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
          </motion.div>
        </div>
      </section>

      {/* Ayat Suci & Mukaddimah (Melayang) */}
      <section className="py-12 px-4 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl mx-auto text-center p-6 sm:p-8 rounded-2xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 shadow-2xl animate-float-card"
        >
          <Heart className="w-5 h-5 text-[#C5A880] mx-auto mb-4" />
          <p className="font-serif text-xl sm:text-2xl text-white leading-relaxed tracking-wide font-normal dir-rtl">
            {data.sacredVerseArabic}
          </p>
          <p className="mt-4 text-sm text-stone-300 leading-relaxed italic font-light">
            &ldquo;{data.sacredVerseTranslation}&rdquo;
          </p>
          <span className="inline-block mt-3 text-xs uppercase tracking-widest font-semibold text-[#C5A880]">
            {data.sacredVerseSource}
          </span>
        </motion.div>
      </section>

      {/* Bagian Profil Mempelai */}
      <section id="mempelai" className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-[0.25em] text-[#C5A880] font-semibold">
              Pasangan Pengantin
            </span>
            <h2 className="font-cormorant text-4xl sm:text-5xl text-white mt-1 font-normal drop-shadow-sm">
              Kedua Mempelai
            </h2>
            <p className="mt-2 text-sm text-stone-300 font-light">
              Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta&apos;ala, kami bermaksud melangsungkan pernikahan kami:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center overflow-hidden py-4">
            {/* Mempelai Pria (Melayang & Masuk dari Kiri) */}
            <motion.div
              initial={{ opacity: 0, x: -80, y: 15 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="animate-float-groom flex flex-col items-center text-center p-6 rounded-2xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 shadow-2xl hover:border-[#C5A880]/50 transition-all"
            >
              <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full overflow-hidden border-4 border-[#C5A880]/60 shadow-xl mb-6">
                <LazyImage
                  src={data.groom.photoUrl}
                  fallbackSrc={DEFAULT_WEDDING_DATA.groom.photoUrl}
                  loading="eager"
                  alt={data.groom.fullName}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                />
              </div>

              <motion.h3
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="font-cormorant text-3xl font-semibold text-white"
              >
                {data.groom.fullName}
                {data.groom.title ? <span className="text-xl font-normal text-stone-300">, {data.groom.title}</span> : ''}
              </motion.h3>

              <motion.p
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="text-xs uppercase tracking-widest text-[#C5A880] font-medium mt-1"
              >
                — {data.groom.callName} —
              </motion.p>

              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="mt-4 text-xs sm:text-sm text-stone-300 leading-relaxed max-w-xs"
              >
                <p className="font-light">{data.groom.childNumber}</p>
                <p className="font-medium text-white mt-0.5">{data.groom.fatherName}</p>
                <p className="text-xs text-stone-400">&</p>
                <p className="font-medium text-white">{data.groom.motherName}</p>
              </motion.div>

              {data.groom.instagram && (
                <a
                  href={`https://instagram.com/${data.groom.instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 mt-5 px-3.5 py-1.5 rounded-full text-xs font-medium text-[#C5A880] bg-[#131C15]/80 border border-[#A67C52]/40 hover:bg-[#1C261E] hover:border-[#C5A880] transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#C5A880]" />
                  <span>{data.groom.instagram}</span>
                </a>
              )}
            </motion.div>

            {/* Mempelai Wanita (Melayang & Masuk dari Kanan) */}
            <motion.div
              initial={{ opacity: 0, x: 80, y: 15 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="animate-float-bride flex flex-col items-center text-center p-6 rounded-2xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 shadow-2xl hover:border-[#C5A880]/50 transition-all"
            >
              <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full overflow-hidden border-4 border-[#C5A880]/60 shadow-xl mb-6">
                <LazyImage
                  src={data.bride.photoUrl}
                  fallbackSrc={DEFAULT_WEDDING_DATA.bride.photoUrl}
                  loading="eager"
                  alt={data.bride.fullName}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                />
              </div>

              <motion.h3
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="font-cormorant text-3xl font-semibold text-white"
              >
                {data.bride.fullName}
                {data.bride.title ? <span className="text-xl font-normal text-stone-300">, {data.bride.title}</span> : ''}
              </motion.h3>

              <motion.p
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="text-xs uppercase tracking-widest text-[#C5A880] font-medium mt-1"
              >
                — {data.bride.callName} —
              </motion.p>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="mt-4 text-xs sm:text-sm text-stone-300 leading-relaxed max-w-xs"
              >
                <p className="font-light">{data.bride.childNumber}</p>
                <p className="font-medium text-white mt-0.5">{data.bride.fatherName}</p>
                <p className="text-xs text-stone-400">&</p>
                <p className="font-medium text-white">{data.bride.motherName}</p>
              </motion.div>

              {data.bride.instagram && (
                <a
                  href={`https://instagram.com/${data.bride.instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 mt-5 px-3.5 py-1.5 rounded-full text-xs font-medium text-[#C5A880] bg-[#131C15]/80 border border-[#A67C52]/40 hover:bg-[#1C261E] hover:border-[#C5A880] transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#C5A880]" />
                  <span>{data.bride.instagram}</span>
                </a>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Countdown & Agenda Acara */}
      <section id="acara" className="py-20 px-4 border-t border-[#A67C52]/20">
        <div className="max-w-4xl mx-auto">
          {/* Countdown Widget */}
          <div className="max-w-xl mx-auto text-center mb-16">
            <span className="text-xs uppercase tracking-[0.25em] text-[#C5A880] font-semibold">
              Menghitung Hari
            </span>
            <h2 className="font-cormorant text-4xl sm:text-5xl text-white mt-1 font-normal drop-shadow-sm">
              Hari Bahagia Kami
            </h2>

            {timeLeft.isPast ? (
              <div className="mt-6 p-4 rounded-xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 text-sm text-stone-300">
                Alhamdulillah acara telah terlaksana. Terima kasih atas doa restu seluruh keluarga dan sahabat tercinta.
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="grid grid-cols-4 gap-2 sm:gap-4 mt-8 animate-float-card"
              >
                <div className="p-3 sm:p-4 rounded-xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 shadow-lg">
                  <span className="block font-cormorant text-3xl sm:text-4xl font-bold text-white tabular-nums">
                    {timeLeft.days}
                  </span>
                  <span className="text-[11px] sm:text-xs text-[#C5A880] uppercase tracking-wider font-medium">Hari</span>
                </div>
                <div className="p-3 sm:p-4 rounded-xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 shadow-lg">
                  <span className="block font-cormorant text-3xl sm:text-4xl font-bold text-white tabular-nums">
                    {timeLeft.hours}
                  </span>
                  <span className="text-[11px] sm:text-xs text-[#C5A880] uppercase tracking-wider font-medium">Jam</span>
                </div>
                <div className="p-3 sm:p-4 rounded-xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 shadow-lg">
                  <span className="block font-cormorant text-3xl sm:text-4xl font-bold text-white tabular-nums">
                    {timeLeft.minutes}
                  </span>
                  <span className="text-[11px] sm:text-xs text-[#C5A880] uppercase tracking-wider font-medium">Menit</span>
                </div>
                <div className="p-3 sm:p-4 rounded-xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 shadow-lg">
                  <span className="block font-cormorant text-3xl sm:text-4xl font-bold text-white tabular-nums">
                    {timeLeft.seconds}
                  </span>
                  <span className="text-[11px] sm:text-xs text-[#C5A880] uppercase tracking-wider font-medium">Detik</span>
                </div>
              </motion.div>
            )}
          </div>

          {/* Cards Akad & Resepsi (Melayang dari Kiri & Kanan) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 overflow-hidden py-4">
            {/* Card Akad (Melayang dari Kiri) */}
            <motion.div
              initial={{ opacity: 0, x: -75, y: 15 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="animate-float-card p-6 sm:p-8 rounded-2xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 shadow-2xl hover:border-[#C5A880]/50 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#C5A880] font-semibold mb-2">
                  <Sparkles className="w-4 h-4 text-[#C5A880]" />
                  <span>Prosesi Sakral</span>
                </div>
                <h3 className="font-cormorant text-3xl font-semibold text-white">{data.akad.title}</h3>

                <div className="mt-6 space-y-3.5 text-xs sm:text-sm text-stone-300">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                    <span className="font-medium text-white">{data.akad.dateStr}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                    <span>{data.akad.timeStr}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-white">{data.akad.venueName}</p>
                      <p className="text-xs text-stone-300 mt-0.5 leading-relaxed">{data.akad.venueAddress}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-[#A67C52]/25 flex flex-wrap items-center gap-2.5">
                <a
                  href={data.akad.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-[#191412] bg-gradient-to-r from-[#A67C52] via-[#C5A880] to-[#A67C52] hover:brightness-110 transition-all shadow-sm"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Buka Google Maps</span>
                </a>
                <a
                  href={getGoogleCalendarUrl(data.akad)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#C5A880] bg-[#131C15]/80 border border-[#A67C52]/40 hover:bg-[#1C261E] hover:border-[#C5A880] transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Simpan ke Kalender</span>
                </a>
              </div>
            </motion.div>

            {/* Card Resepsi (Melayang dari Kanan) */}
            <motion.div
              initial={{ opacity: 0, x: 75, y: 15 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="animate-float-card-delay p-6 sm:p-8 rounded-2xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 shadow-2xl hover:border-[#C5A880]/50 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#C5A880] font-semibold mb-2">
                  <Heart className="w-4 h-4 text-[#C5A880]" />
                  <span>Syukuran & Ramah Tamah</span>
                </div>
                <h3 className="font-cormorant text-3xl font-semibold text-white">{data.reception.title}</h3>

                <div className="mt-6 space-y-3.5 text-xs sm:text-sm text-stone-300">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                    <span className="font-medium text-white">{data.reception.dateStr}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                    <span>{data.reception.timeStr}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-white">{data.reception.venueName}</p>
                      <p className="text-xs text-stone-300 mt-0.5 leading-relaxed">{data.reception.venueAddress}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-[#A67C52]/25 flex flex-wrap items-center gap-2.5">
                <a
                  href={data.reception.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-[#191412] bg-gradient-to-r from-[#A67C52] via-[#C5A880] to-[#A67C52] hover:brightness-110 transition-all shadow-sm"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Buka Google Maps</span>
                </a>
                <a
                  href={getGoogleCalendarUrl(data.reception)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#C5A880] bg-[#131C15]/80 border border-[#A67C52]/40 hover:bg-[#1C261E] hover:border-[#C5A880] transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Simpan ke Kalender</span>
                </a>
              </div>
            </motion.div>
          </div>

          {/* Live Streaming Banner (Melayang) */}
          {data.liveStreamingUrl && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="animate-float-card-alt mt-8 p-6 rounded-2xl bg-gradient-to-r from-[#18231A]/95 to-[#121B14]/95 border border-[#A67C52]/40 text-[#FBF8F3] shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 text-center sm:text-left">
                <div className="p-3 rounded-full bg-[#C5A880]/15 text-[#C5A880] shrink-0 border border-[#C5A880]/30">
                  <Video className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-serif text-lg font-semibold text-white">Siaran Langsung Pernikahan</h4>
                  <p className="text-xs text-stone-300 mt-0.5 font-light">
                    Bagi kerabat & sahabat yang berhalangan hadir langsung, saksikan momen sakral kami secara daring.
                  </p>
                </div>
              </div>
              <a
                href={data.liveStreamingUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs bg-gradient-to-r from-[#A67C52] via-[#C5A880] to-[#A67C52] hover:brightness-110 text-[#191412] font-semibold whitespace-nowrap transition-all shadow-md"
              >
                <span>Tonton Live Streaming</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </motion.div>
          )}
        </div>
      </section>

      {/* Love Story Timeline */}
      <section id="cerita" className="py-20 px-4 overflow-x-hidden">
        <div className="max-w-3xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-[0.25em] text-[#C5A880] font-semibold">
              Kisah Kami
            </span>
            <h2 className="font-cormorant text-4xl sm:text-5xl text-white mt-1 font-normal drop-shadow-sm">
              Perjalanan Cinta
            </h2>
            <p className="mt-2 text-sm text-stone-300 font-light">
              Setiap langkah yang terukir menjadi saksi perjalanan hingga bersatunya dua hati:
            </p>
          </div>

          <div className="relative border-l-2 border-[#A67C52]/40 ml-4 sm:ml-32 space-y-12 py-4">
            {data.loveStories.map((story, idx) => (
              <motion.div
                key={story.id}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -60 : 60, y: 10 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="relative pl-6 sm:pl-8 group"
              >
                {/* Year Badge as unboxed editorial metadata */}
                <div className="sm:absolute sm:-left-32 sm:top-1 sm:w-28 text-left sm:text-right pr-3 mb-1 sm:mb-0">
                  <span className="font-cormorant text-2xl font-bold text-[#C5A880] tabular-nums">
                    {story.year}
                  </span>
                </div>

                {/* Timeline node dot */}
                <div className="absolute -left-[9px] top-2 w-4 h-4 rounded-full bg-[#1C261E] border-2 border-[#C5A880] group-hover:scale-125 transition-transform" />

                <div className={`p-5 rounded-2xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 shadow-xl hover:border-[#C5A880]/50 transition-all ${idx % 2 === 0 ? 'animate-float-card' : 'animate-float-card-delay'}`}>
                  <h3 className="font-serif text-lg font-semibold text-white">{story.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-stone-300 leading-relaxed font-light">
                    {story.story}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Galeri Prewedding */}
      <section id="galeri" className="py-20 px-4 border-t border-[#A67C52]/20 overflow-hidden">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.25em] text-[#C5A880] font-semibold">
              Dokumentasi Bahagia
            </span>
            <h2 className="font-cormorant text-4xl sm:text-5xl text-white mt-1 font-normal drop-shadow-sm">
              Galeri Foto
            </h2>
            <p className="mt-2 text-sm text-stone-300 font-light">
              Momen manis yang tertangkap dalam lensa menjelang hari pernikahan:
            </p>

            {/* Filter Categories as interactive buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-gradient-to-r from-[#A67C52] via-[#C5A880] to-[#A67C52] text-[#191412] font-semibold shadow-md'
                      : 'bg-[#1C261E]/80 text-stone-300 border border-[#A67C52]/30 hover:bg-[#1C261E] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Photo Grid (Melayang dari Kiri & Kanan) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 py-2">
            {filteredPhotos.map((photo, idx) => (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -50 : 50, y: 15 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.7, delay: (idx % 3) * 0.1 }}
                onClick={() => setActivePhotoIndex(idx)}
                className={`group relative aspect-[4/3] rounded-2xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-all border border-[#A67C52]/30 ${
                  idx % 3 === 0
                    ? 'animate-float-card'
                    : idx % 3 === 1
                    ? 'animate-float-card-delay'
                    : 'animate-float-card-alt'
                }`}
              >
                <LazyImage
                  src={photo.url}
                  alt={photo.caption}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4 pointer-events-none">
                  <span className="text-[11px] text-[#C5A880] uppercase tracking-wider font-semibold">
                    {photo.category}
                  </span>
                  <p className="text-xs text-white line-clamp-2 mt-0.5 font-light">
                    {photo.caption}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Buku Tamu & RSVP Section */}
      <section id="rsvp" className="py-20 px-4 border-t border-[#A67C52]/20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-[0.25em] text-[#C5A880] font-semibold">
              Konfirmasi Kehadiran
            </span>
            <h2 className="font-cormorant text-4xl sm:text-5xl text-white mt-1 font-normal drop-shadow-sm">
              Buku Tamu & RSVP
            </h2>
            <p className="mt-2 text-sm text-stone-300 font-light">
              Kehadiran dan doa restu Bapak/Ibu/Saudara/i sangat berarti bagi kebahagiaan kami berdua:
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start overflow-hidden py-4">
            {/* Form RSVP (Melayang dari Kiri) */}
            <motion.div
              initial={{ opacity: 0, x: -80, y: 15 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="animate-float-card lg:col-span-6 p-6 sm:p-8 rounded-2xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 shadow-2xl hover:border-[#C5A880]/50 transition-all"
            >
              <h3 className="font-serif text-xl font-semibold text-white mb-4">Kirim Doa & Konfirmasi</h3>

              <form onSubmit={handleRSVPSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#C5A880] font-medium mb-1.5">
                    Nama Lengkap <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#A67C52]/40 bg-[#101711]/90 text-sm text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#C5A880]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#C5A880] font-medium mb-1.5">
                    Nomor WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={formWhatsapp}
                    onChange={(e) => setFormWhatsapp(e.target.value)}
                    placeholder="0812xxxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#A67C52]/40 bg-[#101711]/90 text-sm text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#C5A880]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#C5A880] font-medium mb-1.5">
                    Konfirmasi Kehadiran
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormAttendance('hadir')}
                      className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                        formAttendance === 'hadir'
                          ? 'bg-gradient-to-r from-[#A67C52] via-[#C5A880] to-[#A67C52] text-[#191412] border-transparent shadow-sm'
                          : 'bg-[#101711]/70 text-stone-300 border-[#A67C52]/35 hover:bg-[#131C15]'
                      }`}
                    >
                      Hadir
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormAttendance('tidak_hadir')}
                      className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                        formAttendance === 'tidak_hadir'
                          ? 'bg-gradient-to-r from-[#A67C52] via-[#C5A880] to-[#A67C52] text-[#191412] border-transparent shadow-sm'
                          : 'bg-[#101711]/70 text-stone-300 border-[#A67C52]/35 hover:bg-[#131C15]'
                      }`}
                    >
                      Tidak Hadir
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormAttendance('ragu')}
                      className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                        formAttendance === 'ragu'
                          ? 'bg-gradient-to-r from-[#A67C52] via-[#C5A880] to-[#A67C52] text-[#191412] border-transparent shadow-sm'
                          : 'bg-[#101711]/70 text-stone-300 border-[#A67C52]/35 hover:bg-[#131C15]'
                      }`}
                    >
                      Masih Ragu
                    </button>
                  </div>
                </div>

                {formAttendance === 'hadir' && (
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#C5A880] font-medium mb-1.5">
                      Jumlah Tamu
                    </label>
                    <select
                      value={formGuestCount}
                      onChange={(e) => setFormGuestCount(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#A67C52]/40 bg-[#101711]/90 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#C5A880]"
                    >
                      <option value={1} className="bg-[#1C261E] text-white">1 Orang</option>
                      <option value={2} className="bg-[#1C261E] text-white">2 Orang</option>
                      <option value={3} className="bg-[#1C261E] text-white">3 Orang</option>
                      <option value={4} className="bg-[#1C261E] text-white">4 Orang</option>
                      <option value={5} className="bg-[#1C261E] text-white">5 Orang</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#C5A880] font-medium mb-1.5">
                    Doa & Ucapan Restu <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder="Tuliskan ucapan selamat dan doa terbaik untuk kedua mempelai..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#A67C52]/40 bg-[#101711]/90 text-sm text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#C5A880] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs uppercase tracking-wider font-semibold text-[#191412] bg-gradient-to-r from-[#A67C52] via-[#C5A880] to-[#A67C52] hover:brightness-110 transition-all shadow-md cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Mengirim...' : 'Kirim Konfirmasi & Ucapan'}</span>
                </button>
              </form>
            </motion.div>

            {/* List Ucapan & Doa Tamu (Melayang dari Kanan) */}
            <motion.div
              initial={{ opacity: 0, x: 80, y: 15 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="animate-float-card-delay lg:col-span-6 p-6 sm:p-8 rounded-2xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 shadow-2xl flex flex-col h-[520px]"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#A67C52]/20 mb-4">
                <div className="flex items-center gap-2">
                  <MessageSquareHeart className="w-5 h-5 text-[#C5A880]" />
                  <h3 className="font-serif text-xl font-semibold text-white">Doa & Ucapan</h3>
                </div>
                <span className="text-xs text-[#C5A880] font-medium tabular-nums">
                  {rsvps.length} Ucapan Masuk
                </span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3.5 pr-2">
                {rsvps.length === 0 ? (
                  <div className="text-center py-16 text-stone-400 text-xs font-light">
                    Belum ada ucapan. Jadilah yang pertama memberikan doa restu!
                  </div>
                ) : (
                  rsvps.map((rsvp) => (
                    <div
                      key={rsvp.id}
                      className={`p-3.5 rounded-xl text-xs space-y-1.5 transition-all ${
                        rsvp.isPinned
                          ? 'bg-[#152217]/95 border border-[#C5A880]/50 shadow-sm'
                          : 'bg-[#111A13]/85 border border-[#A67C52]/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-white">{rsvp.name}</span>
                          {rsvp.isPinned && (
                            <span className="text-[10px] text-[#C5A880] font-semibold uppercase tracking-wider">
                              ★ Favorit
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-stone-400 tabular-nums">
                          {rsvp.submittedAt.split(' ')[0]}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[11px]">
                        <span
                          className={`font-medium ${
                            rsvp.attendance === 'hadir'
                              ? 'text-emerald-400'
                              : rsvp.attendance === 'tidak_hadir'
                              ? 'text-rose-400'
                              : 'text-amber-400'
                          }`}
                        >
                          {rsvp.attendance === 'hadir'
                            ? `✓ Hadir (${rsvp.guestCount} orang)`
                            : rsvp.attendance === 'tidak_hadir'
                            ? '✕ Berhalangan Hadir'
                            : '? Masih Ragu'}
                        </span>
                      </div>

                      <p className="text-xs text-stone-300 leading-relaxed pt-1 font-light italic">
                        &ldquo;{rsvp.message}&rdquo;
                      </p>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Fitur Wedding Gift (Amplop Digital & Kado Fisik) */}
      <section id="kado" className="py-20 px-4 border-t border-[#A67C52]/20">
        <div className="max-w-3xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-[0.25em] text-[#C5A880] font-semibold">
              Tanda Kasih
            </span>
            <h2 className="font-cormorant text-4xl sm:text-5xl text-white mt-1 font-normal drop-shadow-sm">
              Wedding Gift
            </h2>
            <p className="mt-2 text-sm text-stone-300 font-light">
              Doa restu Anda adalah karunia terindah bagi kami. Namun jika Anda ingin memberikan tanda kasih secara digital, Anda dapat melalui rekening berikut:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-hidden py-4">
            {data.bankAccounts.map((account, idx) => (
              <motion.div
                key={account.id}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -60 : 60, y: 15 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.8 }}
                className={`p-6 rounded-2xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 shadow-2xl flex flex-col justify-between hover:border-[#C5A880]/50 transition-all ${
                  idx % 2 === 0 ? 'animate-float-card' : 'animate-float-card-delay'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#C5A880]">
                      {account.bankName}
                    </span>
                    <Gift className="w-4 h-4 text-[#C5A880]" />
                  </div>

                  <p className="font-mono text-xl font-bold text-white tracking-wider tabular-nums">
                    {account.accountNumber}
                  </p>
                  <p className="text-xs text-stone-300 mt-1">
                    a.n. <span className="font-medium text-white">{account.accountHolder}</span>
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#A67C52]/25">
                  <button
                    onClick={() =>
                      handleCopyText(account.accountNumber, account.id, `Nomor rekening ${account.bankName}`)
                    }
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium text-[#C5A880] bg-[#131C15]/80 border border-[#A67C52]/40 hover:bg-[#1C261E] hover:border-[#C5A880] transition-colors cursor-pointer"
                  >
                    {copiedId === account.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400 font-semibold">Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin Nomor Rekening</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Pengiriman Kado Fisik (Melayang) */}
          {data.giftAddress && data.giftAddress.fullAddress && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8 }}
              className="mt-8 p-6 rounded-2xl bg-[#1C261E]/85 backdrop-blur-md border border-[#A67C52]/30 shadow-2xl animate-float-card-alt"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#C5A880] font-semibold">
                  <MapPin className="w-4 h-4 text-[#C5A880]" />
                  <span>Alamat Pengiriman Kado Fisik</span>
                </div>
                <button
                  onClick={() =>
                    handleCopyText(data.giftAddress.fullAddress, 'gift-address', 'Alamat kado')
                  }
                  className="inline-flex items-center gap-1 text-xs text-[#C5A880] hover:text-white underline cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  <span>Salin Alamat</span>
                </button>
              </div>

              <p className="text-sm font-semibold text-white">
                Penerima: {data.giftAddress.receiverName} ({data.giftAddress.phone})
              </p>
              <p className="text-xs sm:text-sm text-stone-300 mt-1 leading-relaxed">
                {data.giftAddress.fullAddress}
              </p>
              {data.giftAddress.note && (
                <p className="text-xs text-stone-400 italic mt-2">
                  *{data.giftAddress.note}
                </p>
              )}
            </motion.div>
          )}
        </div>
      </section>

      {/* Penutup & Footer (Melayang) */}
      <footer className="py-20 px-4 text-center bg-[#0C140E]/95 border-t border-[#A67C52]/25 text-[#FBF8F3] overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9 }}
          className="max-w-xl mx-auto space-y-6 animate-float-card"
        >
          <Heart className="w-6 h-6 text-[#C5A880] mx-auto fill-[#C5A880]/30" />
          <p className="text-xs sm:text-sm text-stone-300 font-light leading-relaxed">
            {data.closingMessage}
          </p>

          <p className="text-xs uppercase tracking-widest text-[#C5A880] font-medium pt-2">
            Kami yang berbahagia,
          </p>
          <h2 className="font-cormorant text-4xl sm:text-5xl font-normal text-white">
            {data.groom.callName} & {data.bride.callName}
          </h2>

          <p className="text-xs text-stone-400 font-light">
            Beserta segenap keluarga besar kedua mempelai
          </p>

          <div className="pt-10 border-t border-[#A67C52]/20 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-400 gap-4">
            <span>© 2026 Nirwana Wedding Studio · All Rights Reserved</span>
            <button
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-stone-300 hover:text-white transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C5A880]" />
              <span>Akses Dashboard Pengelola (Admin)</span>
            </button>
          </div>
        </motion.div>
      </footer>

      {/* Lightbox Modal */}
      {activePhotoIndex !== null && (
        <LightboxModal
          photos={filteredPhotos}
          activeIndex={activePhotoIndex}
          onClose={() => setActivePhotoIndex(null)}
          onSelectIndex={setActivePhotoIndex}
        />
      )}
      </div>
    </div>
  );
};
