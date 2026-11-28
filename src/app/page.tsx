import Link from 'next/link';
import { HeroScene } from '@/components/hero-scene';
import { HeroMotion, StatementReveal } from '@/components/motion';
import { ProjectCard } from '@/components/project-card';
import { Reveal } from '@/components/reveal';
import { SectionHeading } from '@/components/section-heading';
import { TechUniverse } from '@/components/tech-universe';
import { getLabExperiments, getMilestones, getProjects, getServices, getSkills } from '@/lib/content';
import { getContent } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const content = getContent();
  const featured = getProjects({ featuredOnly: true, limit: 3 });
  const projects = featured.length > 0 ? featured : getProjects({ limit: 3 });
  const skills = getSkills();
  const experience = getMilestones('experience');
  const education = getMilestones('education');
  const services = getServices();
  const experiments = getLabExperiments().slice(0, 4);

  return (
    <>
      {/* ---------------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden" aria-labelledby="hero-heading">
        <div className="shell grid items-center gap-14 pb-20 pt-28 md:pt-36 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 lg:pb-28">
          <HeroMotion>
            <div>
              <p data-hero-item className="eyebrow flex flex-wrap items-center gap-3">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                {content.hero.eyebrow}
              </p>
              <h1 data-hero-item id="hero-heading" className="display-1 mt-7">
                {content.hero.headline}
              </h1>
              <p data-hero-item className="mt-5 font-display text-xl tracking-wide text-gold-light/90 sm:text-2xl">
                {content.hero.subhead}
              </p>
              <div data-hero-line className="mt-8 h-px w-40 bg-gradient-to-r from-gold to-transparent" aria-hidden="true" />
              <p data-hero-item className="lede mt-8 max-w-xl">
                {content.hero.intro}
              </p>
              <div data-hero-item className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href={content.hero.primary.href} className="btn btn--gold">
                  {content.hero.primary.label}
                  <span aria-hidden="true">→</span>
                </Link>
                <a href={content.hero.secondary.href} className="btn btn--ghost" download>
                  {content.hero.secondary.label}
                </a>
              </div>
              <p data-hero-item className="mt-8 text-xs uppercase tracking-[0.22em] text-text-secondary">
                {content.site.status} · {content.site.location}
              </p>
            </div>
          </HeroMotion>

          <div className="relative order-first lg:order-none">
            <div className="media-frame mx-auto aspect-square w-full max-w-[540px]">
              <HeroScene />
            </div>
            <p className="mt-4 text-center text-[0.62rem] uppercase tracking-[0.24em] text-text-secondary/70">
              Metallic geometry · particle field · WebGL
            </p>
          </div>
        </div>
        <div className="shell pb-12">
          <a href="#statement" className="inline-flex items-center gap-3 text-[0.66rem] uppercase tracking-[0.24em] text-text-secondary hover:text-gold">
            <span className="inline-block h-8 w-px bg-gold/50" aria-hidden="true" />
            Scroll to explore
          </a>
        </div>
      </section>

      {/* ----------------------------------------------------------- Statement */}
      <section id="statement" className="section hairline-top" aria-labelledby="statement-heading">
        <div className="shell grid gap-10 lg:grid-cols-[1fr_0.85fr] lg:items-end">
          <div>
            <p className="eyebrow">{content.statement.eyebrow}</p>
            <h2 id="statement-heading" className="display-2 mt-6 gold-text">
              <StatementReveal lines={content.statement.lines} />
            </h2>
          </div>
          <p className="lede lg:pb-3">{content.statement.body}</p>
        </div>
      </section>

      {/* ------------------------------------------------------------ Featured */}
      <section className="section hairline-top" aria-labelledby="featured-heading">
        <div className="shell">
          <SectionHeading
            eyebrow="Selected work"
            title={<span id="featured-heading">Featured projects</span>}
            lede="Case studies from the work in this repository — the platform you are reading, its 3D lab and its control studio."
            action={
              <Link href="/projects" className="btn btn--ghost btn--sm">
                All projects →
              </Link>
            }
          />
          {projects.length === 0 ? (
            <p className="mt-10 muted">No projects published yet. Add one in the admin studio.</p>
          ) : (
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => (
                <Reveal as="li" key={project.id} delay={index * 70}>
                  <ProjectCard project={project} priority={index === 0} />
                </Reveal>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* --------------------------------------------------------------- About */}
      <section className="section hairline-top" aria-labelledby="about-heading">
        <div className="shell grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <Reveal>
            <div className="media-frame aspect-[4/5] max-w-[420px]">
              <img
                src="/media/portrait.jpg"
                alt="Portrait supplied by Muhammad Ibsam"
                width={1200}
                height={1600}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={90}>
            <p className="eyebrow">About</p>
            <h2 id="about-heading" className="display-3 mt-5">
              {content.about.heading}
            </h2>
            <p className="lede mt-6">{content.about.intro}</p>
            <p className="mt-4 text-sm leading-relaxed text-text-secondary">{content.about.paragraphs[0]}</p>
            <blockquote className="mt-8 border-l border-gold/40 pl-5 font-display text-xl italic text-text-primary/90">
              “{content.about.philosophy}”
            </blockquote>
            <Link href="/about" className="btn btn--ghost mt-8">
              Read the full profile
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------ Tech universe */}
      <section className="section hairline-top" aria-labelledby="tech-heading">
        <div className="shell">
          <SectionHeading
            eyebrow="Capability map"
            title={<span id="tech-heading">Technology universe</span>}
            lede="Filter the stack by discipline. Every entry maps to work in this repository or training the owner has completed."
          />
          <div className="panel mt-10 p-6 sm:p-8">
            <TechUniverse skills={skills} />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- Journey */}
      <section className="section hairline-top" aria-labelledby="journey-heading">
        <div className="shell">
          <SectionHeading
            eyebrow="Career journey"
            title={<span id="journey-heading">Training, collaboration, practice</span>}
            lede="Education and training that is documented — no invented employers or job titles."
          />
          <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...education, ...experience].map((milestone, index) => (
              <Reveal as="li" key={`${milestone.kind}-${milestone.id}`} delay={index * 60}>
                <div className="card h-full p-6">
                  <p className="eyebrow">{milestone.kind === 'education' ? 'Education' : 'Experience'}</p>
                  <h3 className="mt-3 font-display text-2xl">{milestone.title}</h3>
                  <p className="mt-1 text-sm text-gold-light/80">{milestone.organisation}</p>
                  {milestone.period && <p className="mt-1 text-xs uppercase tracking-[0.16em] text-text-secondary">{milestone.period}</p>}
                  <p className="mt-4 text-sm leading-relaxed text-text-secondary">{milestone.description}</p>
                </div>
              </Reveal>
            ))}
          </ol>
          <Link href="/experience" className="btn btn--ghost btn--sm mt-10">
            Full timeline →
          </Link>
        </div>
      </section>

      {/* ------------------------------------------------------------ Services */}
      <section className="section hairline-top" aria-labelledby="services-heading">
        <div className="shell">
          <SectionHeading
            eyebrow="Services"
            title={<span id="services-heading">What I build</span>}
            lede="Engagements grounded in the stack and scope I actually work in."
            action={
              <Link href="/services" className="btn btn--ghost btn--sm">
                All services →
              </Link>
            }
          />
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 6).map((service, index) => (
              <Reveal as="li" key={service.id} delay={index * 55}>
                <div className="card h-full p-6">
                  <h3 className="font-display text-xl">{service.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-text-secondary">{service.summary}</p>
                  <Link href="/services" className="link-underline mt-5 inline-block text-xs uppercase tracking-[0.2em] text-gold">
                    {service.ctaLabel}
                  </Link>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ----------------------------------------------------------------- Lab */}
      <section className="section hairline-top" aria-labelledby="lab-heading">
        <div className="shell">
          <SectionHeading
            eyebrow="Experimental lab"
            title={<span id="lab-heading">Eight interactive experiments</span>}
            lede="Real WebGL and motion studies running in the browser — each with controls, reset and reduced-motion support."
            action={
              <Link href="/lab" className="btn btn--ghost btn--sm">
                Enter the lab →
              </Link>
            }
          />
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {experiments.map((experiment, index) => (
              <Reveal as="li" key={experiment.id} delay={index * 60}>
                <Link href={`/lab/${experiment.slug}`} className="card group flex h-full flex-col p-6">
                  <span className="tag w-fit">{experiment.kind}</span>
                  <h3 className="mt-4 font-display text-xl group-hover:text-gold-light">{experiment.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">{experiment.summary}</p>
                  <span className="mt-auto pt-5 text-xs uppercase tracking-[0.2em] text-gold/80">Open experiment →</span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------------- Contact */}
      <section className="section hairline-top" aria-labelledby="contact-heading">
        <div className="shell">
          <div className="panel relative overflow-hidden p-8 sm:p-12">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />
            <p className="eyebrow">Contact</p>
            <h2 id="contact-heading" className="display-2 mt-5 max-w-2xl">
              {content.contact.heading}
            </h2>
            <p className="lede mt-6 max-w-xl">{content.contact.blurb}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact" className="btn btn--gold">
                Start a conversation
              </Link>
              <a href={`mailto:${content.site.email}`} className="btn btn--ghost">
                {content.site.email}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
