import {
  Achievement,
  CollectedStamp,
  Destination,
  JournalEntry,
  PasKalState,
} from '../types/paskal';
import { JAKARTA_DESTINATIONS } from '../data/destinations';
import { PASKAL_ACHIEVEMENTS } from '../data/achievements';

export const PASKAL_STORAGE_KEY = 'paskal_paspor_lokal_v1';

export function createInitialPasKalState(prefersReducedMotion = false): PasKalState {
  return {
    profile: {
      name: 'Nesia Paramita',
      originCity: 'Jakarta Selatan',
      passportNumber: 'ID-JKT-0482',
      issuedAt: new Date().toISOString(),
    },
    stamps: [],
    journal: [],
    unlockedAchievementIds: [],
    settings: {
      demoMode: false,
      reduceMotion: prefersReducedMotion,
    },
  };
}

export function hasCollectedStamp(stamps: CollectedStamp[], destinationId: string): boolean {
  return stamps.some((s) => s.destinationId === destinationId);
}

export function getCollectedStamp(
  stamps: CollectedStamp[],
  destinationId: string
): CollectedStamp | undefined {
  return stamps.find((s) => s.destinationId === destinationId);
}

export function evaluateAchievements(
  stamps: CollectedStamp[],
  destinations: Destination[] = JAKARTA_DESTINATIONS,
  achievements: Achievement[] = PASKAL_ACHIEVEMENTS
): string[] {
  const visitedIds = new Set(stamps.map((s) => s.destinationId));
  const destMap = new Map(destinations.map((d) => [d.id, d]));

  return achievements
    .filter((achievement) => {
      if (achievement.destinationIds && achievement.destinationIds.length > 0) {
        return achievement.destinationIds.every((id) => visitedIds.has(id));
      }
      if (achievement.requiredCategory && achievement.requiredCount) {
        const countInCategory = stamps.filter(
          (s) => destMap.get(s.destinationId)?.category === achievement.requiredCategory
        ).length;
        return countInCategory >= achievement.requiredCount;
      }
      if (achievement.requiredCount) {
        return stamps.length >= achievement.requiredCount;
      }
      return false;
    })
    .map((a) => a.id);
}

export interface StampCollectionResult {
  nextState: PasKalState;
  added: boolean;
  newStamp?: CollectedStamp;
  newlyUnlockedAchievementIds: string[];
}

/**
 * Pure state transition for collecting a destination stamp.
 * Prevents duplicate stamps, generates realistic hand-stamped variation,
 * records a travel journal entry, and evaluates unlocked achievements.
 */
export function collectStampForDestination(
  state: PasKalState,
  destinationId: string,
  timestampIso: string = new Date().toISOString(),
  randomUnit: number = Math.random(),
  destinations: Destination[] = JAKARTA_DESTINATIONS,
  achievements: Achievement[] = PASKAL_ACHIEVEMENTS
): StampCollectionResult {
  if (hasCollectedStamp(state.stamps, destinationId)) {
    return {
      nextState: state,
      added: false,
      newlyUnlockedAchievementIds: [],
    };
  }

  const dest = destinations.find((d) => d.id === destinationId);
  if (!dest) {
    return {
      nextState: state,
      added: false,
      newlyUnlockedAchievementIds: [],
    };
  }

  // Subtle natural jitter around destination's baseAngle (-5..+5 deg)
  const jitter = (randomUnit - 0.5) * 10;
  const rotationDeg = Number((dest.stampConfig.baseAngle + jitter).toFixed(2));
  const offsetX = Number(((randomUnit - 0.5) * 8).toFixed(2));
  const offsetY = Number((((1 - randomUnit) - 0.5) * 6).toFixed(2));
  const inkOpacity = Number((0.84 + randomUnit * 0.12).toFixed(2));

  const newStamp: CollectedStamp = {
    destinationId,
    collectedAt: timestampIso,
    rotationDeg,
    offsetX,
    offsetY,
    inkOpacity,
    verifiedViaDemo: state.settings.demoMode,
  };

  const nextStamps = [...state.stamps, newStamp];
  const newEntry: JournalEntry = {
    id: `jrn-${destinationId}-${Date.parse(timestampIso) || Date.now()}`,
    destinationId,
    visitedAt: timestampIso,
    verifiedViaDemo: state.settings.demoMode,
  };

  const nextUnlocked = evaluateAchievements(nextStamps, destinations, achievements);
  const prevUnlockedSet = new Set(state.unlockedAchievementIds);
  const newlyUnlockedAchievementIds = nextUnlocked.filter((id) => !prevUnlockedSet.has(id));

  const nextState: PasKalState = {
    ...state,
    stamps: nextStamps,
    journal: [newEntry, ...state.journal],
    unlockedAchievementIds: nextUnlocked,
  };

  return {
    nextState,
    added: true,
    newStamp,
    newlyUnlockedAchievementIds,
  };
}

export function formatIndonesianDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatIndonesianDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatShortStampDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '05 DES 26';
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
  const day = String(date.getDate()).padStart(2, '0');
  const mon = months[date.getMonth()] ?? 'DES';
  const yr = String(date.getFullYear()).slice(-2);
  return `${day} ${mon} ${yr}`;
}

export const PASSPORT_TOTAL_SPREADS = 3; // Spread 0 (ID + JKT 1-2), Spread 1 (3-6), Spread 2 (7-10)
