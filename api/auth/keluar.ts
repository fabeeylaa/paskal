import { handle, json } from '../_lib/http.js';
import { clearSessionCookie } from '../_lib/auth.js';

/** POST /api/auth/keluar  Menghapus cookie sesi. */
export const POST = handle(async (req) => {
  return json({ ok: true }, 200, { 'Set-Cookie': clearSessionCookie(req) });
});
