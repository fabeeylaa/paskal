import { HttpError } from './http.js';

/** Aturan ini sama dengan validasi formulir di src/utils/journalCrud.ts. */
export const JOURNAL_TITLE_MAX = 60;
export const JOURNAL_NOTE_MAX = 600;
export const NAME_MAX = 40;
export const CITY_MAX = 40;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72; // batas bcrypt

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DESTINATION_RE = /^[a-z0-9-]{1,64}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

function str(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

export function parseEmail(value: unknown): string {
  const email = str(value).trim().toLowerCase();
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    throw new HttpError(400, 'Alamat email belum benar.');
  }
  return email;
}

export function parsePassword(value: unknown, checkStrength: boolean): string {
  const password = str(value);
  if (!password) throw new HttpError(400, 'Kata sandi wajib diisi.');
  if (checkStrength) {
    if (password.length < PASSWORD_MIN) {
      throw new HttpError(400, `Kata sandi minimal ${PASSWORD_MIN} karakter.`);
    }
    if (new TextEncoder().encode(password).length > PASSWORD_MAX) {
      throw new HttpError(400, `Kata sandi maksimal ${PASSWORD_MAX} karakter.`);
    }
  }
  return password;
}

export function parseName(value: unknown): string {
  const name = str(value).trim();
  if (!name) throw new HttpError(400, 'Nama wajib diisi.');
  if (name.length > NAME_MAX) throw new HttpError(400, `Nama maksimal ${NAME_MAX} karakter.`);
  return name;
}

export function parseCity(value: unknown, fallback: string): string {
  const city = str(value).trim() || fallback;
  if (city.length > CITY_MAX) throw new HttpError(400, `Kota maksimal ${CITY_MAX} karakter.`);
  return city;
}

export function parseDestinationId(value: unknown): string {
  const id = str(value);
  if (!DESTINATION_RE.test(id)) throw new HttpError(400, 'Tempat tidak dikenal.');
  return id;
}

export interface JournalPayload {
  destinationId: string;
  visitedAt: string;
  title: string | null;
  note: string;
  rating: number | null;
}

export function parseJournal(body: Record<string, unknown>): JournalPayload {
  const destinationId = parseDestinationId(body.destinationId);
  const visitedRaw = str(body.visitedAt);
  const visited = Date.parse(visitedRaw);
  if (!visitedRaw || Number.isNaN(visited)) throw new HttpError(400, 'Tanggal kunjungan belum benar.');
  const title = str(body.title).trim();
  if (title.length > JOURNAL_TITLE_MAX) {
    throw new HttpError(400, `Judul maksimal ${JOURNAL_TITLE_MAX} karakter.`);
  }
  const note = str(body.note).trim();
  if (!note) throw new HttpError(400, 'Tulis sedikit cerita perjalananmu.');
  if (note.length > JOURNAL_NOTE_MAX) {
    throw new HttpError(400, `Catatan maksimal ${JOURNAL_NOTE_MAX} karakter.`);
  }
  let rating: number | null = null;
  if (body.rating !== null && body.rating !== undefined) {
    if (typeof body.rating !== 'number' || !Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) {
      throw new HttpError(400, 'Nilai harus 1 sampai 5.');
    }
    rating = body.rating;
  }
  return { destinationId, visitedAt: new Date(visited).toISOString(), title: title || null, note, rating };
}

/** Angka variasi tampilan cap (miring, geser, tebal tinta), dibatasi supaya tetap wajar. */
export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}
