import { neon } from '@neondatabase/serverless';

/**
 * Koneksi database (Postgres di Neon).
 *
 * Semua query memakai "tagged template": sql`select * from cap where pengguna_id = ${id}`.
 * Nilai di dalam ${...} dikirim terpisah sebagai parameter, jadi aman dari SQL injection.
 */
export type Row = Record<string, unknown>;
export type SqlTag = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<Row[]>;

/** Dilempar bila variabel lingkungan (DATABASE_URL / JWT_SECRET) belum diisi. */
export class ConfigError extends Error {}

let cached: SqlTag | null = null;
let override: SqlTag | null = null;

export function getSql(): SqlTag {
  if (override) return override;
  if (!cached) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new ConfigError(
        'Database belum diatur: DATABASE_URL masih kosong. Isi dulu di Vercel (Settings > Environment Variables) atau di file .env.'
      );
    }
    cached = neon(url) as unknown as SqlTag;
  }
  return cached;
}

/** Khusus tes otomatis: ganti koneksi Neon dengan database tiruan. */
export function setSqlForTests(fn: SqlTag | null): void {
  override = fn;
}
