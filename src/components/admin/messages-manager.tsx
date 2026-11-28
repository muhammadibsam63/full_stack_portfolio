'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

type Row = Record<string, unknown>;
const FILTERS = ['all', 'new', 'read', 'archived'] as const;

export function MessagesManager({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);

  const visible = useMemo(
    () => (filter === 'all' ? rows : rows.filter((row) => row.status === filter)),
    [filter, rows],
  );

  async function setStatus(row: Row, status: string) {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/messages/${row.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        setError(body?.error ?? 'Update failed.');
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Row) {
    if (!window.confirm('Delete this message permanently?')) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/messages/${row.id}`, { method: 'DELETE' });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        setError(body?.error ?? 'Delete failed.');
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-3xl">Messages</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Enquiries from the public contact form. Email delivery status reflects the provider response.
        </p>
      </header>

      {error ? (
        <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            className={`rounded-full border px-4 py-1.5 text-xs capitalize ${
              filter === value
                ? 'border-[var(--gold)] text-[var(--gold)]'
                : 'border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {value} ({value === 'all' ? rows.length : rows.filter((row) => row.status === value).length})
          </button>
        ))}
      </div>

      <ul className="space-y-3">
        {visible.map((row) => {
          const open = openId === Number(row.id);
          return (
            <li key={String(row.id)} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <p className="text-[var(--text-primary)]">
                    {String(row.name)} <span className="text-xs text-[var(--text-secondary)]">· {String(row.email)}</span>
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{String(row.subject)}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span className="rounded-full border border-[var(--border)] px-2 py-0.5 capitalize">{String(row.status)}</span>
                  <span>email: {String(row.email_status)}</span>
                  <span>{String(row.created_at)}</span>
                </div>
              </div>

              <p className={`mt-3 whitespace-pre-wrap text-sm text-[var(--text-secondary)] ${open ? '' : 'line-clamp-2'}`}>
                {String(row.message)}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : Number(row.id))}
                  className="rounded-full border border-[var(--border)] px-3 py-1 text-xs hover:border-[var(--gold)]"
                >
                  {open ? 'Collapse' : 'Read message'}
                </button>
                {row.status !== 'read' ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setStatus(row, 'read')}
                    className="rounded-full border border-[var(--border)] px-3 py-1 text-xs hover:border-[var(--gold)] disabled:opacity-50"
                  >
                    Mark read
                  </button>
                ) : null}
                {row.status !== 'archived' ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setStatus(row, 'archived')}
                    className="rounded-full border border-[var(--border)] px-3 py-1 text-xs hover:border-[var(--gold)] disabled:opacity-50"
                  >
                    Archive
                  </button>
                ) : null}
                <a
                  href={`mailto:${String(row.email)}?subject=Re: ${encodeURIComponent(String(row.subject))}`}
                  className="rounded-full border border-[var(--border)] px-3 py-1 text-xs hover:border-[var(--gold)]"
                >
                  Reply by email
                </a>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => remove(row)}
                  className="rounded-full border border-red-500/40 px-3 py-1 text-xs text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </li>
          );
        })}
        {visible.length === 0 ? <li className="text-sm text-[var(--text-secondary)]">Nothing in this view.</li> : null}
      </ul>
    </div>
  );
}
