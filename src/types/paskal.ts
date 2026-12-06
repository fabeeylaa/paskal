export type DestinationCategory = 'Sejarah' | 'Kuliner' | 'Belanja' | 'Budaya';

export type StampShape = 'circle' | 'oval' | 'octagon' | 'rect';
export type StampInkColor = 'red' | 'navy';

export interface DestinationStampConfig {
  code: string;
  shape: StampShape;
  color: StampInkColor;
  motto: string;
  emblem: string;
  baseAngle: number;
}

export interface PhotoCredit {
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
}

export interface Destination {
  id: string;
  name: string;
  category: DestinationCategory;
  area: string;
  yearEstablished: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  imageUrl?: string;
  /** Kredit foto asli (Wikimedia Commons) yang wajib ditampilkan sesuai lisensinya */
  photoCredit?: PhotoCredit;
  shortSubtitle: string;
  story: string;
  locationDescription: string;
  pageNumber?: number;
  marginNote?: string;
  stampConfig: DestinationStampConfig;
}

export interface CollectedStamp {
  destinationId: string;
  collectedAt: string; // ISO timestamp
  rotationDeg: number;
  offsetX: number;
  offsetY: number;
  inkOpacity: number;
  verifiedViaDemo: boolean;
}

export interface JournalEntry {
  id: string;
  destinationId: string;
  visitedAt: string; // ISO timestamp
  verifiedViaDemo: boolean;
  /** Judul singkat catatan (opsional) */
  title?: string;
  /** Isi catatan perjalanan yang ditulis pengguna */
  note?: string;
  /** Penilaian 1–5 (opsional) */
  rating?: number;
  /** true bila dibuat lewat tombol "Tulis Catatan", bukan otomatis saat mengecap */
  manual?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/** Data yang diisi lewat formulir catatan (tambah / edit) */
export interface JournalEntryInput {
  destinationId: string;
  visitedAt: string;
  title: string;
  note: string;
  rating: number | null;
}

export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'heritage';
export type BadgeModelType = 'medal' | 'trophy' | 'plaque';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  milestoneLabel: string;
  tier: BadgeTier;
  modelType: BadgeModelType;
  destinationIds?: string[];
  requiredCount?: number;
  requiredCategory?: DestinationCategory;
}

export interface UserProfile {
  name: string;
  originCity: string;
  passportNumber: string;
  issuedAt: string;
}

export interface AppSettings {
  demoMode: boolean;
  reduceMotion: boolean;
}

export interface PasKalState {
  profile: UserProfile;
  stamps: CollectedStamp[];
  journal: JournalEntry[];
  unlockedAchievementIds: string[];
  settings: AppSettings;
}

export type AppRoute = 'passport' | 'explore' | 'detail' | 'collections' | 'journal' | 'profile';
