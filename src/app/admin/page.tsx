import Link from 'next/link';
import { all, count } from '@/lib/db';
import { recentActivity } from '@/lib/settings';
import { getContent } from '@/lib/settings';

export const dynamic = 'force-dynamic';

function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">{label}</p>
      <p className="mt-2 font-[family-name:var(--font-display)] text-3xl text-[var(--gold)]">{value}</p>
      {hint ? <p className="mt-1 text-xs text-[var(--text-secondary)]">{hint}</p> : null}
    </div>
  );
}

export default async function AdminDashboard() {
  const content = getContent();
  const activeResume = all<{ label: string; version: string }>(
    'SELECT label, version FROM resumes WHERE is_active = 1 LIMIT 1',
  )[0];
  const latestMessages = all<{ id: number; name: string; subject: string; created_at: string }>(
    'SELECT id, name, subject, created_at FROM contact_messages ORDER BY id DESC LIMIT 5',
  );

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--gold)]">Control studio</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl">Overview</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Every change here is written to the live database and reflected on the public site immediately.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Projects" value={count('projects')} hint={`${count('projects', "status = 'published'")} published · ${count('projects', "status = 'draft'")} draft`} />
        <Stat label="New messages" value={count('contact_messages', "status = 'new'")} hint={`${count('contact_messages')} total`} />
        <Stat label="Media assets" value={count('media_assets')} hint="Local storage + Cloudinary when configured" />
        <Stat label="Active CV" value={activeResume ? `v${activeResume.version}` : 'None'} hint={activeResume?.label ?? 'Upload or generate a PDF'} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-sm uppercase tracking-[0.18em] text-[var(--text-secondary)]">Quick actions</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { href: '/admin/projects', label: 'Manage projects' },
              { href: '/admin/resume', label: 'Update CV' },
              { href: '/admin/media', label: 'Upload media' },
              { href: '/admin/messages', label: 'Read messages' },
              { href: '/admin/settings', label: 'Edit site copy' },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="rounded-full border border-[var(--border)] px-4 py-2 text-sm transition hover:border-[var(--gold)] hover:text-[var(--gold)]"
              >
                {action.label}
              </Link>
            ))}
          </div>
          <p className="mt-4 text-xs text-[var(--text-secondary)]">
            Public identity: {content.hero?.headline ?? 'Muhammad Ibsam'} · {count('skills')} skills · {count('services')} services ·{' '}
            {count('lab')} lab experiments
          </p>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-sm uppercase tracking-[0.18em] text-[var(--text-secondary)]">Latest messages</h2>
          <ul className="mt-4 space-y-3">
            {latestMessages.length === 0 ? (
              <li className="text-sm text-[var(--text-secondary)]">No messages yet.</li>
            ) : (
              latestMessages.map((message) => (
                <li key={message.id} className="text-sm">
                  <span className="text-[var(--text-primary)]">{message.name}</span>
                  <span className="text-[var(--text-secondary)]"> — {message.subject}</span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm uppercase tracking-[0.18em] text-[var(--text-secondary)]">Recent activity</h2>
          <Link href="/admin/activity" className="text-xs text-[var(--gold)] hover:underline">
            View all
          </Link>
        </div>
        <ul className="mt-4 space-y-2 text-sm">
          {recentActivity(8).map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-baseline gap-2 text-[var(--text-secondary)]">
              <span className="text-[var(--text-primary)]">{entry.action}</span>
              <span>{entry.entity}</span>
              <span className="text-xs">{entry.detail}</span>
              <span className="ml-auto text-xs">{new Date(entry.created_at.replace(' ', 'T') + 'Z').toLocaleString()}</span>
            </li>
          ))}
          {recentActivity(1).length === 0 ? <li>No activity recorded yet.</li> : null}
        </ul>
      </section>
    </div>
  );
}
