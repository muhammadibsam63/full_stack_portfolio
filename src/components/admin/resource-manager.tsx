'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import type { FieldDef } from '@/lib/resources';

type Row = Record<string, unknown>;

type Props = {
  resource: {
    key: string;
    label: string;
    titleField: string;
    fields: FieldDef[];
    listFields: string[];
    statusField?: string;
    slugField?: string;
  };
  rows: Row[];
};

const EMPTY: Record<string, unknown> = {};

function displayValue(value: unknown) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  const text = String(value);
  if (text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) return parsed.join(', ');
    } catch {
      /* keep raw text */
    }
  }
  return text.length > 60 ? `${text.slice(0, 60)}…` : text;
}

export function ResourceManager({ resource, rows }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      resource.listFields.some((field) => String(row[field] ?? '').toLowerCase().includes(q)),
    );
  }, [query, rows, resource.listFields]);

  const form = editing ?? (creating ? EMPTY : null);

  function valueFor(field: FieldDef) {
    const raw = form?.[field.name];
    if (field.type === 'list') {
      if (Array.isArray(raw)) return raw.join('\n');
      if (typeof raw === 'string' && raw.startsWith('[')) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed.join('\n');
        } catch {
          /* fall through */
        }
      }
      return raw ? String(raw) : '';
    }
    if (field.type === 'checkbox') return Boolean(raw) ? 'true' : '';
    return raw === null || raw === undefined ? '' : String(raw);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const payload: Record<string, unknown> = {};
    for (const field of resource.fields) {
      if (field.type === 'checkbox') {
        payload[field.name] = data.get(field.name) === 'on';
      } else if (field.type === 'list') {
        payload[field.name] = String(data.get(field.name) ?? '')
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);
      } else {
        payload[field.name] = data.get(field.name);
      }
    }

    setBusy(true);
    setError(null);
    try {
      const isEdit = Boolean(editing?.id);
      const response = await fetch(
        isEdit ? `/api/admin/${resource.key}/${editing!.id}` : `/api/admin/${resource.key}`,
        {
          method: isEdit ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      );
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(body?.error ?? 'Save failed.');
        return;
      }
      setNotice(isEdit ? 'Saved.' : 'Created.');
      setEditing(null);
      setCreating(false);
      router.refresh();
    } catch {
      setError('Network error while saving.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete “${row[resource.titleField]}”? This cannot be undone.`)) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/${resource.key}/${row.id}`, { method: 'DELETE' });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(body?.error ?? 'Delete failed.');
        return;
      }
      setNotice('Deleted.');
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function toggleStatus(row: Row) {
    if (!resource.statusField) return;
    const next = row[resource.statusField] === 'published' ? 'draft' : 'published';
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/${resource.key}/${row.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [resource.statusField]: next }),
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

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl">{resource.label}</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {rows.length} record{rows.length === 1 ? '' : 's'} · published records appear on the public site
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="search">
            Search {resource.label}
          </label>
          <input
            id="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search…"
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm outline-none focus:border-[var(--gold)]"
          />
          <button
            type="button"
            onClick={() => {
              setCreating(true);
              setEditing(null);
              setNotice(null);
            }}
            className="rounded-full bg-[var(--gold)] px-4 py-2 text-sm font-medium text-[#0b0b0b] hover:bg-[var(--gold-light)]"
          >
            New {resource.label.replace(/s$/, '')}
          </button>
        </div>
      </header>

      {notice ? <p className="rounded-lg border border-[var(--gold)]/40 bg-[var(--gold)]/10 px-3 py-2 text-sm">{notice}</p> : null}
      {error ? (
        <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      <div className="overflow-x-auto rounded-2xl border border-[var(--border)]">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead className="bg-[var(--surface-elevated)] text-xs uppercase tracking-[0.14em] text-[var(--text-secondary)]">
            <tr>
              {resource.listFields.map((field) => (
                <th key={field} className="px-4 py-3 font-normal">
                  {field.replace(/_/g, ' ')}
                </th>
              ))}
              <th className="px-4 py-3 font-normal">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={String(row.id)} className="border-t border-[var(--border)] bg-[var(--surface)]">
                {resource.listFields.map((field) => (
                  <td key={field} className="px-4 py-3 text-[var(--text-secondary)]">
                    {field === resource.titleField ? (
                      <span className="text-[var(--text-primary)]">{displayValue(row[field])}</span>
                    ) : (
                      displayValue(row[field])
                    )}
                  </td>
                ))}
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(row);
                        setCreating(false);
                        setNotice(null);
                      }}
                      className="rounded-full border border-[var(--border)] px-3 py-1 text-xs hover:border-[var(--gold)]"
                    >
                      Edit
                    </button>
                    {resource.statusField ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => toggleStatus(row)}
                        className="rounded-full border border-[var(--border)] px-3 py-1 text-xs hover:border-[var(--gold)] disabled:opacity-50"
                      >
                        {row[resource.statusField] === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => remove(row)}
                      className="rounded-full border border-red-500/40 px-3 py-1 text-xs text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={resource.listFields.length + 1} className="px-4 py-10 text-center text-[var(--text-secondary)]">
                  No records match this view.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {form ? (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-xl">
              {editing?.id ? `Edit ${resource.label.replace(/s$/, '')}` : `New ${resource.label.replace(/s$/, '')}`}
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setCreating(false);
                setError(null);
              }}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Close
            </button>
          </div>

          <form onSubmit={submit} className="mt-5 grid gap-4 md:grid-cols-2">
            {resource.fields.map((field) => {
              const id = `field-${field.name}`;
              const wide = field.type === 'textarea' || field.type === 'list';
              return (
                <div key={field.name} className={wide ? 'md:col-span-2' : ''}>
                  <label htmlFor={id} className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                    {field.label}
                    {field.required ? <span className="text-[var(--gold)]"> *</span> : null}
                  </label>

                  {field.type === 'textarea' || field.type === 'list' ? (
                    <textarea
                      id={id}
                      name={field.name}
                      defaultValue={valueFor(field)}
                      rows={field.rows ?? (field.type === 'list' ? 4 : 5)}
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm outline-none focus:border-[var(--gold)]"
                    />
                  ) : field.type === 'select' ? (
                    <select
                      id={id}
                      name={field.name}
                      defaultValue={valueFor(field)}
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm outline-none focus:border-[var(--gold)]"
                    >
                      {(field.options ?? []).map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'checkbox' ? (
                    <input
                      id={id}
                      name={field.name}
                      type="checkbox"
                      defaultChecked={Boolean(form?.[field.name])}
                      className="h-5 w-5 accent-[var(--gold)]"
                    />
                  ) : (
                    <input
                      id={id}
                      name={field.name}
                      type={field.type === 'number' ? 'number' : 'text'}
                      defaultValue={valueFor(field)}
                      placeholder={field.placeholder}
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm outline-none focus:border-[var(--gold)]"
                    />
                  )}

                  {field.help ? <p className="mt-1 text-xs text-[var(--text-secondary)]">{field.help}</p> : null}
                </div>
              );
            })}

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={busy}
                className="rounded-full bg-[var(--gold)] px-6 py-2.5 text-sm font-medium text-[#0b0b0b] hover:bg-[var(--gold-light)] disabled:opacity-60"
              >
                {busy ? 'Saving…' : editing?.id ? 'Save changes' : 'Create'}
              </button>
            </div>
          </form>
        </section>
      ) : null}
    </div>
  );
}
