import Link from 'next/link';
import type { Metadata } from 'next';
import { Reveal } from '@/components/reveal';
import { getLabExperiments } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Lab — eight interactive WebGL, canvas and motion experiments',
  description:
    'An experimental lab of eight browser studies: particle systems, metallic WebGL geometry, orbital mechanics, custom GLSL shaders, 3D typography, motion curves and generative canvas art.',
  alternates: { canonical: '/lab' },
};

export default function LabPage() {
  const experiments = getLabExperiments();

  return (
    <div className="pb-24 pt-28 md:pt-32">
      <div className="shell">
        <p className="eyebrow">Experimental lab</p>
        <h1 className="display-1 mt-5">Studies in motion, light and geometry</h1>
        <p className="lede mt-6 max-w-2xl">
          Eight working experiments rendered live in the browser. Every study exposes its own controls, a reset action, a
          loading state and a reduced-motion path.
        </p>

        <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {experiments.map((experiment, index) => (
            <Reveal as="li" key={experiment.id} delay={index * 50}>
              <Link
                href={`/lab/${experiment.slug}`}
                className="card group flex h-full flex-col overflow-hidden transition-colors hover:border-gold/40"
              >
                <span className="block aspect-[16/10] overflow-hidden border-b border-border">
                  <img
                    src="/artwork/lab-experiment.svg"
                    alt={`Decorative cover for ${experiment.title}`}
                    loading={index < 3 ? 'eager' : 'lazy'}
                    width={1600}
                    height={1000}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </span>
                <span className="flex flex-1 flex-col p-6">
                  <span className="tag w-fit">{experiment.kind}</span>
                  <h2 className="mt-4 font-display text-2xl group-hover:text-gold-light">{experiment.title}</h2>
                  <span className="mt-2 block text-sm leading-relaxed text-text-secondary">{experiment.summary}</span>
                  <span className="mt-auto pt-5 text-xs uppercase tracking-[0.2em] text-gold/80">Open study →</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>

        <div className="panel mt-16 p-8">
          <h2 className="display-3">How these stay reliable</h2>
          <ul className="mt-6 grid gap-4 text-sm text-text-secondary sm:grid-cols-2">
            <li>three.js is loaded on demand, so no 3D payload blocks first paint.</li>
            <li>Every geometry, material, texture and renderer is disposed on unmount.</li>
            <li>GLSL is compiled in a scratch context first; a failure shows a readable fallback.</li>
            <li>WebGL absence and <code className="text-gold">prefers-reduced-motion</code> render a static frame.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
