import { all } from '@/lib/db';
import { ResumeManager } from '@/components/admin/resume-manager';

export const dynamic = 'force-dynamic';

export default async function AdminResumePage() {
  const rows = all('SELECT * FROM resumes ORDER BY is_active DESC, id DESC');
  return <ResumeManager rows={rows.map((row) => JSON.parse(JSON.stringify(row)) as Record<string, unknown>)} />;
}
