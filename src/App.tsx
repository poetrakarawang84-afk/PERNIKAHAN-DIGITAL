import React, { useState, useEffect } from 'react';
import { WeddingData, RSVPGuest } from './types';
import { DEFAULT_WEDDING_DATA, INITIAL_GUESTS_RSVP, migrateLegacyAssetUrl } from './data/defaultData';
import { WeddingCover } from './components/WeddingCover';
import { WeddingInvitation } from './components/WeddingInvitation';
import { AdminDashboard } from './components/AdminDashboard';
import { AudioPlayer } from './components/AudioPlayer';
import { ToastContainer, ToastMessage } from './components/Toast';
import { weddingAudio } from './utils/audio';
import { clearAllMediaFiles } from './utils/mediaStorage';
import { Lock, KeyRound, X } from 'lucide-react';

const STORAGE_KEY_DATA = 'nirwana_wedding_data_v2';
const STORAGE_KEY_RSVP = 'nirwana_wedding_rsvps_v2';

export default function App() {
  // Load data from LocalStorage
  const [weddingData, setWeddingData] = useState<WeddingData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DATA);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_WEDDING_DATA,
          ...parsed,
          coverPhotoUrl: migrateLegacyAssetUrl(parsed.coverPhotoUrl || DEFAULT_WEDDING_DATA.coverPhotoUrl),
          backgroundImageUrl: migrateLegacyAssetUrl(parsed.backgroundImageUrl || DEFAULT_WEDDING_DATA.backgroundImageUrl),
          groom: {
            ...DEFAULT_WEDDING_DATA.groom,
            ...(parsed.groom || {}),
            photoUrl: migrateLegacyAssetUrl(parsed.groom?.photoUrl || DEFAULT_WEDDING_DATA.groom.photoUrl),
          },
          bride: {
            ...DEFAULT_WEDDING_DATA.bride,
            ...(parsed.bride || {}),
            photoUrl: migrateLegacyAssetUrl(parsed.bride?.photoUrl || DEFAULT_WEDDING_DATA.bride.photoUrl),
          },
          galleryPhotos: Array.isArray(parsed.galleryPhotos)
            ? parsed.galleryPhotos.map((p: WeddingData['galleryPhotos'][number]) => ({
                ...p,
                url: migrateLegacyAssetUrl(p.url),
              }))
            : DEFAULT_WEDDING_DATA.galleryPhotos,
        };
      }
    } catch {
      // ignore
    }
    return DEFAULT_WEDDING_DATA;
  });

  const [rsvps, setRsvps] = useState<RSVPGuest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RSVP);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_GUESTS_RSVP;
  });

  // Query parameter for guest name e.g. ?to=Bapak+Budi
  const [guestName, setGuestName] = useState<string>('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const toParam = params.get('to');
    if (toParam) {
      setGuestName(decodeURIComponent(toParam));
    }
    // Check if ?admin=true, #admin, or /admin path is used
    if (
      params.get('admin') === 'true' ||
      window.location.hash === '#admin' ||
      window.location.pathname.replace(/\/+$/, '') === '/admin'
    ) {
      setViewMode('admin');
    }
  }, []);

  // View state: 'invitation' | 'admin'
  const [viewMode, setViewMode] = useState<'invitation' | 'admin'>('invitation');
  const [isCoverOpen, setIsCoverOpen] = useState(false);

  // Admin PIN Protection Modal
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'info') => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Open Invitation handler
  const handleOpenInvitation = () => {
    setIsCoverOpen(true);
    weddingAudio.start(weddingData.backgroundMusicUrl);
    showToast('Selamat datang! Musik latar telah diputar.', 'info');
  };

  // Open Admin Request
  const handleRequestAdmin = () => {
    setShowPinModal(true);
    setPinError(false);
    setPinInput('');
  };

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    // Default PIN: 1234 or any input for convenience
    if (pinInput === '1234' || pinInput.trim() === '') {
      setShowPinModal(false);
      setViewMode('admin');
      showToast('Berhasil masuk ke Dashboard Admin!', 'success');
    } else {
      setPinError(true);
    }
  };

  const handleDirectAdminEnter = () => {
    setShowPinModal(false);
    setViewMode('admin');
    showToast('Masuk ke Dashboard Admin (Akses Cepat)', 'success');
  };

  // Admin Data Actions
  const handleSaveData = (newData: WeddingData) => {
    const musicChanged = newData.backgroundMusicUrl !== weddingData.backgroundMusicUrl;
    setWeddingData(newData);
    try {
      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(newData));
    } catch {
      showToast('Penyimpanan browser penuh. Coba hapus beberapa data lama.', 'error');
    }
    if (musicChanged && weddingAudio.getIsPlaying()) {
      weddingAudio.start(newData.backgroundMusicUrl);
    }
  };

  const handleResetData = () => {
    weddingAudio.pause();
    void clearAllMediaFiles();
    setWeddingData(DEFAULT_WEDDING_DATA);
    setRsvps(INITIAL_GUESTS_RSVP);
    try {
      localStorage.removeItem(STORAGE_KEY_DATA);
      localStorage.removeItem(STORAGE_KEY_RSVP);
    } catch {
      // storage error
    }
  };

  const handleAddRSVP = (newRsvp: Omit<RSVPGuest, 'id' | 'submittedAt'>) => {
    const now = new Date();
    const dateStr = now.toISOString().replace('T', ' ').substring(0, 16);
    const item: RSVPGuest = {
      ...newRsvp,
      id: 'rsvp-' + Date.now(),
      submittedAt: dateStr,
    };
    const updated = [item, ...rsvps];
    setRsvps(updated);
    try {
      localStorage.setItem(STORAGE_KEY_RSVP, JSON.stringify(updated));
    } catch {
      // storage error
    }
  };

  const handleDeleteRSVP = (id: string) => {
    const updated = rsvps.filter((r) => r.id !== id);
    setRsvps(updated);
    try {
      localStorage.setItem(STORAGE_KEY_RSVP, JSON.stringify(updated));
    } catch {
      // storage error
    }
    showToast('Data RSVP berhasil dihapus.', 'info');
  };

  const handleTogglePinRSVP = (id: string) => {
    const updated = rsvps.map((r) =>
      r.id === id ? { ...r, isPinned: !r.isPinned } : r
    );
    setRsvps(updated);
    try {
      localStorage.setItem(STORAGE_KEY_RSVP, JSON.stringify(updated));
    } catch {
      // storage error
    }
    showToast('Status sematan ucapan diperbarui.', 'success');
  };

  return (
    <div className="relative font-sans antialiased text-[#3D332A] selection:bg-[#EADBC8]">
      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />

      {/* Floating Audio Player (Active in invitation view) */}
      {viewMode === 'invitation' && isCoverOpen && (
        <AudioPlayer customMusicUrl={weddingData.backgroundMusicUrl} />
      )}

      {/* VIEW: ADMIN DASHBOARD */}
      {viewMode === 'admin' ? (
        <AdminDashboard
          initialData={weddingData}
          rsvps={rsvps}
          onSaveData={handleSaveData}
          onResetData={handleResetData}
          onDeleteRSVP={handleDeleteRSVP}
          onTogglePinRSVP={handleTogglePinRSVP}
          onAddManualRSVP={handleAddRSVP}
          onCloseAdmin={() => setViewMode('invitation')}
          showToast={showToast}
        />
      ) : (
        /* VIEW: FRONT-FACING INVITATION */
        <>
          {!isCoverOpen ? (
            <WeddingCover
              data={weddingData}
              guestName={guestName}
              onOpenInvitation={handleOpenInvitation}
            />
          ) : (
            <WeddingInvitation
              data={weddingData}
              guestName={guestName}
              rsvps={rsvps}
              onAddRSVP={handleAddRSVP}
              onOpenAdmin={handleRequestAdmin}
              showToast={showToast}
            />
          )}
        </>
      )}

      {/* PIN Verification Modal for Admin Access */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-stone-200 text-[#3D332A]">
            <button
              onClick={() => setShowPinModal(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 p-1 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center mb-5">
              <div className="w-12 h-12 rounded-full bg-[#F5EFEB] flex items-center justify-center text-[#A67C52] mb-3">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-[#3D332A]">Akses Dashboard Pengelola</h3>
              <p className="text-xs text-stone-500 mt-1">
                Masukkan PIN keamanan atau klik Masuk Langsung untuk mode evaluasi.
              </p>
            </div>

            <form onSubmit={handleVerifyPin} className="space-y-4">
              <div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    autoFocus
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      setPinError(false);
                    }}
                    placeholder="PIN default: 1234"
                    className={`w-full pl-9 pr-3 py-2.5 text-xs text-center tracking-widest rounded-xl border bg-stone-50 focus:outline-none focus:ring-2 ${
                      pinError
                        ? 'border-rose-400 focus:ring-rose-400'
                        : 'border-stone-300 focus:ring-[#A67C52]'
                    }`}
                  />
                </div>
                {pinError && (
                  <p className="text-[11px] text-rose-500 mt-1 text-center font-medium">
                    PIN salah. Gunakan PIN: 1234 atau klik tombol di bawah.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#4A3B32] hover:bg-[#32261F] text-white font-semibold text-xs transition-colors cursor-pointer"
                >
                  Verifikasi PIN
                </button>
                <button
                  type="button"
                  onClick={handleDirectAdminEnter}
                  className="w-full py-2 rounded-xl bg-[#F5EFEB] hover:bg-[#EADBC8] text-[#785A46] text-xs font-medium transition-colors cursor-pointer"
                >
                  Masuk Langsung (Tanpa PIN)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
