import { getSql } from '../_lib/db.js';
import { HttpError, handle, json, readJson } from '../_lib/http.js';
import { requireUserId } from '../_lib/auth.js';
import { parseDestinationId } from '../_lib/validasi.js';

/** GET /api/favorit  Daftar id tempat favorit. */
export const GET = handle(async (req) => {
  const userId = await requireUserId(req);
  const sql = getSql();
  const rows = await sql`
    SELECT destinasi_id FROM favorit WHERE pengguna_id = ${userId} ORDER BY dibuat_pada ASC
  `;
  return json({ favorit: rows.map((r) => String(r.destinasi_id)) });
});

/** POST /api/favorit  { destinationId }  Tandai favorit. */
export const POST = handle(async (req) => {
  const userId = await requireUserId(req);
  const body = await readJson(req);
  const destinationId = parseDestinationId(body.destinationId);
  const sql = getSql();
  await sql`
    INSERT INTO favorit (pengguna_id, destinasi_id) VALUES (${userId}, ${destinationId})
    ON CONFLICT DO NOTHING
  `;
  return json({ ok: true }, 201);
});

/**
 * DELETE /api/favorit?destinationId=monas  Hapus satu favorit.
 * DELETE /api/favorit?semua=1             Hapus semua favorit.
 */
export const DELETE = handle(async (req) => {
  const userId = await requireUserId(req);
  const params = new URL(req.url).searchParams;
  const sql = getSql();
  if (params.get('semua') === '1') {
    await sql`DELETE FROM favorit WHERE pengguna_id = ${userId}`;
    return json({ ok: true });
  }
  const raw = params.get('destinationId');
  if (!raw) throw new HttpError(400, 'Tempat tidak dikenal.');
  const destinationId = parseDestinationId(raw);
  await sql`DELETE FROM favorit WHERE pengguna_id = ${userId} AND destinasi_id = ${destinationId}`;
  return json({ ok: true });
});
