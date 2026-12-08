import { getSql } from '../_lib/db.js';
import { handle, json, readJson } from '../_lib/http.js';
import { requireUserId } from '../_lib/auth.js';
import { parseJournal } from '../_lib/validasi.js';
import { toJournal } from '../_lib/mapper.js';

/** GET /api/catatan  Semua catatan milik pengguna, kunjungan terbaru dulu. */
export const GET = handle(async (req) => {
  const userId = await requireUserId(req);
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM catatan WHERE pengguna_id = ${userId}
    ORDER BY dikunjungi_pada DESC, dibuat_pada DESC
  `;
  return json({ catatan: rows.map(toJournal) });
});

/** POST /api/catatan  { destinationId, visitedAt, title, note, rating }  Tambah catatan. */
export const POST = handle(async (req) => {
  const userId = await requireUserId(req);
  const input = parseJournal(await readJson(req));
  const sql = getSql();
  const rows = await sql`
    INSERT INTO catatan (pengguna_id, destinasi_id, dikunjungi_pada, judul, isi, nilai, manual)
    VALUES (${userId}, ${input.destinationId}, ${input.visitedAt}, ${input.title}, ${input.note}, ${input.rating}, TRUE)
    RETURNING *
  `;
  return json({ catatan: toJournal(rows[0]) }, 201);
});

/** DELETE /api/catatan  Hapus SEMUA catatan milik pengguna (dipakai "Hapus Semua Data"). */
export const DELETE = handle(async (req) => {
  const userId = await requireUserId(req);
  const sql = getSql();
  await sql`DELETE FROM catatan WHERE pengguna_id = ${userId}`;
  return json({ ok: true });
});
