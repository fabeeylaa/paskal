import { getSql } from '../_lib/db.js';
import { HttpError, handle, json, readJson } from '../_lib/http.js';
import { createSessionToken, hashPassword, sessionCookie } from '../_lib/auth.js';
import { parseCity, parseEmail, parseName, parsePassword } from '../_lib/validasi.js';
import { toUser } from '../_lib/mapper.js';

function generatePassportNumber(): string {
  return `ID-JKT-${String(Math.floor(1000 + Math.random() * 9000))}`;
}

/** POST /api/auth/daftar  { nama, email, password, kotaAsal? } */
export const POST = handle(async (req) => {
  const body = await readJson(req);
  const nama = parseName(body.nama);
  const email = parseEmail(body.email);
  const password = parsePassword(body.password, true);
  const kotaAsal = parseCity(body.kotaAsal, 'Jakarta');

  const sql = getSql();
  const passwordHash = await hashPassword(password);
  const rows = await sql`
    INSERT INTO pengguna (email, password_hash, nama, kota_asal, nomor_paspor)
    VALUES (${email}, ${passwordHash}, ${nama}, ${kotaAsal}, ${generatePassportNumber()})
    ON CONFLICT (email) DO NOTHING
    RETURNING id, email, nama, kota_asal, nomor_paspor, dibuat_pada
  `;
  if (rows.length === 0) {
    throw new HttpError(409, 'Email ini sudah terdaftar. Silakan masuk.');
  }
  const user = toUser(rows[0]);
  const token = await createSessionToken(user.id);
  return json({ pengguna: user }, 201, { 'Set-Cookie': sessionCookie(req, token) });
});
