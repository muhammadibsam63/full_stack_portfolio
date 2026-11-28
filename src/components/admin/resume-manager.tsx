'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Row = Record<string, unknown>;

export function ResumeManager({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const data = new FormData(formEl);
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/resume', { method: 'POST', body: data });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(body?.error ?? 'Upload failed.');
        return;
      }
      setNotice('PDF uploaded and set as the active CV.');
      formEl.reset();
      router.refresh();
    } catch {
      setError('Network error during upload.');
    } finally {
      setBusy(false);
    }
  }

  async function generate() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate' }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(body?.error ?? 'Generation failed.');
        return;
      }
      setNotice('CV regenerated from current site content.');
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function activate(row: Row) {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/resume', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: row.id, action: 'activate' }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(body?.error ?? 'Activation failed.');
        return;
      }
      setNotice('Active CV updated.');
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete version “${row.label}”?`)) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/resume?id=${row.id}`, { method: 'DELETE' });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(body?.error ?? 'Delete failed.');
        return;
      }
      setNotice('Version deleted.');
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-3xl">Resume</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Upload a designed ATS-friendly PDF or regenerate one from your site content. The active version is what visitors download.
        </p>
      </header>

      {notice ? <p className="rounded-lg border border-[var(--gold)]/40 bg-[var(--gold)]/10 px-3 py-2 text-sm">{notice}</p> : null}
      {error ? (
        <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <form onSubmit={upload} className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-sm uppercase tracking-[0.16em] text-[var(--text-secondary)]">Upload PDF</h2>
          <input
            type="file"
            name="file"
            accept="application/pdf"
            required
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm"
          />
          <input
            name="label"
            placeholder="Version label (e.g. Frontend 2026)"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm outline-none focus:border-[var(--gold)]"
          />
          <input
            name="version"
            placeholder="Version number (e.g. 1.2)"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm outline-none focus:border-[var(--gold)]"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-[var(--gold)] px-5 py-2 text-sm font-medium text-[#0b0b0b] hover:bg-[var(--gold-light)] disabled:opacity-60"
          >
            {busy ? 'Working…' : 'Upload and activate'}
          </button>
        </form>

        <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-sm uppercase tracking-[0.16em] text-[var(--text-secondary)]">Generate from content</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Renders a real A4 PDF (selectable text, working links) from your summary, skills, projects, education and training.
          </p>
          <button
            type="button"
            onClick={generate}
            disabled={busy}
            className="rounded-full border border-[var(--gold)] px-5 py-2 text-sm text-[var(--gold)] hover:bg-[var(--gold)]/10 disabled:opacity-60"
          >
            {busy ? 'Working…' : 'Regenerate CV'}
          </button>
          <a href="/api/resume/download" className="block text-xs text-[var(--text-secondary)] hover:text-[var(--gold)]">
            Download current CV ↓
          </a>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[var(--border)]">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-[var(--surface-elevated)] text-xs uppercase tracking-[0.14em] text-[var(--text-secondary)]">
            <tr>
              <th className="px-4 py-3 font-normal">Label</th>
              <th className="px-4 py-3 font-normal">Version</th>
              <th className="px-4 py-3 font-normal">Origin</th>
              <th className="px-4 py-3 font-normal">Size</th>
              <th className="px-4 py-3 font-normal">Status</th>
              <th className="px-4 py-3 font-normal">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)} className="border-t border-[var(--border)] bg-[var(--surface)]">
                <td className="px-4 py-3">{String(row.label)}</td>
                <td className="px-4 py-3 text-[var(--text-secondary)]">v{String(row.version)}</td>
                <td className="px-4 py-3 text-[var(--text-secondary)]">{String(row.origin)}</td>
                <td className="px-4 py-3 text-[var(--text-secondary)]">{Math.round(Number(row.size) / 1024)} KB</td>
                <td className="px-4 py-3">
                  {row.is_active ? (
                    <span className="rounded-full bg-[var(--gold)]/15 px-2 py-0.5 text-xs text-[var(--gold)]">Active</span>
                  ) : (
                    <span className="text-xs text-[var(--text-secondary)]">Inactive</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {!row.is_active ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => activate(row)}
                        className="rounded-full border border-[var(--border)] px-3 py-1 text-xs hover:border-[var(--gold)] disabled:opacity-50"
                      >
                        Activate
                      </button>
                    ) : null}
                    <a
                      href={`/api/resume/download?inline=1`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-[var(--border)] px-3 py-1 text-xs hover:border-[var(--gold)]"
                    >
                      Preview
                    </a>
                    {!row.is_active ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => remove(row)}
                        className="rounded-full border border-red-500/40 px-3 py-1 text-xs text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[var(--text-secondary)]">
                  No CV stored yet — upload a PDF or generate one.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
