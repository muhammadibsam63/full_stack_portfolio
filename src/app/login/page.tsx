import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { LoginForm } from '@/components/admin/login-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Studio access',
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect('/admin');

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-md">
        <p className="eyebrow text-[var(--gold)]">IBSAM® TECH</p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl text-[var(--text-primary)]">
          Control studio
        </h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          Private access for the site owner. Sessions are httpOnly, server-verified and expire automatically.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
