import { getSql } from '../_lib/db.js';
import { HttpError, handle, json, readJson } from '../_lib/http.js';
import { requireUserId } from '../_lib/auth.js';
import { clampNumber, parseDestinationId } from '../_lib/validasi.js';
import { toJournal, toStamp } from '../_lib/mapper.js';

/** GET /api/cap  Semua cap milik pengguna, urut dari yang pertama dikumpulkan. */
export const GET = handle(async (req) => {
  const userId = await requireUserId(req);
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM cap WHERE pengguna_id = ${userId} ORDER BY dikumpulkan_pada ASC
  `;
  return json({ cap: rows.map(toStamp) });
});

/**
 * POST /api/cap  { destinationId, rotationDeg, offsetX, offsetY, inkOpacity, verifiedViaDemo }
 * Menyimpan cap baru sekaligus catatan otomatisnya dalam satu query (atomik).
 * Waktu cap memakai jam server.
 */
export const POST = handle(async (req) => {
  const userId = await requireUserId(req);
  const body = await readJson(req);
  const destinationId = parseDestinationId(body.destinationId);
  const rotasi = clampNumber(body.rotationDeg, -45, 45, 0);
  const geserX = clampNumber(body.offsetX, -10, 10, 0);
  const geserY = clampNumber(body.offsetY, -10, 10, 0);
  const opasitas = clampNumber(body.inkOpacity, 0.5, 1, 0.9);
  const viaDemo = body.verifiedViaDemo === true;

  const sql = getSql();
  const rows = await sql`
    WITH c AS (
      INSERT INTO cap (pengguna_id, destinasi_id, rotasi, geser_x, geser_y, opasitas_tinta, via_demo)
      VALUES (${userId}, ${destinationId}, ${rotasi}, ${geserX}, ${geserY}, ${opasitas}, ${viaDemo})
      ON CONFLICT (pengguna_id, destinasi_id) DO NOTHING
      RETURNING *
    ), j AS (
      INSERT INTO catatan (pengguna_id, destinasi_id, dikunjungi_pada, via_demo, manual)
      SELECT pengguna_id, destinasi_id, dikumpulkan_pada, via_demo, FALSE FROM c
      RETURNING *
    )
    SELECT (SELECT row_to_json(c) FROM c) AS cap, (SELECT row_to_json(j) FROM j) AS catatan
  `;
  const result = rows[0];
  if (!result || !result.cap) throw new HttpError(409, 'Tempat ini sudah kamu cap sebelumnya.');
  const capRow = typeof result.cap === 'string' ? JSON.parse(result.cap) : result.cap;
  const catatanRow = typeof result.catatan === 'string' ? JSON.parse(result.catatan) : result.catatan;
  return json({ cap: toStamp(capRow), catatan: toJournal(catatanRow) }, 201);
});

/** DELETE /api/cap  Hapus SEMUA cap milik pengguna (dipakai "Hapus Semua Data"). */
export const DELETE = handle(async (req) => {
  const userId = await requireUserId(req);
  const sql = getSql();
  await sql`DELETE FROM cap WHERE pengguna_id = ${userId}`;
  return json({ ok: true });
});
