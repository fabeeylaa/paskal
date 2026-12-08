/**
 * Tes backend PasKal memakai PGlite (PostgreSQL asli yang berjalan di memori),
 * jadi tidak perlu koneksi ke Neon. Menjalankan db/schema.sql dan db/seed.sql
 * lalu memanggil semua endpoint seperti browser.
 */
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { setSqlForTests } from '../api/_lib/db.js';
import * as daftar from '../api/auth/daftar.js';
import * as masuk from '../api/auth/masuk.js';
import * as keluar from '../api/auth/keluar.js';
import * as saya from '../api/auth/saya.js';
import * as catatan from '../api/catatan/index.js';
import * as catatanId from '../api/catatan/[id].js';
import * as cap from '../api/cap/index.js';
import * as favorit from '../api/favorit/index.js';

process.env.JWT_SECRET = 'rahasia-tes-yang-panjangnya-lebih-dari-32-karakter';

const BASE = 'https://paskal.test';
type Handler = (req: Request) => Promise<Response>;

let db: PGlite;

before(async () => {
  db = new PGlite();
  await db.exec(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  await db.exec(readFileSync(new URL('../db/seed.sql', import.meta.url), 'utf8'));
  setSqlForTests(async (strings, ...values) => {
    const text = strings.reduce((acc, s, i) => acc + '$' + i + s);
    const res = await db.query<Record<string, unknown>>(text, values);
    return res.rows;
  });
});

/** Klien kecil yang menyimpan cookie seperti browser. */
function client() {
  let cookie = '';
  return {
    get cookie() {
      return cookie;
    },
    async call(handler: Handler, method: string, path: string, body?: unknown) {
      const headers: Record<string, string> = {};
      if (cookie) headers.cookie = cookie;
      if (body !== undefined) headers['content-type'] = 'application/json';
      const res = await handler(
        new Request(BASE + path, {
          method,
          headers,
          body: body === undefined ? undefined : JSON.stringify(body),
        })
      );
      const setCookie = res.headers.get('set-cookie');
      if (setCookie) {
        const pair = setCookie.split(';')[0];
        cookie = pair.endsWith('=') ? '' : pair;
      }
      return { status: res.status, data: (await res.json()) as any, setCookie };
    },
  };
}

test('daftar: membuat akun, password di-hash, cookie httpOnly + Secure', async () => {
  const c = client();
  const res = await c.call(daftar.POST, 'POST', '/api/auth/daftar', {
    nama: 'Budi Santoso',
    email: 'Budi@Contoh.ID ',
    password: 'rahasia123',
    kotaAsal: 'Depok',
  });
  assert.equal(res.status, 201);
  assert.equal(res.data.pengguna.email, 'budi@contoh.id');
  assert.match(res.data.pengguna.nomorPaspor, /^ID-JKT-\d{4}$/);
  assert.equal(res.data.pengguna.password_hash, undefined, 'hash tidak boleh dikirim ke browser');
  assert.match(res.setCookie!, /HttpOnly/);
  assert.match(res.setCookie!, /SameSite=Lax/);
  assert.match(res.setCookie!, /Secure/);

  const row = await db.query<{ password_hash: string }>(
    `SELECT password_hash FROM pengguna WHERE email = 'budi@contoh.id'`
  );
  assert.ok(row.rows[0].password_hash.startsWith('$2'), 'tersimpan sebagai hash bcrypt');
  assert.notEqual(row.rows[0].password_hash, 'rahasia123');

  const me = await c.call(saya.GET, 'GET', '/api/auth/saya');
  assert.equal(me.data.pengguna.nama, 'Budi Santoso');
});

test('daftar: menolak email ganda, password pendek, dan body bukan JSON', async () => {
  const c = client();
  const dup = await c.call(daftar.POST, 'POST', '/api/auth/daftar', {
    nama: 'Budi Lagi',
    email: 'budi@contoh.id',
    password: 'rahasia123',
  });
  assert.equal(dup.status, 409);

  const short = await c.call(daftar.POST, 'POST', '/api/auth/daftar', {
    nama: 'Ani',
    email: 'ani@contoh.id',
    password: '123',
  });
  assert.equal(short.status, 400);
  assert.match(short.data.error, /minimal 8/);

  const form = await daftar.POST(
    new Request(BASE + '/api/auth/daftar', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: 'nama=x&email=x@x.id&password=12345678',
    })
  );
  assert.equal(form.status, 415, 'formulir dari situs lain (CSRF) ditolak');
});

test('masuk/keluar: password salah ditolak, sesi bisa dihapus', async () => {
  const c = client();
  const wrong = await c.call(masuk.POST, 'POST', '/api/auth/masuk', {
    email: 'budi@contoh.id',
    password: 'salah-salah',
  });
  assert.equal(wrong.status, 401);
  const unknown = await c.call(masuk.POST, 'POST', '/api/auth/masuk', {
    email: 'tidakada@contoh.id',
    password: 'apapun123',
  });
  assert.equal(unknown.status, 401);
  assert.equal(unknown.data.error, wrong.data.error, 'pesan sama supaya email tidak bisa ditebak');

  const ok = await c.call(masuk.POST, 'POST', '/api/auth/masuk', {
    email: 'BUDI@contoh.id',
    password: 'rahasia123',
  });
  assert.equal(ok.status, 200);
  assert.ok(c.cookie);

  await c.call(keluar.POST, 'POST', '/api/auth/keluar');
  assert.equal(c.cookie, '');
  const me = await c.call(saya.GET, 'GET', '/api/auth/saya');
  assert.equal(me.data.pengguna, null);
});

test('akun demo dari seed.sql bisa masuk dan punya data', async () => {
  const c = client();
  const ok = await c.call(masuk.POST, 'POST', '/api/auth/masuk', {
    email: 'demo@paskal.id',
    password: 'paskal123',
  });
  assert.equal(ok.status, 200);
  const stamps = await c.call(cap.GET, 'GET', '/api/cap');
  assert.equal(stamps.data.cap.length, 3);
  const notes = await c.call(catatan.GET, 'GET', '/api/catatan');
  assert.equal(notes.data.catatan.length, 4);
  const favs = await c.call(favorit.GET, 'GET', '/api/favorit');
  assert.deepEqual(favs.data.favorit.sort(), ['glodok', 'monas']);
});

test('endpoint data menolak permintaan tanpa login atau dengan token palsu', async () => {
  const anon = client();
  for (const h of [catatan.GET, cap.GET, favorit.GET]) {
    const res = await anon.call(h, 'GET', '/api/x');
    assert.equal(res.status, 401);
  }
  const forged = await cap.GET(
    new Request(BASE + '/api/cap', { headers: { cookie: 'paskal_sesi=eyJhbGciOiJub25lIn0.eyJzdWIiOiJ4In0.' } })
  );
  assert.equal(forged.status, 401);
});

test('CRUD catatan + cap + favorit, dan data antar pengguna terpisah', async () => {
  const ani = client();
  await ani.call(daftar.POST, 'POST', '/api/auth/daftar', {
    nama: 'Ani',
    email: 'ani@contoh.id',
    password: 'rahasia123',
  });

  // Cap: tersimpan + catatan otomatis, tidak bisa dobel
  const stamp = await ani.call(cap.POST, 'POST', '/api/cap', {
    destinationId: 'monas',
    rotationDeg: 3.5,
    offsetX: 1,
    offsetY: -1,
    inkOpacity: 0.9,
    verifiedViaDemo: true,
  });
  assert.equal(stamp.status, 201);
  assert.equal(stamp.data.cap.destinationId, 'monas');
  assert.equal(stamp.data.cap.verifiedViaDemo, true);
  assert.equal(stamp.data.catatan.manual, false);
  const again = await ani.call(cap.POST, 'POST', '/api/cap', { destinationId: 'monas' });
  assert.equal(again.status, 409);

  // Create
  const created = await ani.call(catatan.POST, 'POST', '/api/catatan', {
    destinationId: 'kota-tua',
    visitedAt: '2026-12-03T05:00:00.000Z',
    title: 'Sore di Fatahillah',
    note: 'Naik sepeda ontel.',
    rating: 5,
  });
  assert.equal(created.status, 201);
  const id = created.data.catatan.id;
  assert.equal(created.data.catatan.rating, 5);

  // Validasi
  const bad = await ani.call(catatan.POST, 'POST', '/api/catatan', {
    destinationId: 'kota-tua',
    visitedAt: '2026-12-03',
    title: '',
    note: '   ',
    rating: 9,
  });
  assert.equal(bad.status, 400);

  // Update
  const updated = await ani.call(catatanId.PUT, 'PUT', `/api/catatan/${id}`, {
    destinationId: 'glodok',
    visitedAt: '2026-12-04T05:00:00.000Z',
    title: '',
    note: 'Ubah isi',
    rating: null,
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.catatan.note, 'Ubah isi');
  assert.equal(updated.data.catatan.destinationId, 'glodok');
  assert.equal(updated.data.catatan.title, undefined);
  assert.equal(updated.data.catatan.rating, undefined);

  // Catatan otomatis tetap terikat ke tempat yang dicap
  const autoId = stamp.data.catatan.id;
  const autoEdit = await ani.call(catatanId.PUT, 'PUT', `/api/catatan/${autoId}`, {
    destinationId: 'glodok',
    visitedAt: stamp.data.catatan.visitedAt,
    title: '',
    note: 'Ramai sekali',
    rating: 4,
  });
  assert.equal(autoEdit.data.catatan.destinationId, 'monas');

  // Pengguna lain tidak bisa melihat / mengubah / menghapus data Ani
  const budi = client();
  await budi.call(masuk.POST, 'POST', '/api/auth/masuk', { email: 'budi@contoh.id', password: 'rahasia123' });
  const budiNotes = await budi.call(catatan.GET, 'GET', '/api/catatan');
  assert.equal(budiNotes.data.catatan.length, 0);
  const steal = await budi.call(catatanId.PUT, 'PUT', `/api/catatan/${id}`, {
    destinationId: 'glodok',
    visitedAt: '2026-12-04T05:00:00.000Z',
    title: '',
    note: 'diretas',
    rating: null,
  });
  assert.equal(steal.status, 404);
  const del = await budi.call(catatanId.DELETE, 'DELETE', `/api/catatan/${id}`);
  assert.equal(del.status, 404);
  const notUuid = await budi.call(catatanId.DELETE, 'DELETE', `/api/catatan/bukan-uuid`);
  assert.equal(notUuid.status, 404);

  // Favorit
  await ani.call(favorit.POST, 'POST', '/api/favorit', { destinationId: 'glodok' });
  await ani.call(favorit.POST, 'POST', '/api/favorit', { destinationId: 'glodok' });
  let favs = await ani.call(favorit.GET, 'GET', '/api/favorit');
  assert.deepEqual(favs.data.favorit, ['glodok']);
  await ani.call(favorit.DELETE, 'DELETE', '/api/favorit?destinationId=glodok');
  favs = await ani.call(favorit.GET, 'GET', '/api/favorit');
  assert.deepEqual(favs.data.favorit, []);

  // Delete satu catatan: cap tetap ada
  const delOwn = await ani.call(catatanId.DELETE, 'DELETE', `/api/catatan/${id}`);
  assert.equal(delOwn.status, 200);
  const stamps = await ani.call(cap.GET, 'GET', '/api/cap');
  assert.equal(stamps.data.cap.length, 1);

  // Profil
  const prof = await ani.call(saya.PATCH, 'PATCH', '/api/auth/saya', { nama: 'Ani W.', kotaAsal: 'Bogor' });
  assert.equal(prof.data.pengguna.nama, 'Ani W.');
  assert.equal(prof.data.pengguna.kotaAsal, 'Bogor');

  // Hapus semua data
  await ani.call(cap.DELETE, 'DELETE', '/api/cap');
  await ani.call(catatan.DELETE, 'DELETE', '/api/catatan');
  await ani.call(favorit.DELETE, 'DELETE', '/api/favorit?semua=1');
  assert.equal((await ani.call(cap.GET, 'GET', '/api/cap')).data.cap.length, 0);
  assert.equal((await ani.call(catatan.GET, 'GET', '/api/catatan')).data.catatan.length, 0);
  // Data akun demo tidak ikut terhapus
  const demo = await db.query(`SELECT count(*)::int AS n FROM cap`);
  assert.equal((demo.rows[0] as { n: number }).n, 3);
});

test('pesan jelas bila DATABASE_URL / JWT_SECRET belum diisi', async () => {
  setSqlForTests(null);
  const saved = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;
  const res = await masuk.POST(
    new Request(BASE + '/api/auth/masuk', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'a@b.id', password: 'x' }),
    })
  );
  assert.equal(res.status, 503);
  assert.match(((await res.json()) as { error: string }).error, /DATABASE_URL/);
  if (saved) process.env.DATABASE_URL = saved;

  const secret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'pendek';
  const res2 = await saya.GET(new Request(BASE + '/api/auth/saya', { headers: { cookie: 'paskal_sesi=abc' } }));
  assert.equal(res2.status, 503);
  process.env.JWT_SECRET = secret;
});
