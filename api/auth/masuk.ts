import { getSql } from '../_lib/db.js';
import { HttpError, handle, json, readJson } from '../_lib/http.js';
import { burnPasswordCheck, createSessionToken, sessionCookie, verifyPassword } from '../_lib/auth.js';
import { parseEmail, parsePassword } from '../_lib/validasi.js';
import { toUser } from '../_lib/mapper.js';

const WRONG = 'Email atau kata sandi salah.';

/** POST /api/auth/masuk  { email, password } */
export const POST = handle(async (req) => {
  const body = await readJson(req);
  const email = parseEmail(body.email);
  const password = parsePassword(body.password, false);

  const sql = getSql();
  const rows = await sql`
    SELECT id, email, password_hash, nama, kota_asal, nomor_paspor, dibuat_pada
    FROM pengguna WHERE email = ${email}
  `;
  if (rows.length === 0) {
    await burnPasswordCheck(password);
    throw new HttpError(401, WRONG);
  }
  const ok = await verifyPassword(password, String(rows[0].password_hash));
  if (!ok) throw new HttpError(401, WRONG);

  const user = toUser(rows[0]);
  const token = await createSessionToken(user.id);
  return json({ pengguna: user }, 200, { 'Set-Cookie': sessionCookie(req, token) });
});
