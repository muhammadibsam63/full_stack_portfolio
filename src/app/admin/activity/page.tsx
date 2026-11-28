import { recentActivity } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function AdminActivityPage() {
  const entries = recentActivity(100);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-3xl">Activity log</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Server-side audit trail of every administrative action. Passwords and tokens are never recorded.
        </p>
      </header>

      <div className="overflow-x-auto rounded-2xl border border-[var(--border)]">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-[var(--surface-elevated)] text-xs uppercase tracking-[0.14em] text-[var(--text-secondary)]">
            <tr>
              <th className="px-4 py-3 font-normal">When</th>
              <th className="px-4 py-3 font-normal">Actor</th>
              <th className="px-4 py-3 font-normal">Action</th>
              <th className="px-4 py-3 font-normal">Entity</th>
              <th className="px-4 py-3 font-normal">Detail</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id} className="border-t border-[var(--border)] bg-[var(--surface)]">
                <td className="px-4 py-3 text-[var(--text-secondary)]">{entry.created_at}</td>
                <td className="px-4 py-3">{entry.actor}</td>
                <td className="px-4 py-3 text-[var(--gold)]">{entry.action}</td>
                <td className="px-4 py-3 text-[var(--text-secondary)]">
                  {entry.entity}
                  {entry.entity_id ? ` #${entry.entity_id}` : ''}
                </td>
                <td className="px-4 py-3 text-[var(--text-secondary)]">{entry.detail || '—'}</td>
              </tr>
            ))}
            {entries.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[var(--text-secondary)]">
                  No activity recorded yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
