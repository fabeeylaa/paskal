import type { CollectedStamp, JournalEntry, JournalEntryInput } from '../types/paskal';

/**
 * Semua komunikasi browser ke backend (folder api/) lewat file ini.
 * Cookie sesi bersifat httpOnly, jadi tidak disimpan atau dibaca di sini:
 * browser mengirimnya otomatis.
 */

export interface Pengguna {
  id: string;
  email: string;
  nama: string;
  kotaAsal: string;
  nomorPaspor: string;
  dibuatPada: string;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Tidak bisa terhubung ke server. Cek koneksi internetmu lalu coba lagi.');
  }

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok || data === null) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : res.ok
        ? 'Server tidak mengirim jawaban yang benar. Pastikan backend (folder api/) ikut berjalan.'
        : `Terjadi kesalahan di server (kode ${res.status}).`;
    throw new ApiError(res.status, message);
  }
  return data as T;
}

export interface StampPayload {
  destinationId: string;
  rotationDeg: number;
  offsetX: number;
  offsetY: number;
  inkOpacity: number;
  verifiedViaDemo: boolean;
}

export const api = {
  auth: {
    saya: () => request<{ pengguna: Pengguna | null }>('GET', '/api/auth/saya'),
    daftar: (input: { nama: string; email: string; password: string; kotaAsal: string }) =>
      request<{ pengguna: Pengguna }>('POST', '/api/auth/daftar', input),
    masuk: (input: { email: string; password: string }) =>
      request<{ pengguna: Pengguna }>('POST', '/api/auth/masuk', input),
    keluar: () => request<{ ok: true }>('POST', '/api/auth/keluar'),
    ubahProfil: (input: { nama: string; kotaAsal: string }) =>
      request<{ pengguna: Pengguna }>('PATCH', '/api/auth/saya', input),
  },
  catatan: {
    daftar: () => request<{ catatan: JournalEntry[] }>('GET', '/api/catatan'),
    tambah: (input: JournalEntryInput) => request<{ catatan: JournalEntry }>('POST', '/api/catatan', input),
    ubah: (id: string, input: JournalEntryInput) =>
      request<{ catatan: JournalEntry }>('PUT', `/api/catatan/${encodeURIComponent(id)}`, input),
    hapus: (id: string) => request<{ ok: true }>('DELETE', `/api/catatan/${encodeURIComponent(id)}`),
    hapusSemua: () => request<{ ok: true }>('DELETE', '/api/catatan'),
  },
  cap: {
    daftar: () => request<{ cap: CollectedStamp[] }>('GET', '/api/cap'),
    tambah: (input: StampPayload) =>
      request<{ cap: CollectedStamp; catatan: JournalEntry }>('POST', '/api/cap', input),
    hapusSemua: () => request<{ ok: true }>('DELETE', '/api/cap'),
  },
  favorit: {
    daftar: () => request<{ favorit: string[] }>('GET', '/api/favorit'),
    tambah: (destinationId: string) => request<{ ok: true }>('POST', '/api/favorit', { destinationId }),
    hapus: (destinationId: string) =>
      request<{ ok: true }>('DELETE', `/api/favorit?destinationId=${encodeURIComponent(destinationId)}`),
    hapusSemua: () => request<{ ok: true }>('DELETE', '/api/favorit?semua=1'),
  },
};

/** Ambil pesan yang bisa ditampilkan dari error apa pun. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  return 'Terjadi kesalahan. Coba lagi.';
}
