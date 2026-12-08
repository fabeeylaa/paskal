-- =============================================================
-- Skema database PasKal (PostgreSQL / Neon)
-- Jalankan SEKALI di Neon: buka SQL Editor, tempel isi file ini, klik Run.
-- Aman dijalankan ulang (memakai IF NOT EXISTS).
-- =============================================================

-- Akun pengguna. Kata sandi TIDAK disimpan, hanya hash bcrypt-nya.
CREATE TABLE IF NOT EXISTS pengguna (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  nama          TEXT NOT NULL,
  kota_asal     TEXT NOT NULL DEFAULT 'Jakarta',
  nomor_paspor  TEXT NOT NULL,
  dibuat_pada   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Cap paspor. Satu pengguna hanya bisa mengecap satu tempat sekali.
CREATE TABLE IF NOT EXISTS cap (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pengguna_id      UUID NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  destinasi_id     TEXT NOT NULL,
  dikumpulkan_pada TIMESTAMPTZ NOT NULL DEFAULT now(),
  rotasi           REAL NOT NULL DEFAULT 0,
  geser_x          REAL NOT NULL DEFAULT 0,
  geser_y          REAL NOT NULL DEFAULT 0,
  opasitas_tinta   REAL NOT NULL DEFAULT 0.9,
  via_demo         BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (pengguna_id, destinasi_id)
);

-- Catatan perjalanan (CRUD). manual = FALSE berarti dibuat otomatis saat mengecap.
CREATE TABLE IF NOT EXISTS catatan (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pengguna_id     UUID NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  destinasi_id    TEXT NOT NULL,
  dikunjungi_pada TIMESTAMPTZ NOT NULL,
  via_demo        BOOLEAN NOT NULL DEFAULT FALSE,
  judul           TEXT CHECK (char_length(judul) <= 60),
  isi             TEXT CHECK (char_length(isi) <= 600),
  nilai           SMALLINT CHECK (nilai BETWEEN 1 AND 5),
  manual          BOOLEAN NOT NULL DEFAULT TRUE,
  dibuat_pada     TIMESTAMPTZ NOT NULL DEFAULT now(),
  diubah_pada     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS catatan_pengguna_idx ON catatan (pengguna_id, dikunjungi_pada DESC);

-- Tempat favorit (tombol hati).
CREATE TABLE IF NOT EXISTS favorit (
  pengguna_id  UUID NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  destinasi_id TEXT NOT NULL,
  dibuat_pada  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (pengguna_id, destinasi_id)
);
