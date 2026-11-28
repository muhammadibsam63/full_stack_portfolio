import type { Metadata } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { getContent } from '@/lib/settings';
import { getNavigation } from '@/lib/content';
import { OWNER, SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

export function generateMetadata(): Metadata {
  const content = getContent();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: content.seo.title,
      template: `%s — ${OWNER.brand}`,
    },
    description: content.seo.description,
    applicationName: OWNER.brand,
    authors: [{ name: OWNER.name, url: SITE_URL }],
    creator: OWNER.name,
    keywords: [
      'Muhammad Ibsam',
      'full-stack developer Karachi',
      'Web3 developer',
      'Next.js developer',
      'React developer',
      'blockchain developer Pakistan',
    ],
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      url: SITE_URL,
      siteName: OWNER.brand,
      title: content.seo.title,
      description: content.seo.description,
      images: [{ url: content.seo.ogImage, width: 1200, height: 630, alt: `${OWNER.brand} — ${OWNER.name}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: content.seo.title,
      description: content.seo.description,
      images: [content.seo.ogImage],
    },
    robots: { index: true, follow: true },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const content = getContent();
  const nav = getNavigation('primary');

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: OWNER.name,
    jobTitle: 'Full-Stack Web Developer | Blockchain & Web3 Developer',
    url: SITE_URL,
    email: `mailto:${OWNER.email}`,
    telephone: OWNER.phone,
    address: { '@type': 'PostalAddress', addressLocality: 'Karachi', addressCountry: 'PK' },
    sameAs: [OWNER.github],
    knowsAbout: ['Full-stack development', 'React', 'Next.js', 'Node.js', 'Web3', 'Three.js'],
  };

  return (
    <html lang="en">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded focus:bg-gold focus:px-4 focus:py-2 focus:text-black"
        >
          Skip to content
        </a>
        <SiteHeader nav={nav} brand={OWNER.brand} cta={{ label: "Let's work together", href: '/contact' }} />
        <main id="main">{children}</main>
        <SiteFooter content={content} nav={nav} owner={OWNER} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
