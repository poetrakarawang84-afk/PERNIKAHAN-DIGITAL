import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Image as ImageIcon,
  Gift,
  Link as LinkIcon,
  Eye,
  Save,
  RotateCcw,
  ArrowLeft,
  Plus,
  Trash2,
  Download,
  Search,
  ExternalLink,
  Copy,
  Check,
  Heart,
  Pin,
  Smartphone,
  Monitor,
  Upload,
  Music,
  Loader2,
  X,
  Volume2,
} from 'lucide-react';
import { WeddingData, RSVPGuest, GalleryPhoto, LoveStoryItem, BankAccount } from '../types';
import {
  uploadImageToStorage,
  uploadAudioToStorage,
  useResolvedMediaUrl,
  isIdbMediaRef,
  getMediaMeta,
  formatFileSize,
} from '../utils/mediaStorage';

const ResolvedImg: React.FC<{
  src: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className }) => {
  const resolved = useResolvedMediaUrl(src);
  if (!resolved) {
    return (
      <div className={`bg-stone-200 animate-pulse flex items-center justify-center ${className || ''}`}>
        <ImageIcon className="w-4 h-4 text-stone-400" />
      </div>
    );
  }
  return <img src={resolved} alt={alt} referrerPolicy="no-referrer" className={className} />;
};

interface AdminDashboardProps {
  initialData: WeddingData;
  rsvps: RSVPGuest[];
  onSaveData: (data: WeddingData) => void;
  onResetData: () => void;
  onDeleteRSVP: (id: string) => void;
  onTogglePinRSVP: (id: string) => void;
  onAddManualRSVP: (rsvp: Omit<RSVPGuest, 'id' | 'submittedAt'>) => void;
  onCloseAdmin: () => void;
  showToast: (text: string, type?: 'success' | 'info' | 'error') => void;
}

type AdminTab =
  | 'overview'
  | 'mempelai'
  | 'acara'
  | 'galeri_cerita'
  | 'musik'
  | 'kado'
  | 'rsvp'
  | 'generator'
  | 'preview';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  initialData,
  rsvps,
  onSaveData,
  onResetData,
  onDeleteRSVP,
  onTogglePinRSVP,
  onAddManualRSVP,
  onCloseAdmin,
  showToast,
}) => {
  const [data, setData] = useState<WeddingData>(JSON.parse(JSON.stringify(initialData)));
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // RSVP filter & search state
  const [rsvpFilter, setRsvpFilter] = useState<'all' | 'hadir' | 'tidak_hadir' | 'ragu'>('all');
  const [rsvpSearch, setRsvpSearch] = useState('');

  // Manual RSVP modal state
  const [showAddRsvpModal, setShowAddRsvpModal] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualWa, setManualWa] = useState('');
  const [manualAtt, setManualAtt] = useState<'hadir' | 'tidak_hadir' | 'ragu'>('hadir');
  const [manualCount, setManualCount] = useState(1);
  const [manualMsg, setManualMsg] = useState('');

  // Link generator state
  const [guestNameInput, setGuestNameInput] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedWaMsg, setCopiedWaMsg] = useState(false);

  // New gallery item input state
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoCategory, setNewPhotoCategory] = useState('Prewedding');

  // New Love Story item state
  const [newStoryYear, setNewStoryYear] = useState('');
  const [newStoryTitle, setNewStoryTitle] = useState('');
  const [newStoryContent, setNewStoryContent] = useState('');

  // Upload states
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [isDraggingGallery, setIsDraggingGallery] = useState(false);
  const [isDraggingMusic, setIsDraggingMusic] = useState(false);
  const [musicMeta, setMusicMeta] = useState<{ name: string; type: string; size: number } | null>(null);
  const resolvedMusicPreviewUrl = useResolvedMediaUrl(data.backgroundMusicUrl);

  React.useEffect(() => {
    let active = true;
    if (isIdbMediaRef(data.backgroundMusicUrl)) {
      getMediaMeta(data.backgroundMusicUrl).then((meta) => {
        if (active) setMusicMeta(meta);
      });
    } else {
      setMusicMeta(null);
    }
    return () => {
      active = false;
    };
  }, [data.backgroundMusicUrl]);

  // Stats calculation
  const totalRsvp = rsvps.length;
  const hadirList = rsvps.filter((r) => r.attendance === 'hadir');
  const tidakHadirList = rsvps.filter((r) => r.attendance === 'tidak_hadir');
  const raguList = rsvps.filter((r) => r.attendance === 'ragu');
  const totalEstimatedGuests = hadirList.reduce((acc, curr) => acc + (curr.guestCount || 1), 0);

  // Save handler
  const handleSave = () => {
    onSaveData(data);
    showToast('Perubahan berhasil disimpan ke database!', 'success');
  };

  // Reset handler
  const handleReset = () => {
    if (window.confirm('Apakah Anda yakin ingin mengembalikan semua data ke pengaturan default?')) {
      onResetData();
      showToast('Data berhasil di-reset ke default.', 'info');
    }
  };

  // Export CSV handler
  const handleExportCSV = () => {
    const headers = ['Nama', 'WhatsApp', 'Kehadiran', 'Jumlah Tamu', 'Waktu Kirim', 'Doa/Pesan'];
    const rows = rsvps.map((r) => [
      `"${r.name.replace(/"/g, '""')}"`,
      `"${r.whatsapp || '-'}"`,
      `"${r.attendance}"`,
      `"${r.guestCount}"`,
      `"${r.submittedAt}"`,
      `"${r.message.replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rekap_rsvp_pernikahan_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('File rekap RSVP (.csv) berhasil diunduh!', 'success');
  };

  // Add gallery photo
  const handleAddPhoto = () => {
    if (!newPhotoUrl.trim()) {
      showToast('Masukkan URL foto terlebih dahulu', 'error');
      return;
    }
    const newPhoto: GalleryPhoto = {
      id: 'photo-' + Date.now(),
      url: newPhotoUrl.trim(),
      caption: newPhotoCaption.trim() || 'Momen prewedding',
      category: newPhotoCategory.trim() || 'Prewedding',
    };
    setData({
      ...data,
      galleryPhotos: [...data.galleryPhotos, newPhoto],
    });
    setNewPhotoUrl('');
    setNewPhotoCaption('');
    showToast('Foto berhasil ditambahkan ke galeri!', 'success');
  };

  const handleDeletePhoto = (id: string) => {
    setData({
      ...data,
      galleryPhotos: data.galleryPhotos.filter((p) => p.id !== id),
    });
    showToast('Foto dihapus dari galeri.', 'info');
  };

  // Upload single image helper (for portraits, cover, background, replace gallery photo)
  const handleSingleImageUpload = async (
    file: File | undefined,
    fieldKey: string,
    onDone: (ref: string) => void,
    label: string
  ) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Pilih file gambar (JPG, PNG, WebP, atau GIF).', 'error');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      showToast('Ukuran foto maksimal 20 MB.', 'error');
      return;
    }
    setUploadingField(fieldKey);
    try {
      const ref = await uploadImageToStorage(file);
      onDone(ref);
      showToast(`${label} berhasil diunggah! Klik "Simpan Perubahan" untuk menerapkan.`, 'success');
    } catch {
      showToast(`Gagal mengunggah ${label}. Coba gunakan file lain.`, 'error');
    } finally {
      setUploadingField(null);
    }
  };

  // Upload multiple photos directly into gallery
  const handleMultipleGalleryUpload = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      showToast('Tidak ada file gambar valid yang dipilih.', 'error');
      return;
    }
    setUploadingField('gallery-multi');
    try {
      const newItems: GalleryPhoto[] = [];
      let skipped = 0;
      for (const file of files) {
        if (file.size > 20 * 1024 * 1024) {
          skipped += 1;
          continue;
        }
        const ref = await uploadImageToStorage(file);
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim();
        newItems.push({
          id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url: ref,
          caption: newPhotoCaption.trim() || cleanName || 'Momen bahagia',
          category: newPhotoCategory.trim() || 'Prewedding',
        });
      }
      if (newItems.length > 0) {
        setData((prev) => ({
          ...prev,
          galleryPhotos: [...prev.galleryPhotos, ...newItems],
        }));
        setNewPhotoCaption('');
        showToast(
          `${newItems.length} foto berhasil diunggah ke galeri!${skipped > 0 ? ` (${skipped} dilewati >20MB)` : ''} Jangan lupa klik Simpan Perubahan.`,
          'success'
        );
      } else {
        showToast('Semua file melebihi batas ukuran 20 MB.', 'error');
      }
    } catch {
      showToast('Gagal mengunggah beberapa foto ke penyimpanan browser.', 'error');
    } finally {
      setUploadingField(null);
    }
  };

  // Upload background music file
  const handleBackgroundMusicUpload = async (file?: File) => {
    if (!file) return;
    const isAudioMime = file.type.startsWith('audio/');
    const isAudioExt = /\.(mp3|wav|m4a|ogg|aac|flac|opus)$/i.test(file.name);
    if (!isAudioMime && !isAudioExt) {
      showToast('Pilih file audio yang valid (MP3, WAV, M4A, OGG, AAC).', 'error');
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      showToast('Ukuran file musik maksimal 30 MB.', 'error');
      return;
    }
    setUploadingField('music');
    try {
      const ref = await uploadAudioToStorage(file);
      setData((prev) => ({
        ...prev,
        backgroundMusicUrl: ref,
        backgroundMusicName: file.name,
      }));
      showToast(`Musik "${file.name}" berhasil diunggah! Klik "Simpan Perubahan" untuk menerapkan.`, 'success');
    } catch {
      showToast('Gagal menyimpan file musik di browser.', 'error');
    } finally {
      setUploadingField(null);
    }
  };

  const handleClearBackgroundMusic = () => {
    setData((prev) => ({
      ...prev,
      backgroundMusicUrl: '',
      backgroundMusicName: '',
    }));
    showToast('Musik latar dikembalikan ke alunan musik bawaan.', 'info');
  };

  // Add love story
  const handleAddStory = () => {
    if (!newStoryYear.trim() || !newStoryTitle.trim()) {
      showToast('Tahun dan Judul cerita wajib diisi', 'error');
      return;
    }
    const newStory: LoveStoryItem = {
      id: 'story-' + Date.now(),
      year: newStoryYear.trim(),
      title: newStoryTitle.trim(),
      story: newStoryContent.trim(),
    };
    setData({
      ...data,
      loveStories: [...data.loveStories, newStory],
    });
    setNewStoryYear('');
    setNewStoryTitle('');
    setNewStoryContent('');
    showToast('Babak cerita baru berhasil ditambahkan!', 'success');
  };

  const handleDeleteStory = (id: string) => {
    setData({
      ...data,
      loveStories: data.loveStories.filter((s) => s.id !== id),
    });
    showToast('Kisah dihapus dari timeline.', 'info');
  };

  // Bank account handlers
  const handleAddBank = () => {
    const newBank: BankAccount = {
      id: 'bank-' + Date.now(),
      bankName: 'Bank Baru',
      accountNumber: '1234567890',
      accountHolder: `${data.groom.callName} / ${data.bride.callName}`,
      logoType: 'other',
    };
    setData({
      ...data,
      bankAccounts: [...data.bankAccounts, newBank],
    });
    showToast('Rekening baru ditambahkan. Silakan ubah nomor rekening.', 'success');
  };

  const handleDeleteBank = (id: string) => {
    setData({
      ...data,
      bankAccounts: data.bankAccounts.filter((b) => b.id !== id),
    });
  };

  // Generate Guest link
  const currentOrigin = window.location.origin + window.location.pathname;
  const generatedGuestUrl = guestNameInput.trim()
    ? `${currentOrigin}?to=${encodeURIComponent(guestNameInput.trim())}`
    : currentOrigin;

  const generatedWaText = `Kepada Yth. *${guestNameInput.trim() || 'Bapak/Ibu/Saudara/i'}*,\n\nTanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada pernikahan kami:\n\n*${data.groom.fullName} & ${data.bride.fullName}*\n\nBerikut tautan undangan pernikahan digital kami untuk informasi lengkap agenda acara dan konfirmasi kehadiran:\n${generatedGuestUrl}\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.\n\nTerima kasih,\n*${data.groom.callName} & ${data.bride.callName}*`;

  const handleCopyGuestUrl = () => {
    navigator.clipboard.writeText(generatedGuestUrl);
    setCopiedLink(true);
    showToast('Tautan undangan berhasil disalin!', 'success');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyWaMessage = () => {
    navigator.clipboard.writeText(generatedWaText);
    setCopiedWaMsg(true);
    showToast('Teks pesan WhatsApp siap kirim berhasil disalin!', 'success');
    setTimeout(() => setCopiedWaMsg(false), 2000);
  };

  // Filtered RSVPs
  const filteredRsvps = rsvps.filter((r) => {
    const matchFilter = rsvpFilter === 'all' || r.attendance === rsvpFilter;
    const matchSearch =
      r.name.toLowerCase().includes(rsvpSearch.toLowerCase()) ||
      r.message.toLowerCase().includes(rsvpSearch.toLowerCase()) ||
      r.whatsapp.includes(rsvpSearch);
    return matchFilter && matchSearch;
  });

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#3D332A] flex flex-col">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-stone-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onCloseAdmin}
              className="p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
              title="Kembali ke Undangan"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-[#3D332A] leading-tight flex items-center gap-2">
                <span>Dashboard Pengelola Undangan</span>
                <span className="hidden sm:inline text-xs font-normal px-2 py-0.5 rounded-md bg-[#F5EFEB] text-[#785A46] border border-[#EADBC8]">
                  v2.0 Realtime Editor
                </span>
              </h1>
              <p className="text-xs text-stone-500 hidden sm:block">
                Edit konten pengantin, acara, galeri foto, rekap RSVP, dan generator link tamu
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="px-3 py-1.5 rounded-xl border border-stone-300 text-stone-600 hover:bg-stone-50 text-xs font-medium transition-colors hidden md:inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Data</span>
            </button>

            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#4A3B32] hover:bg-[#32261F] shadow-sm transition-all cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#C5A880]" />
              <span>Simpan Perubahan</span>
            </button>

            <button
              onClick={onCloseAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#785A46] bg-[#F5EFEB] hover:bg-[#EADBC8] border border-[#EADBC8] transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span className="hidden sm:inline">Pratinjau Undangan</span>
            </button>
          </div>
        </div>

        {/* Secondary Subnav Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto border-t border-stone-100 py-1.5 scrollbar-none">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-[#4A3B32] text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Ringkasan</span>
          </button>

          <button
            onClick={() => setActiveTab('mempelai')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'mempelai'
                ? 'bg-[#4A3B32] text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Profil Mempelai</span>
          </button>

          <button
            onClick={() => setActiveTab('acara')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'acara'
                ? 'bg-[#4A3B32] text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Jadwal & Lokasi</span>
          </button>

          <button
            onClick={() => setActiveTab('galeri_cerita')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'galeri_cerita'
                ? 'bg-[#4A3B32] text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Galeri & Cerita Cinta</span>
          </button>

          <button
            onClick={() => setActiveTab('musik')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'musik'
                ? 'bg-[#4A3B32] text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span>Musik Latar</span>
          </button>

          <button
            onClick={() => setActiveTab('kado')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'kado'
                ? 'bg-[#4A3B32] text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Rekening & Kado</span>
          </button>

          <button
            onClick={() => setActiveTab('rsvp')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'rsvp'
                ? 'bg-[#4A3B32] text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Rekap RSVP ({rsvps.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('generator')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'generator'
                ? 'bg-[#4A3B32] text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>Link Tamu WhatsApp</span>
          </button>

          <button
            onClick={() => setActiveTab('preview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'preview'
                ? 'bg-[#4A3B32] text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Simulator HP</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
                <span className="text-xs uppercase tracking-wider text-stone-500 font-medium">Total RSVP Masuk</span>
                <p className="mt-2 text-3xl font-bold text-[#3D332A] tabular-nums">{totalRsvp}</p>
                <span className="text-xs text-stone-500 mt-1 block">Konfirmasi tamu</span>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
                <span className="text-xs uppercase tracking-wider text-emerald-700 font-medium">Konfirmasi Hadir</span>
                <p className="mt-2 text-3xl font-bold text-emerald-600 tabular-nums">{hadirList.length}</p>
                <span className="text-xs text-emerald-800 mt-1 block">Tamu menyatakan hadir</span>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
                <span className="text-xs uppercase tracking-wider text-blue-700 font-medium">Estimasi Jumlah Orang</span>
                <p className="mt-2 text-3xl font-bold text-blue-600 tabular-nums">{totalEstimatedGuests}</p>
                <span className="text-xs text-blue-800 mt-1 block">Total porsi katering tamu</span>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
                <span className="text-xs uppercase tracking-wider text-rose-700 font-medium">Berhalangan Hadir</span>
                <p className="mt-2 text-3xl font-bold text-rose-600 tabular-nums">{tidakHadirList.length}</p>
                <span className="text-xs text-rose-800 mt-1 block">{raguList.length} tamu masih ragu</span>
              </div>
            </div>

            {/* Quick Actions & Live Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 p-6 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#3D332A]">Status Undangan Pernikahan</h2>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-medium">
                    Aktif & Siap Disebarkan
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[#FBF8F3] border border-[#EADBC8] flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-[#A67C52]/30">
                    <ResolvedImg
                      src={data.coverPhotoUrl}
                      alt="Cover"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif text-lg font-bold text-[#3D332A] truncate">
                      {data.groom.fullName} & {data.bride.fullName}
                    </h3>
                    <p className="text-xs text-stone-600 mt-0.5">
                      {data.akad.dateStr} · {data.akad.venueName}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-[#785A46]">
                      <span>{data.galleryPhotos.length} Foto Galeri</span>
                      <span>·</span>
                      <span>{data.loveStories.length} Tonggak Cerita</span>
                      <span>·</span>
                      <span>{data.bankAccounts.length} Rekening Kado</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => setActiveTab('generator')}
                    className="p-3.5 rounded-xl border border-stone-200 hover:border-[#A67C52] bg-stone-50/50 hover:bg-white text-left transition-all cursor-pointer"
                  >
                    <span className="font-semibold text-xs text-[#3D332A] block">Buat Link Undangan WhatsApp</span>
                    <span className="text-[11px] text-stone-500 mt-0.5 block">Kirim undangan personal per nama tamu</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('rsvp')}
                    className="p-3.5 rounded-xl border border-stone-200 hover:border-[#A67C52] bg-stone-50/50 hover:bg-white text-left transition-all cursor-pointer"
                  >
                    <span className="font-semibold text-xs text-[#3D332A] block">Unduh Rekap Tamu (.CSV)</span>
                    <span className="text-[11px] text-stone-500 mt-0.5 block">Ekspor data kehadiran ke spreadsheet</span>
                  </button>
                </div>
              </div>

              {/* Ucapan Terkini */}
              <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs flex flex-col justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#3D332A] mb-3">Ucapan Tamu Terakhir</h2>
                  <div className="space-y-3">
                    {rsvps.slice(0, 3).map((r) => (
                      <div key={r.id} className="p-3 rounded-xl bg-stone-50 border border-stone-200/60 text-xs">
                        <div className="flex items-center justify-between font-semibold text-[#3D332A]">
                          <span className="truncate">{r.name}</span>
                          <span className="text-[10px] text-stone-400 font-normal">{r.submittedAt.split(' ')[0]}</span>
                        </div>
                        <p className="text-stone-600 line-clamp-2 mt-1 italic">
                          &ldquo;{r.message}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('rsvp')}
                  className="mt-4 w-full py-2 text-center text-xs font-semibold text-[#785A46] hover:text-[#3D332A] border border-dashed border-stone-300 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer"
                >
                  Lihat Semua {rsvps.length} Ucapan & RSVP →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PROFIL MEMPELAI */}
        {activeTab === 'mempelai' && (
          <div className="space-y-8 bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 shadow-xs">
            <div>
              <h2 className="text-lg font-bold text-[#3D332A]">Informasi Kedua Mempelai</h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Ubah nama, silsilah keluarga orang tua, foto, serta media sosial kedua pengantin
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Mempelai Pria */}
              <div className="p-5 rounded-xl bg-stone-50 border border-stone-200 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-stone-200">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-stone-300 shrink-0">
                    <ResolvedImg src={data.groom.photoUrl} alt="Groom" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-[#3D332A]">Mempelai Pria</h3>
                    <p className="text-xs text-stone-500">Profil & Data Diri</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Nama Panggilan</label>
                    <input
                      type="text"
                      value={data.groom.callName}
                      onChange={(e) =>
                        setData({ ...data, groom: { ...data.groom, callName: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Gelar (Opsional)</label>
                    <input
                      type="text"
                      value={data.groom.title}
                      onChange={(e) =>
                        setData({ ...data, groom: { ...data.groom, title: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    value={data.groom.fullName}
                    onChange={(e) =>
                      setData({ ...data, groom: { ...data.groom, fullName: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Urutan Putra (e.g. Putra pertama dari)</label>
                  <input
                    type="text"
                    value={data.groom.childNumber}
                    onChange={(e) =>
                      setData({ ...data, groom: { ...data.groom, childNumber: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Nama Ayah</label>
                    <input
                      type="text"
                      value={data.groom.fatherName}
                      onChange={(e) =>
                        setData({ ...data, groom: { ...data.groom, fatherName: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Nama Ibu</label>
                    <input
                      type="text"
                      value={data.groom.motherName}
                      onChange={(e) =>
                        setData({ ...data, groom: { ...data.groom, motherName: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Instagram (@)</label>
                    <input
                      type="text"
                      value={data.groom.instagram}
                      onChange={(e) =>
                        setData({ ...data, groom: { ...data.groom, instagram: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Foto Profil Pria (Upload atau URL)</label>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#4A3B32] hover:bg-[#32261F] rounded-lg transition-colors cursor-pointer shrink-0">
                        {uploadingField === 'groom' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            void handleSingleImageUpload(
                              f,
                              'groom',
                              (ref) => setData((prev) => ({ ...prev, groom: { ...prev.groom, photoUrl: ref } })),
                              'Foto Mempelai Pria'
                            );
                          }}
                        />
                      </label>
                      <input
                        type="text"
                        value={isIdbMediaRef(data.groom.photoUrl) ? '' : data.groom.photoUrl}
                        placeholder={isIdbMediaRef(data.groom.photoUrl) ? 'Foto terunggah dari perangkat' : 'https://...'}
                        onChange={(e) =>
                          setData({ ...data, groom: { ...data.groom, photoUrl: e.target.value } })
                        }
                        className="flex-1 min-w-0 px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Mempelai Wanita */}
              <div className="p-5 rounded-xl bg-stone-50 border border-stone-200 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-stone-200">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-stone-300 shrink-0">
                    <ResolvedImg src={data.bride.photoUrl} alt="Bride" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-[#3D332A]">Mempelai Wanita</h3>
                    <p className="text-xs text-stone-500">Profil & Data Diri</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Nama Panggilan</label>
                    <input
                      type="text"
                      value={data.bride.callName}
                      onChange={(e) =>
                        setData({ ...data, bride: { ...data.bride, callName: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Gelar (Opsional)</label>
                    <input
                      type="text"
                      value={data.bride.title}
                      onChange={(e) =>
                        setData({ ...data, bride: { ...data.bride, title: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    value={data.bride.fullName}
                    onChange={(e) =>
                      setData({ ...data, bride: { ...data.bride, fullName: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Urutan Putri (e.g. Putri kedua dari)</label>
                  <input
                    type="text"
                    value={data.bride.childNumber}
                    onChange={(e) =>
                      setData({ ...data, bride: { ...data.bride, childNumber: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Nama Ayah</label>
                    <input
                      type="text"
                      value={data.bride.fatherName}
                      onChange={(e) =>
                        setData({ ...data, bride: { ...data.bride, fatherName: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Nama Ibu</label>
                    <input
                      type="text"
                      value={data.bride.motherName}
                      onChange={(e) =>
                        setData({ ...data, bride: { ...data.bride, motherName: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Instagram (@)</label>
                    <input
                      type="text"
                      value={data.bride.instagram}
                      onChange={(e) =>
                        setData({ ...data, bride: { ...data.bride, instagram: e.target.value } })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Foto Profil Wanita (Upload atau URL)</label>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#4A3B32] hover:bg-[#32261F] rounded-lg transition-colors cursor-pointer shrink-0">
                        {uploadingField === 'bride' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            void handleSingleImageUpload(
                              f,
                              'bride',
                              (ref) => setData((prev) => ({ ...prev, bride: { ...prev.bride, photoUrl: ref } })),
                              'Foto Mempelai Wanita'
                            );
                          }}
                        />
                      </label>
                      <input
                        type="text"
                        value={isIdbMediaRef(data.bride.photoUrl) ? '' : data.bride.photoUrl}
                        placeholder={isIdbMediaRef(data.bride.photoUrl) ? 'Foto terunggah dari perangkat' : 'https://...'}
                        onChange={(e) =>
                          setData({ ...data, bride: { ...data.bride, photoUrl: e.target.value } })
                        }
                        className="flex-1 min-w-0 px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Ayat Suci & Kutipan */}
            <div className="pt-6 border-t border-stone-200 space-y-4">
              <h3 className="font-semibold text-sm text-[#3D332A]">Ayat Suci & Kutipan Pembuka</h3>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Teks Bahasa Arab</label>
                <input
                  type="text"
                  value={data.sacredVerseArabic}
                  onChange={(e) => setData({ ...data, sacredVerseArabic: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 bg-white dir-rtl"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Terjemahan Bahasa Indonesia</label>
                <textarea
                  rows={2}
                  value={data.sacredVerseTranslation}
                  onChange={(e) => setData({ ...data, sacredVerseTranslation: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Sumber Ayat (e.g. QS. Ar-Rum: 21)</label>
                  <input
                    type="text"
                    value={data.sacredVerseSource}
                    onChange={(e) => setData({ ...data, sacredVerseSource: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Foto Sampul / Hero Cover (Upload atau URL)</label>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#4A3B32] hover:bg-[#32261F] rounded-lg transition-colors cursor-pointer shrink-0">
                      {uploadingField === 'cover' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          void handleSingleImageUpload(
                            f,
                            'cover',
                            (ref) => setData((prev) => ({ ...prev, coverPhotoUrl: ref })),
                            'Foto Sampul Cover'
                          );
                        }}
                      />
                    </label>
                    <input
                      type="text"
                      value={isIdbMediaRef(data.coverPhotoUrl) ? '' : data.coverPhotoUrl}
                      placeholder={isIdbMediaRef(data.coverPhotoUrl) ? 'Foto terunggah dari perangkat' : 'https://...'}
                      onChange={(e) => setData({ ...data, coverPhotoUrl: e.target.value })}
                      className="flex-1 min-w-0 px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                    {data.coverPhotoUrl && (
                      <div className="w-9 h-9 rounded-lg overflow-hidden border border-stone-300 shrink-0">
                        <ResolvedImg
                          src={data.coverPhotoUrl}
                          alt="Thumbnail Cover"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Latar Belakang / Background Tema Undangan (Upload atau URL)
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#4A3B32] hover:bg-[#32261F] rounded-lg transition-colors cursor-pointer shrink-0">
                      {uploadingField === 'bg' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          void handleSingleImageUpload(
                            f,
                            'bg',
                            (ref) => setData((prev) => ({ ...prev, backgroundImageUrl: ref })),
                            'Latar Belakang Undangan'
                          );
                        }}
                      />
                    </label>
                    <input
                      type="text"
                      value={isIdbMediaRef(data.backgroundImageUrl) ? '' : (data.backgroundImageUrl || '')}
                      onChange={(e) => setData({ ...data, backgroundImageUrl: e.target.value })}
                      placeholder={isIdbMediaRef(data.backgroundImageUrl) ? 'Background terunggah dari perangkat' : '/assets/aistudio/28f9b6c8ffcbb6baecfe8bda7deae4e4_6e459051.jpg'}
                      className="flex-1 min-w-0 px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                    {data.backgroundImageUrl && (
                      <div className="w-10 h-10 rounded-lg overflow-hidden border border-stone-300 shrink-0">
                        <ResolvedImg
                          src={data.backgroundImageUrl}
                          alt="Thumbnail Background"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                  <span className="text-[11px] text-stone-500 mt-1 block">
                    Latar belakang ini diterapkan di seluruh halaman undangan dan amplop cover.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ACARA & LOKASI */}
        {activeTab === 'acara' && (
          <div className="space-y-8 bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 shadow-xs">
            <div>
              <h2 className="text-lg font-bold text-[#3D332A]">Detail Rangkaian Acara & Countdown</h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Konfigurasi tanggal, waktu, lokasi maps, live streaming, dan video sinematik
              </p>
            </div>

            {/* Target Countdown */}
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
              <label className="block text-xs font-semibold text-amber-900 mb-1">
                Target Waktu Countdown (Format: YYYY-MM-DDTHH:mm:ss)
              </label>
              <input
                type="datetime-local"
                value={data.weddingDateIso.substring(0, 16)}
                onChange={(e) => setData({ ...data, weddingDateIso: e.target.value + ':00' })}
                className="px-3 py-2 text-xs rounded-lg border border-amber-300 bg-white text-stone-800"
              />
              <span className="text-[11px] text-amber-700 block mt-1">
                Hitungan mundur di beranda undangan akan secara otomatis menghitung hingga tanggal ini.
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Akad Nikah */}
              <div className="p-5 rounded-xl bg-stone-50 border border-stone-200 space-y-3.5">
                <h3 className="font-semibold text-sm text-[#3D332A] pb-2 border-b border-stone-200">
                  Agenda Akad Nikah
                </h3>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Nama Agenda</label>
                  <input
                    type="text"
                    value={data.akad.title}
                    onChange={(e) => setData({ ...data, akad: { ...data.akad, title: e.target.value } })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Hari & Tanggal</label>
                    <input
                      type="text"
                      value={data.akad.dateStr}
                      onChange={(e) => setData({ ...data, akad: { ...data.akad, dateStr: e.target.value } })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Waktu</label>
                    <input
                      type="text"
                      value={data.akad.timeStr}
                      onChange={(e) => setData({ ...data, akad: { ...data.akad, timeStr: e.target.value } })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Nama Tempat / Masjid</label>
                  <input
                    type="text"
                    value={data.akad.venueName}
                    onChange={(e) => setData({ ...data, akad: { ...data.akad, venueName: e.target.value } })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Alamat Lengkap</label>
                  <textarea
                    rows={2}
                    value={data.akad.venueAddress}
                    onChange={(e) => setData({ ...data, akad: { ...data.akad, venueAddress: e.target.value } })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Tautan Google Maps</label>
                  <input
                    type="url"
                    value={data.akad.mapsUrl}
                    onChange={(e) => setData({ ...data, akad: { ...data.akad, mapsUrl: e.target.value } })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>
              </div>

              {/* Resepsi Nikah */}
              <div className="p-5 rounded-xl bg-stone-50 border border-stone-200 space-y-3.5">
                <h3 className="font-semibold text-sm text-[#3D332A] pb-2 border-b border-stone-200">
                  Agenda Resepsi Pernikahan
                </h3>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Nama Agenda</label>
                  <input
                    type="text"
                    value={data.reception.title}
                    onChange={(e) => setData({ ...data, reception: { ...data.reception, title: e.target.value } })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Hari & Tanggal</label>
                    <input
                      type="text"
                      value={data.reception.dateStr}
                      onChange={(e) => setData({ ...data, reception: { ...data.reception, dateStr: e.target.value } })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Waktu</label>
                    <input
                      type="text"
                      value={data.reception.timeStr}
                      onChange={(e) => setData({ ...data, reception: { ...data.reception, timeStr: e.target.value } })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Nama Ballroom / Gedung</label>
                  <input
                    type="text"
                    value={data.reception.venueName}
                    onChange={(e) => setData({ ...data, reception: { ...data.reception, venueName: e.target.value } })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Alamat Lengkap</label>
                  <textarea
                    rows={2}
                    value={data.reception.venueAddress}
                    onChange={(e) => setData({ ...data, reception: { ...data.reception, venueAddress: e.target.value } })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Tautan Google Maps</label>
                  <input
                    type="url"
                    value={data.reception.mapsUrl}
                    onChange={(e) => setData({ ...data, reception: { ...data.reception, mapsUrl: e.target.value } })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Live Streaming & Video Teaser */}
            <div className="pt-6 border-t border-stone-200 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Tautan Live Streaming (YouTube/Zoom/IG)</label>
                <input
                  type="url"
                  value={data.liveStreamingUrl}
                  onChange={(e) => setData({ ...data, liveStreamingUrl: e.target.value })}
                  placeholder="https://youtube.com/live/..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Sematan Video Teaser Prewedding (YouTube Embed URL)</label>
                <input
                  type="url"
                  value={data.youtubeTeaserUrl}
                  onChange={(e) => setData({ ...data, youtubeTeaserUrl: e.target.value })}
                  placeholder="https://www.youtube.com/embed/..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: GALERI & CERITA */}
        {activeTab === 'galeri_cerita' && (
          <div className="space-y-8 bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 shadow-xs">
            {/* Galeri Foto */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#3D332A]">Pengelola Galeri Foto Prewedding</h2>
                  <p className="text-xs text-stone-500">Kelola dan tambah koleksi foto prewedding yang tampil di halaman undangan</p>
                </div>
                <span className="text-xs text-stone-500 font-medium tabular-nums">
                  {data.galleryPhotos.length} Foto Aktif
                </span>
              </div>

              {/* Add Photo Form: Multi Upload Dropzone + Optional URL */}
              <div className="p-4 sm:p-5 rounded-xl bg-stone-50 border border-stone-200 mb-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-stone-800 uppercase tracking-wider">
                    + Upload Foto Galeri (Bisa Banyak Sekaligus)
                  </h3>
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] text-stone-600 whitespace-nowrap">Kategori Default:</label>
                    <input
                      type="text"
                      placeholder="e.g. Prewedding, Akad"
                      value={newPhotoCategory}
                      onChange={(e) => setNewPhotoCategory(e.target.value)}
                      className="w-36 px-2.5 py-1.5 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                </div>

                {/* Drag & Drop / Multi-file Upload Zone */}
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingGallery(true);
                  }}
                  onDragLeave={() => setIsDraggingGallery(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingGallery(false);
                    if (e.dataTransfer.files?.length) {
                      void handleMultipleGalleryUpload(e.dataTransfer.files);
                    }
                  }}
                  className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed transition-all cursor-pointer text-center ${
                    isDraggingGallery
                      ? 'border-[#A67C52] bg-[#F5EFEB]'
                      : 'border-stone-300 bg-white hover:border-[#A67C52]/70 hover:bg-[#FBF8F3]'
                  }`}
                >
                  {uploadingField === 'gallery-multi' ? (
                    <>
                      <Loader2 className="w-7 h-7 text-[#A67C52] animate-spin mb-2" />
                      <span className="text-xs font-semibold text-[#3D332A]">Mengompres & mengunggah foto...</span>
                    </>
                  ) : (
                    <>
                      <div className="w-11 h-11 rounded-full bg-[#F5EFEB] flex items-center justify-center text-[#A67C52] mb-2">
                        <Upload className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-semibold text-[#3D332A]">
                        Klik untuk pilih foto dari galeri HP / komputer
                      </span>
                      <span className="text-[11px] text-stone-500 mt-0.5">
                        Atau seret & lepas beberapa foto ke sini (JPG, PNG, WebP · maks 20 MB per foto)
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadingField === 'gallery-multi'}
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        void handleMultipleGalleryUpload(e.target.files);
                      }
                      e.target.value = '';
                    }}
                  />
                </label>

                {/* Optional URL input fallback */}
                <div className="pt-3 border-t border-stone-200">
                  <span className="block text-[11px] font-medium text-stone-500 mb-2">
                    Atau tambahkan lewat tautan URL gambar:
                  </span>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <input
                      type="text"
                      placeholder="https://... atau /assets/..."
                      value={newPhotoUrl}
                      onChange={(e) => setNewPhotoUrl(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Caption singkat (opsional)"
                      value={newPhotoCaption}
                      onChange={(e) => setNewPhotoCaption(e.target.value)}
                      className="sm:w-52 px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                    <button
                      onClick={handleAddPhoto}
                      className="px-4 py-2 bg-[#4A3B32] hover:bg-[#32261F] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Tambah URL
                    </button>
                  </div>
                </div>
              </div>

              {/* Photo List Grid with Replace, Edit Caption/Category, and Delete */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {data.galleryPhotos.map((photo) => (
                  <div key={photo.id} className="group rounded-xl overflow-hidden border border-stone-200 bg-white shadow-xs flex flex-col">
                    <div className="relative aspect-[4/3] bg-stone-100 overflow-hidden">
                      <ResolvedImg src={photo.url} alt={photo.caption} className="w-full h-full object-cover" />
                      <div className="absolute top-2 right-2 flex items-center gap-1.5">
                        <label
                          className="p-1.5 rounded-lg bg-white/95 text-[#3D332A] hover:bg-[#F5EFEB] transition-colors cursor-pointer shadow-sm border border-stone-200"
                          title="Ganti foto ini (upload dari perangkat)"
                        >
                          {uploadingField === `replace-${photo.id}` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#A67C52]" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              e.target.value = '';
                              void handleSingleImageUpload(
                                f,
                                `replace-${photo.id}`,
                                (ref) =>
                                  setData((prev) => ({
                                    ...prev,
                                    galleryPhotos: prev.galleryPhotos.map((p) =>
                                      p.id === photo.id ? { ...p, url: ref } : p
                                    ),
                                  })),
                                'Foto galeri'
                              );
                            }}
                          />
                        </label>
                        <button
                          onClick={() => handleDeletePhoto(photo.id)}
                          className="p-1.5 rounded-lg bg-rose-600/90 text-white hover:bg-rose-700 transition-colors cursor-pointer shadow-sm"
                          title="Hapus foto ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {isIdbMediaRef(photo.url) && (
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/65 text-white text-[10px] font-medium backdrop-blur-xs">
                          Terunggah
                        </span>
                      )}
                    </div>
                    <div className="p-2.5 space-y-1.5">
                      <input
                        type="text"
                        value={photo.category}
                        onChange={(e) =>
                          setData((prev) => ({
                            ...prev,
                            galleryPhotos: prev.galleryPhotos.map((p) =>
                              p.id === photo.id ? { ...p, category: e.target.value } : p
                            ),
                          }))
                        }
                        placeholder="Kategori"
                        className="w-full px-2 py-1 text-[11px] font-semibold text-[#785A46] rounded-md border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#A67C52]"
                      />
                      <input
                        type="text"
                        value={photo.caption}
                        onChange={(e) =>
                          setData((prev) => ({
                            ...prev,
                            galleryPhotos: prev.galleryPhotos.map((p) =>
                              p.id === photo.id ? { ...p, caption: e.target.value } : p
                            ),
                          }))
                        }
                        placeholder="Keterangan foto"
                        className="w-full px-2 py-1 text-[11px] text-stone-600 rounded-md border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#A67C52]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Perjalanan Cinta (Love Story) */}
            <div className="pt-8 border-t border-stone-200">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#3D332A]">Timeline Perjalanan Cinta (Our Love Story)</h2>
                  <p className="text-xs text-stone-500">Momen-momen bersejarah menuju hari bahagia</p>
                </div>
              </div>

              {/* Add Story Form */}
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 mb-6">
                <h3 className="text-xs font-semibold text-stone-800 uppercase tracking-wider mb-3">
                  + Tambah Momen Kisah Baru
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] text-stone-600 mb-1">Tahun (e.g. 2022)</label>
                    <input
                      type="text"
                      placeholder="2022"
                      value={newStoryYear}
                      onChange={(e) => setNewStoryYear(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] text-stone-600 mb-1">Judul Babak</label>
                    <input
                      type="text"
                      placeholder="e.g. Pertemuan Pertama di Jogja"
                      value={newStoryTitle}
                      onChange={(e) => setNewStoryTitle(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-start gap-3">
                  <textarea
                    rows={2}
                    placeholder="Ceritakan kisah manis pada momen ini..."
                    value={newStoryContent}
                    onChange={(e) => setNewStoryContent(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                  <button
                    onClick={handleAddStory}
                    className="px-4 py-2 bg-[#4A3B32] hover:bg-[#32261F] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer mt-1"
                  >
                    Tambah Cerita
                  </button>
                </div>
              </div>

              {/* Story List */}
              <div className="space-y-3">
                {data.loveStories.map((story) => (
                  <div key={story.id} className="p-4 rounded-xl border border-stone-200 bg-stone-50 flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#A67C52]">{story.year}</span>
                        <span className="text-stone-300">·</span>
                        <h4 className="font-semibold text-sm text-[#3D332A]">{story.title}</h4>
                      </div>
                      <p className="text-xs text-stone-600 mt-1 leading-relaxed">{story.story}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteStory(story.id)}
                      className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-white transition-colors cursor-pointer"
                      title="Hapus kisah ini"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: MUSIK LATAR */}
        {activeTab === 'musik' && (
          <div className="space-y-6 bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#3D332A]">Pengaturan Musik Latar Undangan</h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Upload lagu pilihan Anda (MP3, WAV, M4A, OGG) agar otomatis diputar saat tamu membuka undangan
                </p>
              </div>
              {data.backgroundMusicUrl && (
                <button
                  onClick={handleClearBackgroundMusic}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-medium transition-colors cursor-pointer self-start"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Gunakan Musik Bawaan</span>
                </button>
              )}
            </div>

            {/* Active Track Status */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#FBF8F3] border border-[#EADBC8] space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#4A3B32] text-[#C5A880] flex items-center justify-center shrink-0">
                  <Volume2 className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-[#A67C52] block">
                    Musik Aktif Saat Ini
                  </span>
                  {data.backgroundMusicUrl ? (
                    <>
                      <p className="text-sm font-semibold text-[#3D332A] truncate">
                        {musicMeta?.name || data.backgroundMusicName || data.backgroundMusicUrl}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {isIdbMediaRef(data.backgroundMusicUrl)
                          ? `File terunggah di perangkat${musicMeta ? ` · ${formatFileSize(musicMeta.size)}` : ''}`
                          : 'Tautan audio eksternal (URL)'}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-[#3D332A]">
                        Melodi Akustik Romantis (Bawaan)
                      </p>
                      <p className="text-[11px] text-stone-500">
                        Diputar otomatis apabila belum ada file musik kustom yang diunggah.
                      </p>
                    </>
                  )}
                </div>
              </div>

              {resolvedMusicPreviewUrl && (
                <div className="pt-2">
                  <audio
                    key={resolvedMusicPreviewUrl}
                    controls
                    src={resolvedMusicPreviewUrl}
                    className="w-full h-10"
                  />
                </div>
              )}
            </div>

            {/* Upload Dropzone */}
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingMusic(true);
              }}
              onDragLeave={() => setIsDraggingMusic(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingMusic(false);
                const f = e.dataTransfer.files?.[0];
                if (f) void handleBackgroundMusicUpload(f);
              }}
              className={`flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-center ${
                isDraggingMusic
                  ? 'border-[#A67C52] bg-[#F5EFEB]'
                  : 'border-stone-300 bg-stone-50 hover:border-[#A67C52]/70 hover:bg-[#FBF8F3]'
              }`}
            >
              {uploadingField === 'music' ? (
                <>
                  <Loader2 className="w-8 h-8 text-[#A67C52] animate-spin mb-2" />
                  <span className="text-sm font-semibold text-[#3D332A]">Menyimpan file musik...</span>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-[#F5EFEB] flex items-center justify-center text-[#A67C52] mb-3">
                    <Music className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-semibold text-[#3D332A]">
                    Klik untuk upload file musik dari HP / komputer
                  </span>
                  <span className="text-xs text-stone-500 mt-1">
                    Atau seret & lepas file ke sini · Format MP3, WAV, M4A, OGG, AAC (maks 30 MB)
                  </span>
                </>
              )}
              <input
                type="file"
                accept="audio/*,.mp3,.wav,.m4a,.ogg,.aac,.flac"
                disabled={uploadingField === 'music'}
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  void handleBackgroundMusicUpload(f);
                }}
              />
            </label>

            {/* Optional external audio URL */}
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
              <label className="block text-xs font-medium text-stone-700">
                Atau masukkan tautan URL file audio langsung (.mp3 / stream)
              </label>
              <input
                type="url"
                value={isIdbMediaRef(data.backgroundMusicUrl) ? '' : data.backgroundMusicUrl}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    backgroundMusicUrl: e.target.value,
                    backgroundMusicName: '',
                  }))
                }
                placeholder="https://contoh.com/lagu-pernikahan.mp3"
                className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
              />
              <span className="text-[11px] text-stone-500 block">
                Setelah mengunggah musik, jangan lupa klik tombol <strong>Simpan Perubahan</strong> di bagian atas.
              </span>
            </div>
          </div>
        )}

        {/* TAB 5: REKENING & KADO */}
        {activeTab === 'kado' && (
          <div className="space-y-8 bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#3D332A]">Rekening Hadiah & Kado Digital (Wedding Gift)</h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Nomor rekening dan dompet digital untuk para tamu yang ingin mengirimkan amplop digital
                  </p>
                </div>
                <button
                  onClick={handleAddBank}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#4A3B32] hover:bg-[#32261F] rounded-xl transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Rekening</span>
                </button>
              </div>
            </div>

            {/* Bank Accounts List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.bankAccounts.map((account, index) => (
                <div key={account.id} className="p-4 rounded-xl border border-stone-200 bg-stone-50 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                    <span className="text-xs font-semibold text-stone-700">Rekening #{index + 1}</span>
                    <button
                      onClick={() => handleDeleteBank(account.id)}
                      className="text-stone-400 hover:text-rose-600 p-1 rounded-md transition-colors cursor-pointer"
                      title="Hapus rekening"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] text-stone-600 mb-1">Nama Bank / E-Wallet</label>
                    <input
                      type="text"
                      value={account.bankName}
                      onChange={(e) => {
                        const updated = [...data.bankAccounts];
                        updated[index].bankName = e.target.value;
                        setData({ ...data, bankAccounts: updated });
                      }}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-stone-600 mb-1">Nomor Rekening / No. HP E-Wallet</label>
                    <input
                      type="text"
                      value={account.accountNumber}
                      onChange={(e) => {
                        const updated = [...data.bankAccounts];
                        updated[index].accountNumber = e.target.value;
                        setData({ ...data, bankAccounts: updated });
                      }}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-stone-300 bg-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-stone-600 mb-1">Atas Nama (Pemilik Rekening)</label>
                    <input
                      type="text"
                      value={account.accountHolder}
                      onChange={(e) => {
                        const updated = [...data.bankAccounts];
                        updated[index].accountHolder = e.target.value;
                        setData({ ...data, bankAccounts: updated });
                      }}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Pengiriman Kado Fisik */}
            <div className="pt-6 border-t border-stone-200 space-y-4">
              <h3 className="font-semibold text-sm text-[#3D332A]">Alamat Kirim Kado Fisik</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Nama Penerima Paket</label>
                  <input
                    type="text"
                    value={data.giftAddress.receiverName}
                    onChange={(e) =>
                      setData({
                        ...data,
                        giftAddress: { ...data.giftAddress, receiverName: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Nomor Telepon / WA Penerima</label>
                  <input
                    type="text"
                    value={data.giftAddress.phone}
                    onChange={(e) =>
                      setData({
                        ...data,
                        giftAddress: { ...data.giftAddress, phone: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Alamat Lengkap Pengiriman</label>
                <textarea
                  rows={2}
                  value={data.giftAddress.fullAddress}
                  onChange={(e) =>
                    setData({
                      ...data,
                      giftAddress: { ...data.giftAddress, fullAddress: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Catatan Tambahan untuk Tamu</label>
                <input
                  type="text"
                  value={data.giftAddress.note}
                  onChange={(e) =>
                    setData({
                      ...data,
                      giftAddress: { ...data.giftAddress, note: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: REKAP RSVP & BUKU TAMU */}
        {activeTab === 'rsvp' && (
          <div className="space-y-6 bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 shadow-xs">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#3D332A]">Rekapitulasi Kehadiran & Doa Tamu (RSVP)</h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Daftar seluruh tamu yang telah mengisi formulir konfirmasi kehadiran dan ucapan
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowAddRsvpModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Input Tamu Manual</span>
                </button>
                <button
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Ekspor CSV</span>
                </button>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-xl">
                <button
                  onClick={() => setRsvpFilter('all')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    rsvpFilter === 'all' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Semua ({rsvps.length})
                </button>
                <button
                  onClick={() => setRsvpFilter('hadir')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    rsvpFilter === 'hadir' ? 'bg-emerald-600 text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Hadir ({hadirList.length})
                </button>
                <button
                  onClick={() => setRsvpFilter('tidak_hadir')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    rsvpFilter === 'tidak_hadir' ? 'bg-rose-600 text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Tidak Hadir ({tidakHadirList.length})
                </button>
                <button
                  onClick={() => setRsvpFilter('ragu')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    rsvpFilter === 'ragu' ? 'bg-amber-600 text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Ragu ({raguList.length})
                </button>
              </div>

              <div className="relative max-w-xs w-full">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari nama atau pesan..."
                  value={rsvpSearch}
                  onChange={(e) => setRsvpSearch(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-1.5 text-xs rounded-xl border border-stone-300 bg-white"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto border border-stone-200 rounded-xl">
              <table className="w-full text-left text-xs text-stone-700">
                <thead className="bg-stone-50 border-b border-stone-200 uppercase font-semibold text-[11px] text-stone-500 tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Nama Tamu</th>
                    <th className="px-4 py-3">WhatsApp</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Porsi</th>
                    <th className="px-4 py-3">Doa / Pesan</th>
                    <th className="px-4 py-3">Waktu</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredRsvps.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-stone-400 text-xs">
                        Tidak ada data RSVP yang sesuai pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredRsvps.map((rsvp) => (
                      <tr key={rsvp.id} className="hover:bg-stone-50/70 transition-colors">
                        <td className="px-4 py-3 font-semibold text-[#3D332A] whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            {rsvp.isPinned && <Pin className="w-3 h-3 text-[#A67C52] fill-[#A67C52]" />}
                            <span>{rsvp.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-stone-600 font-mono text-[11px] whitespace-nowrap">
                          {rsvp.whatsapp || '-'}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-medium ${
                              rsvp.attendance === 'hadir'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : rsvp.attendance === 'tidak_hadir'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {rsvp.attendance === 'hadir'
                              ? 'Hadir'
                              : rsvp.attendance === 'tidak_hadir'
                              ? 'Tidak Hadir'
                              : 'Ragu'}
                          </span>
                        </td>
                        <td className="px-4 py-3 tabular-nums font-semibold text-[#3D332A]">
                          {rsvp.guestCount}
                        </td>
                        <td className="px-4 py-3 max-w-xs truncate text-stone-600" title={rsvp.message}>
                          {rsvp.message}
                        </td>
                        <td className="px-4 py-3 text-[11px] text-stone-400 tabular-nums whitespace-nowrap">
                          {rsvp.submittedAt}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => onTogglePinRSVP(rsvp.id)}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                rsvp.isPinned ? 'text-[#A67C52] bg-amber-50' : 'text-stone-400 hover:text-stone-700'
                              }`}
                              title={rsvp.isPinned ? 'Lepas Sematan' : 'Sematkan Ucapan'}
                            >
                              <Pin className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Hapus data RSVP dari ${rsvp.name}?`)) {
                                  onDeleteRSVP(rsvp.id);
                                }
                              }}
                              className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Hapus baris ini"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Modal Manual RSVP */}
            {showAddRsvpModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
                  <h3 className="font-bold text-base text-[#3D332A]">Input RSVP Manual</h3>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Nama Tamu</label>
                    <input
                      type="text"
                      value={manualName}
                      onChange={(e) => setManualName(e.target.value)}
                      placeholder="Nama lengkap"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">No. WhatsApp</label>
                    <input
                      type="text"
                      value={manualWa}
                      onChange={(e) => setManualWa(e.target.value)}
                      placeholder="081234..."
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Status Kehadiran</label>
                      <select
                        value={manualAtt}
                        onChange={(e) => setManualAtt(e.target.value as 'hadir' | 'tidak_hadir' | 'ragu')}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                      >
                        <option value="hadir">Hadir</option>
                        <option value="tidak_hadir">Tidak Hadir</option>
                        <option value="ragu">Ragu</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">Jumlah Orang</label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={manualCount}
                        onChange={(e) => setManualCount(Number(e.target.value))}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Doa / Catatan</label>
                    <textarea
                      rows={2}
                      value={manualMsg}
                      onChange={(e) => setManualMsg(e.target.value)}
                      placeholder="Doa atau catatan tamu..."
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      onClick={() => setShowAddRsvpModal(false)}
                      className="px-4 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 rounded-lg cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      onClick={() => {
                        if (!manualName.trim()) {
                          showToast('Nama tamu wajib diisi', 'error');
                          return;
                        }
                        onAddManualRSVP({
                          name: manualName.trim(),
                          whatsapp: manualWa.trim(),
                          attendance: manualAtt,
                          guestCount: manualAtt === 'hadir' ? manualCount : 0,
                          message: manualMsg.trim() || 'Semoga bahagia selalu!',
                        });
                        setShowAddRsvpModal(false);
                        setManualName('');
                        setManualWa('');
                        setManualMsg('');
                        showToast('Data RSVP berhasil ditambahkan!', 'success');
                      }}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#4A3B32] hover:bg-[#32261F] rounded-lg cursor-pointer"
                    >
                      Simpan Tamu
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 7: GENERATOR LINK TAMU WHATSAPP */}
        {activeTab === 'generator' && (
          <div className="space-y-6 bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 shadow-xs">
            <div>
              <h2 className="text-lg font-bold text-[#3D332A]">Pembuat Tautan Undangan Personal (WhatsApp)</h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Ketikkan nama tamu atau keluarga untuk membuat tautan khusus yang menampilkan nama mereka di cover undangan
              </p>
            </div>

            <div className="max-w-2xl space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                  Nama Tamu / Keluarga Yang Diundang
                </label>
                <input
                  type="text"
                  value={guestNameInput}
                  onChange={(e) => setGuestNameInput(e.target.value)}
                  placeholder="Contoh: Bapak Ir. Bambang Hermanto & Keluarga"
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-stone-300 bg-[#FBF8F3] focus:ring-2 focus:ring-[#A67C52] focus:outline-none"
                />
                <span className="text-[11px] text-stone-500 mt-1 block">
                  Nama ini akan otomatis tercantum pada amplop cover undangan & kartu selamat datang.
                </span>
              </div>

              {/* Generated Link Box */}
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                <span className="text-xs font-semibold text-stone-700 uppercase tracking-wider">
                  Tautan Khusus Tamu:
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={generatedGuestUrl}
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white font-mono text-stone-800"
                  />
                  <button
                    onClick={handleCopyGuestUrl}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#4A3B32] hover:bg-[#32261F] rounded-lg transition-colors cursor-pointer shrink-0"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Tersalin' : 'Salin Link'}</span>
                  </button>
                </div>
              </div>

              {/* Ready-to-Send WhatsApp Message Box */}
              <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-900 uppercase tracking-wider">
                    Template Pesan WhatsApp Siap Kirim
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyWaMessage}
                      className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 hover:text-emerald-950 underline cursor-pointer"
                    >
                      {copiedWaMsg ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedWaMsg ? 'Tersalin!' : 'Salin Teks'}</span>
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(generatedWaText)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Kirim ke WA</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-lg border border-emerald-100 text-xs text-stone-700 whitespace-pre-wrap font-sans leading-relaxed">
                  {generatedWaText}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: SIMULATOR HP (LIVE MOBILE PREVIEW) */}
        {activeTab === 'preview' && (
          <div className="flex flex-col items-center justify-center p-4">
            <div className="flex items-center gap-2 mb-4 text-xs text-stone-500 font-medium">
              <Smartphone className="w-4 h-4 text-[#A67C52]" />
              <span>Pratinjau Tampilan Undangan di Smartphone Tamu</span>
            </div>

            {/* Mobile Device Frame */}
            <div className="w-full max-w-[400px] h-[780px] bg-[#1E1916] rounded-[44px] p-3 shadow-2xl border-4 border-stone-800 relative flex flex-col overflow-hidden">
              {/* Dynamic Island / Notch */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-30" />

              {/* Screen Iframe / Embed of Live Invitation */}
              <div className="w-full h-full rounded-[34px] overflow-hidden bg-[#FBF8F3] relative">
                <iframe
                  src={window.location.origin + window.location.pathname}
                  title="Mobile Invitation Simulator"
                  className="w-full h-full border-none"
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
