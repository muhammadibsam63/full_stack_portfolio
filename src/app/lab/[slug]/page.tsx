import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { LabRunner } from '@/components/lab-runner';
import { getLabExperiment, getLabExperiments } from '@/lib/content';

export const dynamic = 'force-dynamic';

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const experiment = getLabExperiment(slug);
  if (!experiment) return { title: 'Experiment not found' };
  return {
    title: `${experiment.title} — lab experiment`,
    description: experiment.summary,
    alternates: { canonical: `/lab/${experiment.slug}` },
  };
}

export default async function LabExperimentPage({ params }: { params: Params }) {
  const { slug } = await params;
  const experiment = getLabExperiment(slug);
  if (!experiment) notFound();

  const others = getLabExperiments().filter((item) => item.slug !== experiment.slug).slice(0, 3);

  return (
    <div className="pb-24 pt-28 md:pt-32">
      <div className="shell">
        <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.18em] text-text-secondary">
          <Link href="/lab" className="hover:text-gold">
            Lab
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-gold/80">{experiment.kind}</span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div>
            <h1 className="display-1">{experiment.title}</h1>
            <p className="lede mt-6">{experiment.summary}</p>
          </div>
          <div className="panel p-6">
            <h2 className="text-xs uppercase tracking-[0.2em] text-gold">Implementation</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {experiment.tech.map((tech) => (
                <li key={tech} className="tag">
                  {tech}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-text-secondary">{experiment.description}</p>
          </div>
        </div>

        <div className="mt-12">
          <LabRunner slug={experiment.slug} title={experiment.title} />
        </div>

        <section className="mt-16" aria-labelledby="others-heading">
          <h2 id="others-heading" className="display-3">
            More experiments
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {others.map((item) => (
              <li key={item.id}>
                <Link href={`/lab/${item.slug}`} className="card block h-full p-5">
                  <span className="tag">{item.kind}</span>
                  <span className="mt-3 block font-display text-lg">{item.title}</span>
                  <span className="mt-2 block text-sm text-text-secondary">{item.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
