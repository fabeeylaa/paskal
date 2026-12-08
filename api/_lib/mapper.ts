import type { CollectedStamp, JournalEntry } from '../../src/types/paskal';
import type { Row } from './db.js';

/** Mengubah baris database (nama kolom bahasa Indonesia) ke bentuk data yang dipakai aplikasi. */

function iso(value: unknown): string {
  const d = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(d.getTime()) ? String(value) : d.toISOString();
}

export interface PublicUser {
  id: string;
  email: string;
  nama: string;
  kotaAsal: string;
  nomorPaspor: string;
  dibuatPada: string;
}

export function toUser(row: Row): PublicUser {
  return {
    id: String(row.id),
    email: String(row.email),
    nama: String(row.nama),
    kotaAsal: String(row.kota_asal),
    nomorPaspor: String(row.nomor_paspor),
    dibuatPada: iso(row.dibuat_pada),
  };
}

export function toStamp(row: Row): CollectedStamp {
  return {
    destinationId: String(row.destinasi_id),
    collectedAt: iso(row.dikumpulkan_pada),
    rotationDeg: Number(row.rotasi),
    offsetX: Number(row.geser_x),
    offsetY: Number(row.geser_y),
    inkOpacity: Number(row.opasitas_tinta),
    verifiedViaDemo: Boolean(row.via_demo),
  };
}

export function toJournal(row: Row): JournalEntry {
  const entry: JournalEntry = {
    id: String(row.id),
    destinationId: String(row.destinasi_id),
    visitedAt: iso(row.dikunjungi_pada),
    verifiedViaDemo: Boolean(row.via_demo),
    manual: Boolean(row.manual),
    createdAt: iso(row.dibuat_pada),
    updatedAt: iso(row.diubah_pada),
  };
  if (row.judul) entry.title = String(row.judul);
  if (row.isi) entry.note = String(row.isi);
  if (row.nilai !== null && row.nilai !== undefined) entry.rating = Number(row.nilai);
  return entry;
}
