import Link from 'next/link';
import type { SiteContent } from '@/lib/site';
import type { NavItem } from '@/lib/content';

type Props = {
  content: SiteContent;
  nav: NavItem[];
  owner: { name: string; email: string; phone: string; github: string; location: string; brand: string };
};

export function SiteFooter({ content, nav, owner }: Props) {
  return (
    <footer className="site-footer mt-8 border-t border-border bg-[#050505]">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl tracking-[0.14em]">
            IBSAM<span className="text-gold">®</span> TECH
          </p>
          <p className="mt-3 max-w-sm text-sm text-text-secondary">{content.footer.tagline}</p>
          <p className="mt-6 text-xs uppercase tracking-[0.22em] text-text-secondary">{owner.location}</p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-[0.68rem] uppercase tracking-[0.22em] text-text-secondary">Navigate</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {nav.map((item) => (
              <li key={item.id}>
                <Link href={item.href} className="text-text-primary/80 transition-colors hover:text-gold">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-[0.68rem] uppercase tracking-[0.22em] text-text-secondary">Contact</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a href={`mailto:${owner.email}`} className="text-text-primary/80 transition-colors hover:text-gold">
                {owner.email}
              </a>
            </li>
            <li>
              <a href={`tel:${owner.phone.replace(/\s/g, '')}`} className="text-text-primary/80 transition-colors hover:text-gold">
                {owner.phone}
              </a>
            </li>
            <li>
              <a
                href={owner.github}
                target="_blank"
                rel="noreferrer noopener"
                className="text-text-primary/80 transition-colors hover:text-gold"
              >
                GitHub
              </a>
            </li>
            <li>
              <Link href="/contact" className="text-text-primary/80 transition-colors hover:text-gold">
                Start a project
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="shell flex flex-col items-start justify-between gap-3 py-5 text-xs text-text-secondary sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {owner.name}. All rights reserved.
          </p>
          <p className="flex items-center gap-4">
            <span>{content.footer.note}</span>
            <Link href="/login" className="transition-colors hover:text-gold">
              Studio
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
