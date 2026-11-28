import { getContent } from '@/lib/settings';
import { SettingsForm } from '@/components/admin/settings-form';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const content = getContent();
  return <SettingsForm initial={JSON.parse(JSON.stringify(content)) as Record<string, unknown>} />;
}
