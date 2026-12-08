import { getSql } from '../_lib/db.js';
import { HttpError, handle, json, readJson } from '../_lib/http.js';
import { requireUserId } from '../_lib/auth.js';
import { isUuid, parseJournal } from '../_lib/validasi.js';
import { toJournal } from '../_lib/mapper.js';

function idFromUrl(req: Request): string {
  const last = new URL(req.url).pathname.split('/').filter(Boolean).pop() ?? '';
  const id = decodeURIComponent(last);
  if (!isUuid(id)) throw new HttpError(404, 'Catatan tidak ditemukan.');
  return id;
}

/** PUT /api/catatan/:id  Ubah catatan. Catatan otomatis dari cap tetap terikat ke tempat yang dicap. */
export const PUT = handle(async (req) => {
  const userId = await requireUserId(req);
  const id = idFromUrl(req);
  const input = parseJournal(await readJson(req));
  const sql = getSql();
  const rows = await sql`
    UPDATE catatan SET
      destinasi_id    = CASE WHEN manual THEN ${input.destinationId} ELSE destinasi_id END,
      dikunjungi_pada = ${input.visitedAt},
      judul           = ${input.title},
      isi             = ${input.note},
      nilai           = ${input.rating},
      diubah_pada     = now()
    WHERE id = ${id} AND pengguna_id = ${userId}
    RETURNING *
  `;
  if (rows.length === 0) throw new HttpError(404, 'Catatan tidak ditemukan.');
  return json({ catatan: toJournal(rows[0]) });
});

/** DELETE /api/catatan/:id  Hapus satu catatan. Cap di paspor tidak ikut terhapus. */
export const DELETE = handle(async (req) => {
  const userId = await requireUserId(req);
  const id = idFromUrl(req);
  const sql = getSql();
  const rows = await sql`DELETE FROM catatan WHERE id = ${id} AND pengguna_id = ${userId} RETURNING id`;
  if (rows.length === 0) throw new HttpError(404, 'Catatan tidak ditemukan.');
  return json({ ok: true });
});
