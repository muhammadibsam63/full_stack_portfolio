'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

const LINKS = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/projects', label: 'Projects' },
  { href: '/admin/skills', label: 'Skills' },
  { href: '/admin/experience', label: 'Experience' },
  { href: '/admin/education', label: 'Education' },
  { href: '/admin/services', label: 'Services' },
  { href: '/admin/lab', label: 'Lab' },
  { href: '/admin/media', label: 'Media' },
  { href: '/admin/resume', label: 'Resume' },
  { href: '/admin/messages', label: 'Messages' },
  { href: '/admin/navigation', label: 'Navigation' },
  { href: '/admin/settings', label: 'Settings' },
  { href: '/admin/activity', label: 'Activity' },
];

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    router.replace('/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[rgba(7,7,7,.92)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          <Link href="/admin" className="text-sm tracking-[0.22em] text-[var(--gold)]">
            IBSAM® STUDIO
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[var(--text-secondary)] sm:inline">
              {user.name} · {user.role}
            </span>
            <Link href="/" className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs hover:border-[var(--gold)]">
              View site
            </Link>
            <button
              type="button"
              onClick={signOut}
              disabled={busy}
              className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs hover:border-[var(--gold)] disabled:opacity-60"
            >
              {busy ? 'Signing out…' : 'Sign out'}
            </button>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="admin-nav"
              onClick={() => setOpen((value) => !value)}
              className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs lg:hidden"
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-8 px-5 py-8">
        <nav
          id="admin-nav"
          aria-label="Studio sections"
          className={`${open ? 'block' : 'hidden'} w-full shrink-0 lg:block lg:w-52`}
        >
          <ul className="space-y-1">
            {LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={`block rounded-lg px-3 py-2 text-sm transition ${
                      active
                        ? 'bg-[var(--surface-elevated)] text-[var(--gold)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
