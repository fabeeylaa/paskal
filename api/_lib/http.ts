import { ConfigError } from './db.js';

/** Kesalahan yang pesannya aman ditampilkan ke pengguna. */
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function json(data: unknown, status = 200, headers: HeadersInit = {}): Response {
  const h = new Headers(headers);
  h.set('Content-Type', 'application/json; charset=utf-8');
  h.set('Cache-Control', 'no-store');
  return new Response(JSON.stringify(data), { status, headers: h });
}

const MAX_BODY_BYTES = 16 * 1024;

/**
 * Membaca body JSON. Permintaan wajib ber-Content-Type application/json:
 * formulir dari situs lain tidak bisa mengirim tipe ini tanpa izin CORS,
 * jadi ini sekaligus melindungi dari serangan CSRF.
 */
export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T> {
  const type = req.headers.get('content-type') ?? '';
  if (!type.toLowerCase().startsWith('application/json')) {
    throw new HttpError(415, 'Format permintaan harus JSON.');
  }
  const text = await req.text();
  if (text.length > MAX_BODY_BYTES) throw new HttpError(413, 'Data yang dikirim terlalu besar.');
  try {
    const data = JSON.parse(text);
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('bukan objek');
    return data as T;
  } catch {
    throw new HttpError(400, 'Data JSON tidak valid.');
  }
}

/** Membungkus handler supaya semua error menjadi respons JSON yang rapi. */
export function handle(fn: (req: Request) => Promise<Response>) {
  return async (req: Request): Promise<Response> => {
    try {
      return await fn(req);
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message }, err.status);
      if (err instanceof ConfigError) return json({ error: err.message }, 503);
      console.error('[api] error tak terduga:', err);
      return json({ error: 'Terjadi kesalahan di server. Coba lagi sebentar lagi.' }, 500);
    }
  };
}
