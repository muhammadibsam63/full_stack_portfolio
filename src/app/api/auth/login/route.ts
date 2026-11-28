import { z } from 'zod';
import { ApiError, assertSameOrigin, clientIp, handleRoute, jsonOk, readJson } from '@/lib/api';
import { adminCount, createSession, purgeExpiredSessions, verifyPassword } from '@/lib/auth';
import { get } from '@/lib/db';
import { rateLimit } from '@/lib/rate-limit';
import { logActivity } from '@/lib/settings';

export const dynamic = 'force-dynamic';

const Schema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);

    const ip = clientIp(request);
    const limit = rateLimit(`login:${ip}`, 8, 10 * 60 * 1000);
    if (!limit.allowed) {
      throw new ApiError('Too many sign-in attempts. Please wait a few minutes and try again.', 429);
    }

    if (adminCount() === 0) {
      throw new ApiError(
        'No administrator exists yet. Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) in the environment and restart to bootstrap the account.',
        503,
      );
    }

    const body = Schema.parse(await readJson(request));
    const user = get<{ id: number; email: string; name: string; role: string; password_hash: string }>(
      'SELECT id, email, name, role, password_hash FROM admin_users WHERE email = ?',
      [body.email],
    );

    // Constant-ish work whether or not the account exists.
    const valid = user ? verifyPassword(body.password, user.password_hash) : verifyPassword(body.password, 'scrypt$00$00');

    if (!user || !valid) {
      throw new ApiError('Email or password is incorrect.', 401);
    }

    purgeExpiredSessions();
    await createSession(user.id, { ip, userAgent: request.headers.get('user-agent') ?? undefined });
    logActivity(user.email, 'login', 'admin_users', user.id, `Signed in from ${ip}`);

    return jsonOk({ user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  });
}
