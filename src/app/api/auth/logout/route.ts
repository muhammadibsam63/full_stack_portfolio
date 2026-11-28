import { assertSameOrigin, handleRoute, jsonOk } from '@/lib/api';
import { destroySession, getCurrentUser } from '@/lib/auth';
import { logActivity } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await getCurrentUser();
    await destroySession();
    if (user) logActivity(user.email, 'logout', 'admin_users', user.id, 'Signed out');
    return jsonOk({ signedOut: true });
  });
}
