import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { ConfigError } from './db.js';
import { HttpError } from './http.js';

export const SESSION_COOKIE = 'paskal_sesi';
const SESSION_DAYS = 7;
const BCRYPT_ROUNDS = 10;

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new ConfigError(
      'JWT_SECRET belum diatur atau terlalu pendek (minimal 32 karakter). Isi di Vercel (Settings > Environment Variables) atau di file .env.'
    );
  }
  return new TextEncoder().encode(secret);
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Hash palsu untuk menyamakan waktu respons saat email tidak ditemukan,
// supaya penyerang tidak bisa menebak email mana yang terdaftar.
const DUMMY_HASH = '$2b$10$HZcCW6f6QIIQgZYhlUZxaOWVuq24geAb4tvvu9nTSLToeUDRGP2fq';
export async function burnPasswordCheck(password: string): Promise<void> {
  await bcrypt.compare(password, DUMMY_HASH).catch(() => false);
}

export async function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(getSecret());
}

function readCookie(req: Request, name: string): string | null {
  const header = req.headers.get('cookie');
  if (!header) return null;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

function isHttps(req: Request): boolean {
  try {
    return new URL(req.url).protocol === 'https:';
  } catch {
    return false;
  }
}

/** Cookie sesi: httpOnly (tidak bisa dibaca JavaScript), SameSite=Lax, Secure di HTTPS. */
export function sessionCookie(req: Request, token: string): string {
  const parts = [
    `${SESSION_COOKIE}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_DAYS * 24 * 60 * 60}`,
  ];
  if (isHttps(req)) parts.push('Secure');
  return parts.join('; ');
}

export function clearSessionCookie(req: Request): string {
  const parts = [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (isHttps(req)) parts.push('Secure');
  return parts.join('; ');
}

/** Mengembalikan id pengguna dari cookie sesi, atau null bila belum masuk / sesi kedaluwarsa. */
export async function getSessionUserId(req: Request): Promise<string | null> {
  const token = readCookie(req, SESSION_COOKIE);
  if (!token) return null;
  const secret = getSecret();
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] });
    return typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}

export async function requireUserId(req: Request): Promise<string> {
  const id = await getSessionUserId(req);
  if (!id) throw new HttpError(401, 'Sesi kamu sudah habis. Silakan masuk lagi.');
  return id;
}
