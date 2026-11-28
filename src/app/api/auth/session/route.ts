import { handleRoute, jsonOk } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handleRoute(async () => {
    const user = await getCurrentUser();
    return jsonOk({ user });
  });
}
