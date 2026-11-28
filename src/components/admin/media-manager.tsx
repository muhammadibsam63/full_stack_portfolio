'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Row = Record<string, unknown>;

export function MediaManager({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const data = new FormData(formEl);
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/media', { method: 'POST', body: data });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(body?.error ?? 'Upload failed.');
        return;
      }
      setNotice('Image uploaded.');
      formEl.reset();
      router.refresh();
    } catch {
      setError('Network error during upload.');
    } finally {
      setBusy(false);
    }
  }

  async function saveMeta(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const data = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/media/${editing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alt: data.get('alt'), caption: data.get('caption') }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        setError(body?.error ?? 'Update failed.');
        return;
      }
      setEditing(null);
      setNotice('Metadata saved.');
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete ${row.filename}?`)) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/media/${row.id}`, { method: 'DELETE' });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        setError(body?.error ?? 'Delete failed.');
        return;
      }
      setNotice('Asset deleted.');
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-3xl">Media library</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          PNG, JPEG, WEBP, AVIF, GIF or SVG up to 8 MB. Files are validated server-side and served from the app.
        </p>
      </header>

      {notice ? <p className="rounded-lg border border-[var(--gold)]/40 bg-[var(--gold)]/10 px-3 py-2 text-sm">{notice}</p> : null}
      {error ? (
        <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      <form onSubmit={upload} className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:grid-cols-[1fr_1fr_1fr_auto]">
        <input
          type="file"
          name="file"
          accept="image/png,image/jpeg,image/webp,image/avif,image/gif,image/svg+xml"
          required
          className="rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm"
        />
        <input
          name="alt"
          placeholder="Alt text (accessibility)"
          className="rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm outline-none focus:border-[var(--gold)]"
        />
        <input
          name="caption"
          placeholder="Caption"
          className="rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm outline-none focus:border-[var(--gold)]"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-[var(--gold)] px-5 py-2 text-sm font-medium text-[#0b0b0b] hover:bg-[var(--gold-light)] disabled:opacity-60"
        >
          {busy ? 'Uploading…' : 'Upload'}
        </button>
      </form>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((row) => (
          <li key={String(row.id)} className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={String(row.url)}
              alt={String(row.alt || row.filename)}
              className="h-40 w-full object-cover"
              loading="lazy"
            />
            <div className="space-y-2 p-4">
              <p className="truncate text-sm text-[var(--text-primary)]">{String(row.filename)}</p>
              <p className="text-xs text-[var(--text-secondary)]">
                {Math.round(Number(row.size) / 1024)} KB · {String(row.mime)}
              </p>
              <p className="line-clamp-2 text-xs text-[var(--text-secondary)]">{String(row.alt || 'No alt text set')}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditing(row)}
                  className="rounded-full border border-[var(--border)] px-3 py-1 text-xs hover:border-[var(--gold)]"
                >
                  Edit details
                </button>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(String(row.url))}
                  className="rounded-full border border-[var(--border)] px-3 py-1 text-xs hover:border-[var(--gold)]"
                >
                  Copy URL
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => remove(row)}
                  className="rounded-full border border-red-500/40 px-3 py-1 text-xs text-red-300 hover:bg-red-500/10"
                >
                  Delete
                </button>
              </div>
            </div>
          </li>
        ))}
        {rows.length === 0 ? <li className="text-sm text-[var(--text-secondary)]">No media uploaded yet.</li> : null}
      </ul>

      {editing ? (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="text-xl font-[family-name:var(--font-display)]">Edit {String(editing.filename)}</h2>
          <form onSubmit={saveMeta} className="mt-4 space-y-3">
            <input
              name="alt"
              defaultValue={String(editing.alt ?? '')}
              placeholder="Alt text"
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm outline-none focus:border-[var(--gold)]"
            />
            <input
              name="caption"
              defaultValue={String(editing.caption ?? '')}
              placeholder="Caption"
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm outline-none focus:border-[var(--gold)]"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={busy}
                className="rounded-full bg-[var(--gold)] px-5 py-2 text-sm font-medium text-[#0b0b0b] disabled:opacity-60"
              >
                Save
              </button>
              <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-[var(--border)] px-5 py-2 text-sm">
                Cancel
              </button>
            </div>
          </form>
        </section>
      ) : null}
    </div>
  );
}
