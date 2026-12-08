import { getSql } from '../_lib/db.js';
import { HttpError, handle, json, readJson } from '../_lib/http.js';
import { clearSessionCookie, getSessionUserId, requireUserId } from '../_lib/auth.js';
import { parseCity, parseName } from '../_lib/validasi.js';
import { toUser } from '../_lib/mapper.js';

/** GET /api/auth/saya  Data pengguna yang sedang masuk, atau { pengguna: null }. */
export const GET = handle(async (req) => {
  const userId = await getSessionUserId(req);
  if (!userId) return json({ pengguna: null });
  const sql = getSql();
  const rows = await sql`
    SELECT id, email, nama, kota_asal, nomor_paspor, dibuat_pada FROM pengguna WHERE id = ${userId}
  `;
  if (rows.length === 0) {
    // Akun sudah dihapus: bersihkan cookie lama.
    return json({ pengguna: null }, 200, { 'Set-Cookie': clearSessionCookie(req) });
  }
  return json({ pengguna: toUser(rows[0]) });
});

/** PATCH /api/auth/saya  { nama, kotaAsal }  Mengubah data diri di halaman Profil. */
export const PATCH = handle(async (req) => {
  const userId = await requireUserId(req);
  const body = await readJson(req);
  const nama = parseName(body.nama);
  const kotaAsal = parseCity(body.kotaAsal, '');
  if (!kotaAsal) throw new HttpError(400, 'Kota wajib diisi.');
  const sql = getSql();
  const rows = await sql`
    UPDATE pengguna SET nama = ${nama}, kota_asal = ${kotaAsal}
    WHERE id = ${userId}
    RETURNING id, email, nama, kota_asal, nomor_paspor, dibuat_pada
  `;
  if (rows.length === 0) throw new HttpError(401, 'Akun tidak ditemukan. Silakan masuk lagi.');
  return json({ pengguna: toUser(rows[0]) });
});
