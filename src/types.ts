export interface PersonInfo {
  callName: string;
  fullName: string;
  title: string;
  childNumber: string; // e.g. "Putra pertama dari"
  fatherName: string;
  motherName: string;
  instagram: string;
  photoUrl: string;
}

export interface EventDetail {
  title: string;
  dateStr: string;
  timeStr: string;
  venueName: string;
  venueAddress: string;
  mapsUrl: string;
  calendarTitle: string;
}

export interface LoveStoryItem {
  id: string;
  year: string;
  title: string;
  story: string;
}

export interface GalleryPhoto {
  id: string;
  url: string;
  caption: string;
  category: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  logoType?: 'bca' | 'mandiri' | 'bri' | 'bni' | 'qris' | 'other';
}

export interface RSVPGuest {
  id: string;
  name: string;
  whatsapp: string;
  attendance: 'hadir' | 'tidak_hadir' | 'ragu';
  guestCount: number;
  message: string;
  submittedAt: string;
  isPinned?: boolean;
}

export interface WeddingData {
  invitationTitle: string;
  weddingDateIso: string; // ISO string for countdown, e.g. '2026-12-12T09:00:00'
  coverPhotoUrl: string;
  backgroundImageUrl?: string;
  sacredVerseArabic: string;
  sacredVerseTranslation: string;
  sacredVerseSource: string;
  groom: PersonInfo;
  bride: PersonInfo;
  akad: EventDetail;
  reception: EventDetail;
  liveStreamingUrl: string;
  youtubeTeaserUrl: string;
  loveStories: LoveStoryItem[];
  galleryPhotos: GalleryPhoto[];
  bankAccounts: BankAccount[];
  giftAddress: {
    receiverName: string;
    phone: string;
    fullAddress: string;
    note: string;
  };
  closingMessage: string;
  backgroundMusicUrl: string;
  backgroundMusicName?: string;
}
