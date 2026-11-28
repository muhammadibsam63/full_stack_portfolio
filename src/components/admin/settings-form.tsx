'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const LABELS: Record<string, string> = {
  hero: 'Hero',
  brandStatement: 'Brand statement',
  about: 'About',
  contact: 'Contact',
  footer: 'Footer',
  seo: 'SEO defaults',
  services: 'Services intro',
  resume: 'Resume summary',
};

export function SettingsForm({ initial }: { initial: Record<string, unknown> }) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(initial).map(([key, value]) => [key, JSON.stringify(value, null, 2)])),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function update(key: string, value: string) {
    setDrafts((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    setBusy(true);
    setError(null);
    setNotice(null);
    const payload: Record<string, unknown> = {};
    for (const [key, raw] of Object.entries(drafts)) {
      try {
        payload[key] = JSON.parse(raw);
      } catch {
        setError(`The ${LABELS[key] ?? key} block is not valid JSON. Fix the syntax and try again.`);
        setBusy(false);
        return;
      }
    }

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(body?.error ?? 'Save failed.');
        return;
      }
      setNotice('Site copy saved. Public pages now use this content.');
      router.refresh();
    } catch {
      setError('Network error while saving.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-3xl">Site copy</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Structured content for the public pages. Edit the values, keep the shape, then save.
        </p>
      </header>

      {notice ? <p className="rounded-lg border border-[var(--gold)]/40 bg-[var(--gold)]/10 px-3 py-2 text-sm">{notice}</p> : null}
      {error ? (
        <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      <div className="space-y-5">
        {Object.entries(drafts).map(([key, value]) => (
          <section key={key} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <label htmlFor={`setting-${key}`} className="text-sm uppercase tracking-[0.16em] text-[var(--text-secondary)]">
              {LABELS[key] ?? key}
            </label>
            <textarea
              id={`setting-${key}`}
              value={value}
              onChange={(event) => update(key, event.target.value)}
              rows={Math.min(24, Math.max(6, value.split('\n').length))}
              spellCheck={false}
              className="mt-3 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 font-mono text-xs leading-relaxed text-[var(--text-primary)] outline-none focus:border-[var(--gold)]"
            />
          </section>
        ))}
      </div>

      <button
        type="button"
        onClick={save}
        disabled={busy}
        className="rounded-full bg-[var(--gold)] px-6 py-2.5 text-sm font-medium text-[#0b0b0b] hover:bg-[var(--gold-light)] disabled:opacity-60"
      >
        {busy ? 'Saving…' : 'Save site copy'}
      </button>
    </div>
  );
}
