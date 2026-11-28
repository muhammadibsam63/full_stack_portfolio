import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { ApiError } from './api';
import { get, run } from './db';

export const SESSION_COOKIE = 'ibsam_session';
const SESSION_TTL_HOURS = Number(process.env.SESSION_TTL_HOURS ?? 12);
const KEY_LENGTH = 64;

export type AdminUser = {
  id: number;
  email: string;
  name: string;
  role: string;
};

/** scrypt password hashing — `scrypt$<salt>$<hash>`, constant-time verification. */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, KEY_LENGTH).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expected] = parts;
  try {
    const derived = scryptSync(password, salt, KEY_LENGTH);
    const expectedBuffer = Buffer.from(expected, 'hex');
    if (expectedBuffer.length !== derived.length) return false;
    return timingSafeEqual(derived, expectedBuffer);
  } catch {
    return false;
  }
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function adminCount(): number {
  const row = get<{ c: number }>('SELECT COUNT(*) AS c FROM admin_users');
  return row?.c ?? 0;
}

export async function createSession(userId: number, meta: { ip?: string; userAgent?: string } = {}) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000);
  run(
    'INSERT INTO sessions (token_hash, user_id, user_agent, ip, expires_at) VALUES (?, ?, ?, ?, ?)',
    [
      hashToken(token),
      userId,
      meta.userAgent?.slice(0, 250) ?? null,
      meta.ip ?? null,
      expiresAt.toISOString().replace('T', ' ').slice(0, 19),
    ],
  );

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_HOURS * 60 * 60,
  });

  return token;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    run('DELETE FROM sessions WHERE token_hash = ?', [hashToken(token)]);
  }
  cookieStore.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const row = get<AdminUser & { expires_at: string }>(
    `SELECT u.id, u.email, u.name, u.role, s.expires_at
       FROM sessions s
       JOIN admin_users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > datetime('now')`,
    [hashToken(token)],
  );
  if (!row) return null;
  return { id: row.id, email: row.email, name: row.name, role: row.role };
}

export async function requireAdmin(): Promise<AdminUser> {
  const user = await getCurrentUser();
  if (!user) throw new ApiError('Authentication required.', 401);
  return user;
}

export function purgeExpiredSessions() {
  run("DELETE FROM sessions WHERE expires_at <= datetime('now')");
}
