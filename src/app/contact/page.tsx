import type { Metadata } from 'next';
import { ContactForm } from '@/components/contact-form';
import { getContent } from '@/lib/settings';
import { OWNER } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact — work with Muhammad Ibsam',
  description:
    'Start a project or conversation with Muhammad Ibsam, full-stack and Web3 developer in Karachi, Pakistan.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  const content = getContent();
  const contact = content.contact;

  return (
    <div className="section">
      <div className="shell">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow">Contact</p>
            <h1 className="display-2 mt-4">{contact.heading}</h1>
            <p className="lede mt-5">{contact.blurb}</p>

            <dl className="mt-10 space-y-6">
              <div>
                <dt className="eyebrow">Email</dt>
                <dd className="mt-1">
                  <a className="link-underline" href={`mailto:${OWNER.email}`}>
                    {OWNER.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="eyebrow">Phone</dt>
                <dd className="mt-1">
                  <a className="link-underline" href={`tel:${OWNER.phone.replace(/\s/g, '')}`}>
                    {OWNER.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="eyebrow">GitHub</dt>
                <dd className="mt-1">
                  <a className="link-underline" href={OWNER.github} target="_blank" rel="noreferrer">
                    {OWNER.github.replace(/^https?:\/\//, '')}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="eyebrow">Based in</dt>
                <dd className="mt-1">{OWNER.location}</dd>
              </div>
            </dl>
          </div>

          <div>
            <ContactForm projectTypes={contact.projectTypes} />
            <p className="help mt-4">
              Messages are stored in the site database and reviewed in the admin studio. Submissions are rate
              limited and spam-filtered server-side.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
