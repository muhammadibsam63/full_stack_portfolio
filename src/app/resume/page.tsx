import Link from 'next/link';
import type { Metadata } from 'next';
import { activeResume, collectResumeSource } from '@/lib/pdf';
import { getMilestones } from '@/lib/content';
import { getContent } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Résumé — Muhammad Ibsam, Full-Stack & Web3 Developer',
  description:
    'On-screen curriculum vitae and a downloadable, ATS-friendly A4 PDF for Muhammad Ibsam: summary, technical skills, selected projects, SMIT training and education.',
  alternates: { canonical: '/resume' },
};

export default async function ResumePage() {
  const content = getContent();
  const source = collectResumeSource();
  const resume = activeResume();
  const training = getMilestones('experience').filter((item) => item.kind !== 'milestone');

  return (
    <div className="section">
      <div className="shell">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Curriculum vitae</p>
            <h1 className="display-2 mt-4">{source.name}</h1>
            <p className="lede mt-3">{source.role}</p>
          </div>
          <div className="flex flex-wrap gap-3 print:hidden">
            <a className="btn btn--gold" href="/api/resume/download" download>
              Download PDF
            </a>
            <a className="btn btn--ghost" href="/api/resume/download?inline=1" target="_blank" rel="noreferrer">
              Open in new tab
            </a>
            <Link className="btn btn--ghost" href="/contact">
              Contact
            </Link>
          </div>
        </div>

        <p className="muted mt-4 text-sm print:hidden">
          {resume
            ? `Active version: ${resume.label} v${resume.version} · ${(resume.size / 1024).toFixed(0)} KB · PDF, A4, selectable text.`
            : 'The PDF is generated from the current content studio data on first request.'}
        </p>

        <article className="resume-sheet mt-10">
          <header className="resume-head">
            <div>
              <h2 className="resume-name">{source.name}</h2>
              <p className="resume-role">{source.role}</p>
            </div>
            <ul className="resume-contact">
              <li>{source.location}</li>
              <li>
                <a href={`tel:${source.phone.replace(/\s/g, '')}`}>{source.phone}</a>
              </li>
              <li>
                <a href={`mailto:${source.email}`}>{source.email}</a>
              </li>
              <li>
                <a href={`https://${source.github.replace(/^https?:\/\//, '')}`} target="_blank" rel="noreferrer">
                  {source.github.replace(/^https?:\/\//, '')}
                </a>
              </li>
            </ul>
          </header>

          <section className="resume-block">
            <h3>Professional summary</h3>
            <p>{source.summary}</p>
          </section>

          <section className="resume-block">
            <h3>Technical skills</h3>
            <dl className="resume-skills">
              {source.skills.map((group) => (
                <div key={group.category}>
                  <dt>{group.category}</dt>
                  <dd>{group.items.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="resume-block">
            <h3>Selected projects</h3>
            <ul className="resume-list">
              {source.projects.map((project) => (
                <li key={project.title}>
                  <strong>{project.title}</strong>
                  {project.technologies.length ? <em> — {project.technologies.join(' · ')}</em> : null}
                  <p>{project.description}</p>
                </li>
              ))}
            </ul>
          </section>

          {training.length ? (
            <section className="resume-block">
              <h3>Training &amp; practical experience</h3>
              <ul className="resume-list">
                {training.map((item) => (
                  <li key={item.id}>
                    <strong>{item.title}</strong>
                    {item.organisation ? <em> — {item.organisation}</em> : null}
                    {item.period ? <span className="resume-period">{item.period}</span> : null}
                    <p>{item.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {source.education.length ? (
            <section className="resume-block">
              <h3>Education</h3>
              <ul className="resume-list">
                {source.education.map((item) => (
                  <li key={item.title}>
                    <strong>{item.title}</strong>
                    <em> — {[item.institution, item.period].filter(Boolean).join(' · ')}</em>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="resume-block">
            <h3>Ongoing technical development</h3>
            <ul className="resume-bullets">
              {source.development.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>

          <footer className="resume-foot">
            <p>{content.footer.tagline}</p>
            <p className="print:hidden">
              Every statement above reflects verified training, real projects or ongoing study — no invented
              employers, titles or metrics.
            </p>
          </footer>
        </article>
      </div>
    </div>
  );
}
