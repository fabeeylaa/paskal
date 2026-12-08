-- =============================================================
-- Data contoh (opsional) untuk demo ke dosen.
-- Jalankan SETELAH schema.sql. Membuat akun:
--   Email     : demo@paskal.id
--   Kata sandi: paskal123
-- Aman dijalankan ulang: akun demo lama dihapus dulu beserta datanya.
-- Jangan dipakai di database yang sudah dipakai orang sungguhan kalau
-- akun demo ini tidak diinginkan.
-- =============================================================

DELETE FROM pengguna WHERE email = 'demo@paskal.id';

WITH akun AS (
  INSERT INTO pengguna (email, password_hash, nama, kota_asal, nomor_paspor)
  VALUES ('demo@paskal.id', '$2b$10$SmpLz35vOiZfRAypvz9/s.8tCuskwy7epJZW16a8OD2sgZl24iPLy', 'Nesia Paramita', 'Jakarta Selatan', 'ID-JKT-0482')
  RETURNING id
),
isi_cap AS (
  INSERT INTO cap (pengguna_id, destinasi_id, dikumpulkan_pada, rotasi, geser_x, geser_y, opasitas_tinta, via_demo)
  SELECT akun.id, c.destinasi_id, c.waktu::timestamptz, c.rotasi, 0, 0, 0.9, TRUE
  FROM akun, (VALUES
    ('kota-tua',          '2026-11-28 09:15:00+07', -6.0),
    ('museum-fatahillah', '2026-11-28 10:40:00+07',  4.0),
    ('monas',             '2026-11-30 16:05:00+07', -2.5)
  ) AS c(destinasi_id, waktu, rotasi)
  RETURNING pengguna_id, destinasi_id, dikumpulkan_pada
),
catatan_otomatis AS (
  INSERT INTO catatan (pengguna_id, destinasi_id, dikunjungi_pada, via_demo, manual)
  SELECT pengguna_id, destinasi_id, dikumpulkan_pada, TRUE, FALSE FROM isi_cap
  RETURNING id
),
catatan_manual AS (
  INSERT INTO catatan (pengguna_id, destinasi_id, dikunjungi_pada, judul, isi, nilai, manual)
  SELECT akun.id, 'kota-tua', '2026-11-28 11:30:00+07', 'Sore di Fatahillah',
         'Naik sepeda ontel keliling lapangan, lalu minum es selendang mayang di pinggir museum.', 5, TRUE
  FROM akun
  RETURNING id
)
INSERT INTO favorit (pengguna_id, destinasi_id)
SELECT akun.id, f.destinasi_id FROM akun, (VALUES ('monas'), ('glodok')) AS f(destinasi_id);
