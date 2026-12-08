import { JournalEntry, JournalEntryInput, PasKalState } from '../types/paskal';

/**
 * Operasi CRUD Catatan Perjalanan.
 * Semua fungsi murni: menerima state lama, mengembalikan state baru.
 * Validasinya dipakai formulir Catatan. Data disimpan ke database lewat
 * src/lib/api.ts (backend: api/catatan); fungsi murni di bawah tetap dipakai tes.
 */

export const JOURNAL_TITLE_MAX = 60;
export const JOURNAL_NOTE_MAX = 600;

export interface JournalValidationErrors {
  destinationId?: string;
  visitedAt?: string;
  title?: string;
  note?: string;
  rating?: string;
}

export function validateJournalInput(input: JournalEntryInput): JournalValidationErrors {
  const errors: JournalValidationErrors = {};
  if (!input.destinationId) errors.destinationId = 'Pilih tempat yang kamu kunjungi.';
  if (!input.visitedAt || Number.isNaN(Date.parse(input.visitedAt))) {
    errors.visitedAt = 'Tanggal kunjungan belum benar.';
  }
  if (input.title.trim().length > JOURNAL_TITLE_MAX) {
    errors.title = `Judul maksimal ${JOURNAL_TITLE_MAX} karakter.`;
  }
  const note = input.note.trim();
  if (!note) errors.note = 'Tulis sedikit cerita perjalananmu.';
  else if (note.length > JOURNAL_NOTE_MAX) errors.note = `Catatan maksimal ${JOURNAL_NOTE_MAX} karakter.`;
  if (input.rating !== null && (input.rating < 1 || input.rating > 5)) {
    errors.rating = 'Nilai harus 1 sampai 5.';
  }
  return errors;
}

export function hasValidationErrors(errors: JournalValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

function sortByVisitedDesc(entries: JournalEntry[]): JournalEntry[] {
  return [...entries].sort((a, b) => Date.parse(b.visitedAt) - Date.parse(a.visitedAt));
}

export function createJournalEntry(
  state: PasKalState,
  input: JournalEntryInput,
  nowIso: string = new Date().toISOString()
): { nextState: PasKalState; entry: JournalEntry } {
  const entry: JournalEntry = {
    id: `jrn-manual-${Date.parse(nowIso) || Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    destinationId: input.destinationId,
    visitedAt: input.visitedAt,
    verifiedViaDemo: false,
    title: input.title.trim() || undefined,
    note: input.note.trim(),
    rating: input.rating ?? undefined,
    manual: true,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  return {
    nextState: { ...state, journal: sortByVisitedDesc([entry, ...state.journal]) },
    entry,
  };
}

export function updateJournalEntry(
  state: PasKalState,
  entryId: string,
  input: JournalEntryInput,
  nowIso: string = new Date().toISOString()
): PasKalState {
  const journal = state.journal.map((entry) => {
    if (entry.id !== entryId) return entry;
    return {
      ...entry,
      // Catatan otomatis dari cap tetap terikat ke tempat yang dicap
      destinationId: entry.manual ? input.destinationId : entry.destinationId,
      visitedAt: input.visitedAt,
      title: input.title.trim() || undefined,
      note: input.note.trim(),
      rating: input.rating ?? undefined,
      updatedAt: nowIso,
    };
  });
  return { ...state, journal: sortByVisitedDesc(journal) };
}

/** Menghapus catatan saja. Cap di paspor dan lencana tidak ikut terhapus. */
export function deleteJournalEntry(state: PasKalState, entryId: string): PasKalState {
  return { ...state, journal: state.journal.filter((entry) => entry.id !== entryId) };
}

/** Mengubah ISO timestamp menjadi nilai input type="date" (zona waktu lokal). */
export function isoToDateInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * Mengubah nilai input tanggal kembali ke ISO.
 * Jika tanggal tidak berubah, jam aslinya dipertahankan.
 */
export function dateInputToIso(value: string, previousIso?: string): string {
  if (!value) return '';
  if (previousIso && isoToDateInput(previousIso) === value) return previousIso;
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0).toISOString();
}
