import { WeddingData, RSVPGuest } from '../types';
import heroWeddingCoupleImg from '../assets/images/hero_wedding_couple_1792984354361.jpg';
import groomPortraitImg from '../assets/images/groom_portrait_1792984355220.jpg';
import bridePortraitImg from '../assets/images/bride_portrait_1792984355581.jpg';
import preweddingBeachImg from '../assets/images/prewedding_beach_1792984356566.jpg';
import preweddingGardenImg from '../assets/images/prewedding_garden_1792984356091.jpg';

const LEGACY_ASSET_MAP: Record<string, string> = {
  '/src/assets/images/hero_wedding_couple_1792984354361.jpg': heroWeddingCoupleImg,
  '/src/assets/images/groom_portrait_1792984355220.jpg': groomPortraitImg,
  '/src/assets/images/bride_portrait_1792984355581.jpg': bridePortraitImg,
  '/src/assets/images/prewedding_beach_1792984356566.jpg': preweddingBeachImg,
  '/src/assets/images/prewedding_garden_1792984356091.jpg': preweddingGardenImg,
};

export function migrateLegacyAssetUrl(url?: string): string {
  if (!url) return '';
  return LEGACY_ASSET_MAP[url] || url;
}

export const DEFAULT_WEDDING_DATA: WeddingData = {
  invitationTitle: 'The Wedding Celebration',
  weddingDateIso: '2026-11-28T08:00:00',
  coverPhotoUrl: heroWeddingCoupleImg,
  backgroundImageUrl: '/assets/aistudio/28f9b6c8ffcbb6baecfe8bda7deae4e4_6e459051.jpg',
  sacredVerseArabic: 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً',
  sacredVerseTranslation: 'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.',
  sacredVerseSource: 'QS. Ar-Rum : 21',
  groom: {
    callName: 'Arya',
    fullName: 'Arya Pratama',
    title: 'S.T.',
    childNumber: 'Putra pertama dari',
    fatherName: 'Bpk. Ir. Bambang Hermanto',
    motherName: 'Ibu Hj. Siti Rahmawati',
    instagram: '@aryapratama.id',
    photoUrl: groomPortraitImg,
  },
  bride: {
    callName: 'Anin',
    fullName: 'Anindya Saraswati',
    title: 'S.Farm., Apt.',
    childNumber: 'Putri kedua dari',
    fatherName: 'Bpk. H. Hendra Wijaya',
    motherName: 'Ibu Dra. Retno Astuti',
    instagram: '@anindyasaras',
    photoUrl: bridePortraitImg,
  },
  akad: {
    title: 'Akad Nikah',
    dateStr: 'Sabtu, 28 November 2026',
    timeStr: '08:00 - 10:00 WIB',
    venueName: 'Masjid Raya Al-Ikhlas Heritage',
    venueAddress: 'Jl. Diponegoro No. 45, Menteng, Jakarta Pusat',
    mapsUrl: 'https://maps.google.com/?q=Jakarta',
    calendarTitle: 'Akad Nikah Arya & Anindya',
  },
  reception: {
    title: 'Resepsi Pernikahan',
    dateStr: 'Sabtu, 28 November 2026',
    timeStr: '11:00 - 14:00 WIB',
    venueName: 'Grand Ballroom Hotel Nirwana Heritage',
    venueAddress: 'Jl. M.H. Thamrin No. 12, Jakarta Pusat',
    mapsUrl: 'https://maps.google.com/?q=Grand+Ballroom+Jakarta',
    calendarTitle: 'Resepsi Pernikahan Arya & Anindya',
  },
  liveStreamingUrl: 'https://www.youtube.com/live',
  youtubeTeaserUrl: '',
  loveStories: [
    {
      id: '1',
      year: '2021',
      title: 'Awal Pertemuan di Kampus',
      story: 'Takdir mempertemukan kami saat kegiatan kepanitiaan bersama di kampus. Berawal dari percakapan santai di perpustakaan, kami menemukan kesamaan pandangan hidup dan tujuan masa depan.',
    },
    {
      id: '2',
      year: '2024',
      title: 'Ikatan Komitmen & Lamaran',
      story: 'Setelah tiga tahun saling mendukung dalam karier dan bertumbuh bersama, dengan restu kedua orang tua kami memantapkan langkah dalam ikatan pertunangan yang hangat dan sakral.',
    },
    {
      id: '3',
      year: '2026',
      title: 'Menuju Hari Bahagia',
      story: 'Kini, dengan penuh rasa syukur dan cinta yang mendalam, kami siap melangkah ke gerbang pernikahan untuk membangun bahtera rumah tangga yang sakinah, mawaddah, wa rahmah.',
    },
  ],
  galleryPhotos: [
    {
      id: 'p1',
      url: heroWeddingCoupleImg,
      caption: 'Pelukan hangat dalam keindahan taman bunga di bawah pendar mentari senja.',
      category: 'Akad & Kebaya',
    },
    {
      id: 'p2',
      url: preweddingBeachImg,
      caption: 'Menyusuri hamparan pasir pantai dengan tawa lepas yang abadi.',
      category: 'Casual Beach',
    },
    {
      id: 'p3',
      url: preweddingGardenImg,
      caption: 'Bergandengan tangan melangkah di antara dedaunan hijau nan asri.',
      category: 'Botanical Glasshouse',
    },
    {
      id: 'p4',
      url: groomPortraitImg,
      caption: 'Sang mempelai pria dengan setelan bespoke bernuansa gading hangat.',
      category: 'Portrait',
    },
    {
      id: 'p5',
      url: bridePortraitImg,
      caption: 'Sang mempelai wanita anggun dalam balutan gaun renda dan buket mawar.',
      category: 'Portrait',
    },
  ],
  bankAccounts: [
    {
      id: 'b1',
      bankName: 'BCA (Bank Central Asia)',
      accountNumber: '8270192831',
      accountHolder: 'Arya Pratama',
      logoType: 'bca',
    },
    {
      id: 'b2',
      bankName: 'Bank Mandiri',
      accountNumber: '1370019283910',
      accountHolder: 'Anindya Saraswati',
      logoType: 'mandiri',
    },
    {
      id: 'b3',
      bankName: 'QRIS / Dompet Digital',
      accountNumber: '081234567890 (GoPay/DANA)',
      accountHolder: 'Arya & Anindya Wedding Gift',
      logoType: 'qris',
    },
  ],
  giftAddress: {
    receiverName: 'Arya Pratama & Anindya Saraswati',
    phone: '0812-9876-5432',
    fullAddress: 'Jl. Cemara Asri No. 18, RT 04 / RW 07, Tebet Barat, Jakarta Selatan, 12810',
    note: 'Mohon cantumkan nama pengirim pada paket kado fisik agar kami dapat menyampaikan ucapan terima kasih.',
  },
  closingMessage: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kedua mempelai.',
  backgroundMusicUrl: '', // uses Web Audio harmonic synthesizer fallback + supports mp3/stream
};

export const INITIAL_GUESTS_RSVP: RSVPGuest[] = [
  {
    id: 'rsvp-1',
    name: 'Bpk. Dr. H. Faisal Rahman, M.Si',
    whatsapp: '081288992211',
    attendance: 'hadir',
    guestCount: 2,
    message: 'Barakallahu lakuma wa baraka alaikuma wa jama’a bainakuma fii khoir. Selamat berbahagia Mas Arya & Mba Anin, semoga menjadi keluarga yang sakinah mawaddah warahmah.',
    submittedAt: '2026-10-24 14:32',
    isPinned: true,
  },
  {
    id: 'rsvp-2',
    name: 'Dinda Kirana & Rekan Kantor',
    whatsapp: '081399001122',
    attendance: 'hadir',
    guestCount: 2,
    message: 'MasyaAllah tabarakallah! Cantik dan ganteng banget serasi sekali kalian berdua. InsyaAllah kami segenap tim kantor hadir tepat waktu ya Nin!',
    submittedAt: '2026-10-24 16:15',
    isPinned: true,
  },
  {
    id: 'rsvp-3',
    name: 'Rian Anggoro & Keluarga',
    whatsapp: '085712345678',
    attendance: 'hadir',
    guestCount: 3,
    message: 'Selamat bro Arya! Lancar sampai hari H ya, ikut senang dan bangga akhirnya berlabuh juga di pelaminan!',
    submittedAt: '2026-10-25 09:20',
  },
  {
    id: 'rsvp-4',
    name: 'Ibu Hj. Nurjanah (Surabaya)',
    whatsapp: '081122334455',
    attendance: 'tidak_hadir',
    guestCount: 0,
    message: 'Mohon maaf Nak Arya dan Nak Anin, Bibi belum bisa hadir langsung karena kendala perjalanan jauh, namun doa tulus dari kami senantiasa menyertai kelancaran rumah tangga kalian.',
    submittedAt: '2026-10-25 11:45',
  },
  {
    id: 'rsvp-5',
    name: 'Bagas Aditya, S.T.',
    whatsapp: '087812993344',
    attendance: 'ragu',
    guestCount: 1,
    message: 'Selamat menempuh babak kehidupan baru! Sedang mengatur jadwal dinas luar kota, diusahakan hadir bro!',
    submittedAt: '2026-10-25 13:10',
  },
];
