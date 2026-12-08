# Panduan Backend, Database, dan Login PasKal

Panduan ini ditulis untuk yang belum terbiasa dengan backend. Ikuti urutannya dari atas ke bawah.
Kira-kira butuh 20–30 menit.

## Apa yang berubah?

Sebelumnya semua data (cap, catatan, favorit) disimpan di **browser** (localStorage). Akibatnya data
hilang kalau ganti HP atau hapus riwayat browser, dan tidak ada database.

Sekarang alurnya begini:

```
Browser (React)  ──►  Backend (folder api/, jalan di Vercel)  ──►  Database Postgres (Neon)
```

- **Halaman Masuk dan Daftar.** Pengguna wajib login dulu sebelum membuka paspor.
- **Kata sandi aman.** Kata sandi tidak disimpan apa adanya, hanya hash bcrypt-nya.
- **Sesi login** disimpan di cookie `httpOnly` berisi token JWT. Cookie ini tidak bisa dibaca
  JavaScript, jadi lebih aman. Sesi berlaku 7 hari.
- **Data per pengguna.** Setiap akun punya cap, catatan, dan favoritnya sendiri. Akun lain tidak bisa
  melihat atau mengubahnya.
- **Tetap di perangkat:** hanya pengaturan "Mode Demo" dan "Kurangi Animasi".

### Struktur folder baru

```
api/                     ← backend (otomatis jadi Vercel Functions)
  _lib/db.ts             ← koneksi ke database Neon
  _lib/auth.ts           ← hash kata sandi, JWT, cookie
  _lib/http.ts           ← format jawaban & penanganan error
  _lib/validasi.ts       ← cek isi data yang dikirim
  _lib/mapper.ts         ← ubah baris database ke bentuk data aplikasi
  auth/daftar.ts         ← POST   /api/auth/daftar
  auth/masuk.ts          ← POST   /api/auth/masuk
  auth/keluar.ts         ← POST   /api/auth/keluar
  auth/saya.ts           ← GET / PATCH /api/auth/saya
  catatan/index.ts       ← GET / POST / DELETE /api/catatan
  catatan/[id].ts        ← PUT / DELETE /api/catatan/:id
  cap/index.ts           ← GET / POST / DELETE /api/cap
  favorit/index.ts       ← GET / POST / DELETE /api/favorit
db/schema.sql            ← membuat tabel (jalankan sekali)
db/seed.sql              ← akun demo + data contoh (opsional)
src/lib/api.ts           ← semua pemanggilan backend dari React
src/pages/AuthPage.tsx   ← tampilan Masuk & Daftar
src/components/Auth/AuthGate.tsx ← cek sudah login atau belum
src/hooks/usePasKalData.ts       ← ambil data pengguna dari server
scripts/vite-api-dev.ts  ← supaya api/ ikut jalan saat `npm run dev`
tests/api.test.ts        ← tes otomatis backend
.env.example             ← contoh isi .env (tanpa rahasia asli)
```

---

## Langkah 1. Pasang file

1. Ekstrak zip ke folder `paskal` kamu, lalu **timpa** semua file yang ditanya.
2. Buka terminal di folder `paskal`, lalu jalankan:

   ```bash
   npm install
   ```

   Perintah ini memasang 3 paket baru untuk backend: `@neondatabase/serverless`, `bcryptjs`, dan
   `jose`, ditambah `@electric-sql/pglite` khusus untuk tes.

## Langkah 2. Buat database Neon (gratis) lewat Vercel

Cara paling mudah adalah lewat dashboard Vercel, karena alamat database langsung terisi otomatis.

1. Buka <https://vercel.com>, lalu masuk ke project **paskal**.
2. Klik tab **Storage**, lalu **Create Database**. Pilih **Neon** (Serverless Postgres), lalu
   **Continue**.
3. Pilih paket **Free** dan region **Singapore** (paling dekat dengan Indonesia).
   Fitur **Auth** dari Neon boleh dimatikan, karena login sudah kita buat sendiri.
4. Di langkah **Connect Project**, pilih project `paskal` dan centang **Production**, **Preview**,
   dan **Development**.
   - Opsi **"Create database branch for deployment"** biarkan **tidak dicentang** supaya lebih
     sederhana.
5. Selesai. Vercel otomatis menambahkan variabel `DATABASE_URL` ke project kamu. Cek di
   **Settings → Environment Variables**.

> **Cara lain (manual):** daftar di <https://neon.tech>, buat project, klik **Connect**, lalu salin
> *connection string*-nya (diawali `postgresql://`). Setelah itu tambahkan sendiri di Vercel:
> **Settings → Environment Variables**, Key `DATABASE_URL`, Value = connection string tadi, dan
> centang ketiga environment.

## Langkah 3. Buat tabel di database (sekali saja)

1. Di Vercel **Storage**, klik database Neon-mu, lalu **Open in Neon**. Bisa juga langsung buka
   <https://console.neon.tech>.
2. Buka menu **SQL Editor**.
3. Buka file `db/schema.sql`, salin **semua** isinya, tempel ke SQL Editor, lalu klik **Run**.
   Hasilnya 4 tabel: `pengguna`, `cap`, `catatan`, dan `favorit`. Cek di menu **Tables**.
4. *(Opsional, untuk demo ke dosen)* Lakukan hal yang sama dengan `db/seed.sql`. File ini membuat
   akun contoh yang sudah berisi 3 cap, beberapa catatan, dan favorit:
   - Email: `demo@paskal.id`
   - Kata sandi: `paskal123`

## Langkah 4. Buat kunci rahasia `JWT_SECRET`

Kunci ini dipakai untuk "menandatangani" sesi login. Isinya harus acak dan **tidak boleh dibagikan**.

1. Di terminal, jalankan:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   Hasilnya 64 karakter acak. Salin.
2. Di Vercel, buka **Settings → Environment Variables → Add New**:
   - Key: `JWT_SECRET`
   - Value: (tempel 64 karakter tadi)
   - Environments: centang **Production**, **Preview**, **Development**
3. Klik **Save**.

## Langkah 5. Coba di laptop (opsional tapi disarankan)

1. Salin file `.env.example`, lalu ubah namanya menjadi `.env` (persis begitu, tanpa `.example`).
2. Isi `.env`:
   - `DATABASE_URL` = connection string dari Neon (Neon → **Connect** → salin).
   - `JWT_SECRET` = boleh sama dengan yang di Vercel, atau buat baru dengan perintah di Langkah 4.
3. Jalankan:

   ```bash
   npm run dev
   ```

4. Buka <http://localhost:3000>. Halaman **Masuk** akan muncul. Coba daftar akun baru, mengecap
   tempat (nyalakan Mode Demo di Profil), menulis catatan, lalu muat ulang halaman. Datanya harus
   tetap ada.

> File `.env` **tidak akan ikut ter-upload** ke GitHub karena sudah tercantum di `.gitignore`.
> Jangan pernah menulis isi `DATABASE_URL` atau `JWT_SECRET` di file lain yang ikut di-commit.

## Langkah 6. Upload dengan aman (lewat branch dulu, jangan langsung ke main)

Supaya situs yang sudah online tidak rusak, uji dulu di **Preview**:

```bash
git checkout -b fitur-login
git add .
git commit -m "Tambah backend database dan login"
git push -u origin fitur-login
```

1. Vercel otomatis membuat **Preview Deployment** untuk branch `fitur-login`. Linknya ada di
   dashboard Vercel (tab **Deployments**) atau di halaman GitHub repo.
2. Buka link preview, lalu coba: daftar, masuk, cap, catatan (tambah, ubah, hapus), favorit,
   keluar, lalu masuk lagi.
3. Kalau semuanya lancar, gabungkan ke `main`: di GitHub klik **Compare & pull request →
   Create pull request → Merge pull request**. Vercel lalu memperbarui situs utama (Production).

> **Penting:** kalau Environment Variables baru ditambahkan **setelah** deploy terakhir, buka tab
> **Deployments**, klik titik tiga di deploy terbaru, lalu pilih **Redeploy**. Variabel baru hanya
> terbaca setelah deploy ulang.

---

## Kalau ada masalah

| Pesan yang muncul | Penyebab & solusi |
|---|---|
| "Database belum diatur: DATABASE_URL masih kosong" | `DATABASE_URL` belum ada di Vercel atau di `.env`. Ulangi Langkah 2, lalu **Redeploy**. |
| "JWT_SECRET belum diatur atau terlalu pendek" | Ulangi Langkah 4 (minimal 32 karakter), lalu **Redeploy**. |
| "Terjadi kesalahan di server" saat daftar | Biasanya tabel belum dibuat. Jalankan `db/schema.sql` (Langkah 3). Detail error ada di Vercel → project → **Logs**. |
| "Server tidak mengirim jawaban yang benar" | Backend tidak ikut berjalan. Pakai `npm run dev` (bukan membuka file HTML langsung). |
| Link preview minta login Vercel | Itu proteksi bawaan Vercel untuk preview. Masuk dengan akun Vercel-mu, atau matikan di Settings → Deployment Protection. |

## Untuk laporan / presentasi ke dosen

**Teknologi:** React + Vite + Tailwind (frontend), Vercel Functions dengan Node.js dan TypeScript
(backend REST API), dan PostgreSQL di Neon (database).

**Daftar endpoint REST API**

| Metode | Endpoint | Fungsi | Perlu login |
|---|---|---|---|
| POST | `/api/auth/daftar` | Buat akun (nama, email, kata sandi, kota) | – |
| POST | `/api/auth/masuk` | Masuk, server memasang cookie sesi | – |
| POST | `/api/auth/keluar` | Keluar, cookie dihapus | – |
| GET | `/api/auth/saya` | Data akun yang sedang masuk | – |
| PATCH | `/api/auth/saya` | Ubah nama & kota | ✓ |
| GET | `/api/catatan` | Daftar catatan (Read) | ✓ |
| POST | `/api/catatan` | Tambah catatan (Create) | ✓ |
| PUT | `/api/catatan/:id` | Ubah catatan (Update) | ✓ |
| DELETE | `/api/catatan/:id` | Hapus catatan (Delete) | ✓ |
| GET / POST | `/api/cap` | Daftar cap / simpan cap baru (+ catatan otomatis) | ✓ |
| GET / POST / DELETE | `/api/favorit` | Daftar / tambah / hapus favorit | ✓ |

**Relasi tabel:** `pengguna` 1—N `cap`, `pengguna` 1—N `catatan`, `pengguna` 1—N `favorit`
(semua memakai `pengguna_id` dengan `ON DELETE CASCADE`). Satu pengguna hanya bisa mengecap satu
tempat sekali (`UNIQUE (pengguna_id, destinasi_id)`).

**Keamanan yang sudah diterapkan:**
- Kata sandi di-hash dengan bcrypt (cost 10) dan tidak pernah dikirim balik ke browser.
- Sesi memakai JWT (HS256) di cookie `HttpOnly`, `SameSite=Lax`, dan `Secure` di HTTPS.
- Semua query memakai parameter (aman dari SQL injection).
- Setiap query data selalu disaring dengan `pengguna_id` dari sesi, jadi pengguna tidak bisa membuka
  data milik orang lain.
- Pesan "Email atau kata sandi salah" dibuat sama untuk kedua kasus, supaya email yang terdaftar
  tidak bisa ditebak.
- Server hanya menerima body JSON, sebagai perlindungan dari CSRF.

**Tes otomatis:** jalankan `npm test`. Ada 15 tes: 8 tes logika aplikasi yang lama, ditambah 7 tes
backend. Tes backend memakai PostgreSQL asli yang berjalan di memori (PGlite), jadi tidak butuh
koneksi ke Neon. Yang diuji: daftar, masuk, keluar, CRUD catatan, cap, favorit, data antar pengguna
yang terpisah, serta isi `schema.sql` dan `seed.sql`.

**Catatan:**
- Data lama yang dulu tersimpan di localStorage browser **tidak** ikut pindah ke database. Setiap
  akun mulai dari paspor kosong.
- Kalau dosen meminta database lain (misalnya Supabase atau MySQL), cukup ganti file
  `api/_lib/db.ts`. Endpoint lainnya tidak perlu diubah.
