import { all } from '@/lib/db';
import { MediaManager } from '@/components/admin/media-manager';

export const dynamic = 'force-dynamic';

export default async function AdminMediaPage() {
  const rows = all('SELECT * FROM media_assets ORDER BY id DESC');
  return <MediaManager rows={rows.map((row) => JSON.parse(JSON.stringify(row)) as Record<string, unknown>)} />;
}
