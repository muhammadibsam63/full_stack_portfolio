import { all } from '@/lib/db';
import { MessagesManager } from '@/components/admin/messages-manager';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const rows = all('SELECT * FROM contact_messages ORDER BY id DESC');
  return <MessagesManager rows={rows.map((row) => JSON.parse(JSON.stringify(row)) as Record<string, unknown>)} />;
}
