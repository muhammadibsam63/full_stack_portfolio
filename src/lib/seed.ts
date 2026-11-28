import type Database from 'better-sqlite3';
import { DEFAULT_CONTENT, NAVIGATION_SEED } from './site';
import { hashPassword } from './auth';

const SEED_VERSION = '1';

type SeedDb = Database.Database;

function isEmpty(db: SeedDb, table: string): boolean {
  const row = db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get() as { c: number };
  return row.c === 0;
}

function seedSettings(db: SeedDb) {
  const insert = db.prepare('INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)');
  for (const [key, value] of Object.entries(DEFAULT_CONTENT)) {
    insert.run(key, JSON.stringify(value));
  }
}

function seedNavigation(db: SeedDb) {
  if (!isEmpty(db, 'navigation_items')) return;
  const insert = db.prepare(
    'INSERT INTO navigation_items (label, href, placement, display_order, status) VALUES (?, ?, ?, ?, ?)',
  );
  for (const item of NAVIGATION_SEED) {
    insert.run(item.label, item.href, item.placement, item.display_order, 'published');
  }
}

function seedProjects(db: SeedDb) {
  if (!isEmpty(db, 'projects')) return;
  const insert = db.prepare(`
    INSERT INTO projects (title, slug, category, short_description, full_description, purpose, problem, solution,
      architecture, process, learnings, features, technologies, thumbnail, gallery, live_url, repo_url, role, year,
      featured, display_order, status, seo_title, seo_description, published_at)
    VALUES (@title, @slug, @category, @short_description, @full_description, @purpose, @problem, @solution,
      @architecture, @process, @learnings, @features, @technologies, @thumbnail, @gallery, @live_url, @repo_url, @role, @year,
      @featured, @display_order, @status, @seo_title, @seo_description, datetime('now'))
  `);

  // These four case studies describe artifacts that exist in this repository.
  // No client work, metrics, employers or awards are invented.
  const projects = [
    {
      title: 'IBSAM® TECH Developer Platform',
      slug: 'ibsam-tech-platform',
      category: 'Full-Stack',
      short_description:
        'A content-managed personal platform: cinematic WebGL front end, editorial design system and a secure admin studio, all on a server-rendered SQLite data layer.',
      full_description:
        'This platform is the product. Public pages are server-rendered from a SQLite data layer, styled by a token-driven Tailwind design system, and animated with GSAP and Three.js. Behind the scenes an authenticated control studio manages projects, case studies, skills, services, lab experiments, media, the CV and incoming messages.',
      purpose:
        'Most portfolios are a fixed set of hand-written pages. The goal here was the opposite: make every piece of public content database-driven so the site can grow — new case studies, new services, an updated CV — without redeploying code.',
      problem:
        'A developer portfolio has to communicate engineering depth, but the usual options are a generic template or a static page with no content model. Both fail the moment the work changes, and neither demonstrates the database, authentication and API design the portfolio is supposed to prove.',
      solution:
        'One content model, one design system, one authenticated control studio. Every entity has a schema, validation, a CMS surface and a public rendering path. Drafts stay private until published, and the CV is generated from the same records that drive the resume page.',
      architecture:
        'Next.js App Router with route groups: a public site group, a setup/login flow and a protected admin group. Requests flow from React Server Components into content queries (src/lib/content.ts) over a better-sqlite3 connection with WAL mode. Mutations go through typed JSON API routes that verify the session cookie, check request origin, validate input with Zod and write an activity log entry. Media and resume files live outside the web root and are streamed through guarded API routes.',
      process:
        'Schema first, then the design tokens, then the public pages, then the CMS surfaces, then the motion layer. Each stage was exercised through the app itself before moving on, and the 3D layer was built with a reduced-motion and no-WebGL fallback from the start.',
      learnings:
        'Designing the content model before the interface removed almost all rework. Keeping three.js scenes out of the initial bundle, and disposing every geometry, material and renderer on unmount, is what keeps a cinematic page from becoming a memory leak.',
      features: [
        'Server-rendered public site with database-driven content',
        'Typed content API with Zod validation and consistent error envelopes',
        'Secure session authentication (scrypt hashing, HttpOnly cookies)',
        'Admin studio with CRUD for every entity and an activity log',
        'Editorial design system with tokens, focus states and reduced-motion support',
        'Generated A4 resume built from live CMS records',
      ],
      technologies: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'SQLite', 'Three.js', 'GSAP', 'Node.js'],
      thumbnail: '/artwork/home.png',
      gallery: ['/artwork/home.png', '/artwork/projects.png', '/artwork/project-detail.png', '/artwork/admin.png'],
      live_url: '',
      repo_url: '',
      role: 'Design, engineering and content',
      year: '2026',
      featured: 1,
      display_order: 10,
      status: 'published',
      seo_title: 'IBSAM® TECH Developer Platform — full-stack case study',
      seo_description:
        'How the IBSAM® TECH platform was built: Next.js App Router, SQLite content model, secure admin studio, Three.js and GSAP motion layer.',
    },
    {
      title: 'WebGL Lab Suite',
      slug: 'webgl-lab-suite',
      category: '3D / Interactive',
      short_description:
        'Eight self-contained browser experiments — particle fields, liquid metal shaders, orbital motion, live GLSL editing and CSS 3D — each with real controls and a graceful fallback.',
      full_description:
        'The lab is a set of eight interactive experiments that run in the browser. Each one is a real renderer: a three.js scene, a fullscreen shader pass or a CSS 3D composition. Every experiment exposes live controls, a reset action, loading and error states, and degrades to a static composition when WebGL is unavailable or the visitor prefers reduced motion.',
      purpose:
        'To understand the browser as a rendering medium rather than a document viewer, and to build a place where shader and motion experiments can live publicly instead of in unused local folders.',
      problem:
        'Interactive graphics are usually shipped as video files or screenshots, which proves nothing about the implementation and cannot be inspected. They also tend to break on low-end devices, with expensive particle counts and no cleanup between route changes.',
      solution:
        'A shared rendering harness owns the renderer, animation frame loop, resize observer and disposal. Each experiment only describes its scene. A capability check runs before the renderer is created, so unsupported devices receive an art-directed static panel instead of a blank canvas.',
      architecture:
        'A single client harness (src/components/lab/lab-stage.tsx) creates the WebGLRenderer, camera and clock, then hands a scene context to an experiment factory. Experiments register update callbacks and their own controls. Dynamic imports keep three.js out of the initial HTML, and unmounting calls renderer.dispose(), disposes geometries and materials and cancels the animation frame.',
      process:
        'Start with the smallest possible scene, prove the render loop and disposal, then add one experiment at a time — particles, then shader passes, then instanced orbital motion, then the live shader editor.',
      learnings:
        'Shader compile errors must be surfaced as visible state, not just a console warning: the live editor shows the compiler log inline and refuses to swap a broken program. Disposal is not optional — an undisposed renderer leaks GPU memory on every navigation.',
      features: [
        'Shared three.js harness with a single animation loop',
        'Fullscreen GLSL pass with live source editing and compile diagnostics',
        'Instanced orbital system with adjustable density',
        'CSS 3D composition that needs no GPU context',
        'Reduced-motion and no-WebGL static fallbacks',
        'Per-experiment reset and control panel',
      ],
      technologies: ['Three.js', 'GLSL', 'React', 'TypeScript', 'GSAP', 'CSS 3D'],
      thumbnail: '/artwork/lab.png',
      gallery: ['/artwork/lab.png', '/artwork/lab-experiment.png'],
      live_url: '',
      repo_url: '',
      role: 'Design and engineering',
      year: '2026',
      featured: 1,
      display_order: 20,
      status: 'published',
      seo_title: 'Eight WebGL experiments — IBSAM® TECH Lab',
      seo_description:
        'A WebGL lab built with three.js: particle dimensions, liquid metal shaders, orbital systems, a live GLSL editor and CSS 3D.',
    },
    {
      title: 'Admin Control Studio',
      slug: 'admin-control-studio',
      category: 'Full-Stack',
      short_description:
        'A protected CMS covering projects, case studies, skills, services, media, the CV and incoming messages — with drafts, publishing and an audit trail.',
      full_description:
        'The control studio is the operational half of the platform. It manages fourteen content types through a shared resource layer: one registry defines each entity, its fields and its validation, and one interface renders the list, the form and the publish state for all of them.',
      purpose:
        'Editing a portfolio should not require a code editor or a redeploy. The studio turns every public section into data the owner can maintain in a browser.',
      problem:
        'Hand-rolled admin panels repeat the same table, form and validation logic for every entity, which is where inconsistencies and security gaps appear: missing authorization checks on one route, missing validation on another.',
      solution:
        'A declarative resource registry plus a single protected API pair (list/create and update/delete) that resolves the table and fields from that registry. Authorization, origin checks, coercion and logging happen once, in one place.',
      architecture:
        'src/lib/resources.ts declares each resource (table, fields, types, defaults). Two route handlers under /api/admin/[resource] serve every entity. Every mutation requires a valid session, validates against the resource definition, writes an activity log entry and normalises output through a consistent { ok, data } envelope.',
      process:
        'Model the resources as data first, generate the admin surface from that data, then harden: origin checks, session verification, input coercion and audit logging.',
      learnings:
        'Declarative admin surfaces remove entire classes of drift, but they need an escape hatch: projects and resumes required bespoke handling for slugs, galleries and file uploads, so those sit alongside the generic layer instead of bending it.',
      features: [
        'Dashboard with content, message and resume statistics',
        'Draft, publish and unpublish transitions',
        'Slug generation with uniqueness enforcement',
        'Media library with alt text and captions',
        'Resume upload, replacement and activation',
        'Activity log for every mutation',
      ],
      technologies: ['Next.js', 'React', 'TypeScript', 'SQLite', 'Zod', 'Node.js'],
      thumbnail: '/artwork/admin.png',
      gallery: ['/artwork/admin.png'],
      live_url: '',
      repo_url: '',
      role: 'Architecture and engineering',
      year: '2026',
      featured: 0,
      display_order: 30,
      status: 'published',
      seo_title: 'Admin Control Studio — secure CMS case study',
      seo_description:
        'A declarative, session-protected CMS for a Next.js + SQLite platform, with drafts, media, CV management and an audit trail.',
    },
    {
      title: 'Editorial Gold Design System',
      slug: 'editorial-gold-design-system',
      category: 'Frontend',
      short_description:
        'An obsidian-and-champagne design language: type scale, spacing rhythm, focus states and motion tokens that keep every page of the platform visually coherent.',
      full_description:
        'The design system behind IBSAM® TECH. Obsidian surfaces, champagne gold accents and an editorial type hierarchy, expressed as CSS custom properties and Tailwind tokens so the public site and the admin studio share one visual language.',
      purpose:
        'To make a multi-page platform look art-directed rather than assembled, without a heavy component library or a design tool round-trip.',
      problem:
        'Portfolio sites tend to fragment: each new section invents its own spacing, radius and accent colour until the whole thing reads as a template. Accessibility usually suffers first, with focus states and contrast treated as an afterthought.',
      solution:
        'A small, enforced token set: seven colour variables, a typographic scale, a spacing rhythm and a handful of composable classes for surfaces, buttons, fields and focus rings. Motion is tokenised too, so reduced-motion can switch it off globally.',
      architecture:
        'Design tokens live as CSS custom properties in globals.css and are mapped into the Tailwind theme. Component classes are composed from those tokens, so a change to the gold or the surface colour propagates everywhere, including admin.',
      process:
        'Tokens, then type, then surfaces, then interactive states, then motion — checked at 360px, 768px, 1024px and 1920px before any page content was added.',
      learnings:
        'A visible focus ring and a comfortable line length do more for the perceived quality of a page than any animation. Motion should be the last layer, not the first.',
      features: [
        'Tokenised colour, type, spacing and motion',
        'Accessible focus and hover states',
        'Editorial type scale with fluid headings',
        'Reusable surface, button, field and badge classes',
        'Reduced-motion aware animation tokens',
      ],
      technologies: ['CSS', 'Tailwind CSS', 'TypeScript', 'Design Tokens'],
      thumbnail: '/artwork/design-system.png',
      gallery: ['/artwork/design-system.png', '/artwork/home.png'],
      live_url: '',
      repo_url: '',
      role: 'Creative direction and front-end',
      year: '2026',
      featured: 0,
      display_order: 40,
      status: 'published',
      seo_title: 'Editorial Gold design system — obsidian and champagne',
      seo_description:
        'The token-driven obsidian and champagne-gold design system powering the IBSAM® TECH platform.',
    },
  ];

  for (const project of projects) {
    insert.run({
      ...project,
      features: JSON.stringify(project.features),
      technologies: JSON.stringify(project.technologies),
      gallery: JSON.stringify(project.gallery),
      live_url: project.live_url || null,
      repo_url: project.repo_url || null,
    });
  }
}

function seedSkills(db: SeedDb) {
  if (!isEmpty(db, 'skills')) return;
  const insert = db.prepare(
    'INSERT INTO skills (name, category, level_label, description, display_order, status) VALUES (?, ?, ?, ?, ?, ?)',
  );
  const skills: Array<[string, string, string, string]> = [
    ['HTML5', 'Frontend', 'Core', 'Semantic, accessible document structure.'],
    ['CSS3', 'Frontend', 'Core', 'Layout, responsive systems and custom-property theming.'],
    ['JavaScript (ES2022)', 'Frontend', 'Core', 'Modern syntax, async patterns and DOM APIs.'],
    ['React', 'Frontend', 'Project experience', 'Component architecture, hooks and state flow.'],
    ['Next.js', 'Frontend', 'Project experience', 'App Router, server components and route handlers.'],
    ['Tailwind CSS', 'Frontend', 'Project experience', 'Token-driven utility styling and design systems.'],
    ['Responsive design', 'Frontend', 'Core', 'Fluid layouts from 360px to large desktop.'],
    ['Node.js', 'Backend', 'Project experience', 'Server-side JavaScript, file handling and APIs.'],
    ['REST API design', 'Backend', 'Project experience', 'Typed endpoints, validation and error envelopes.'],
    ['Server rendering', 'Backend', 'Project experience', 'Data-driven pages rendered on the server.'],
    ['SQL', 'Database', 'Project experience', 'Schema design, joins, indexes and migrations.'],
    ['SQLite', 'Database', 'Project experience', 'Embedded relational storage with WAL mode.'],
    ['Solidity', 'Blockchain / Web3', 'Working knowledge', 'Contract structure and on-chain data basics.'],
    ['Web3 fundamentals', 'Blockchain / Web3', 'Working knowledge', 'Wallets, transactions and dApp architecture.'],
    ['Three.js', 'Creative Development', 'Working knowledge', 'Scenes, shaders and render-loop management.'],
    ['GLSL', 'Creative Development', 'Working knowledge', 'Fragment shaders and procedural materials.'],
    ['GSAP', 'Creative Development', 'Working knowledge', 'Timelines, ScrollTrigger and cleanup.'],
    ['Git', 'Tools', 'Core', 'Branching, history and collaborative workflows.'],
    ['GitHub', 'Tools', 'Core', 'Repositories, reviews and project delivery.'],
    ['Linux / CLI', 'Tools', 'Working knowledge', 'Shell navigation, scripting and tooling.'],
  ];
  skills.forEach(([name, category, level, description], index) => {
    insert.run(name, category, level, description, (index + 1) * 10, 'published');
  });
}

function seedExperience(db: SeedDb) {
  if (!isEmpty(db, 'experience')) return;
  const insert = db.prepare(`
    INSERT INTO experience (title, organisation, kind, location, period, description, highlights, display_order, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const items = [
    {
      title: 'Web & App Development Training',
      organisation: 'Saylani Mass IT Training (SMIT)',
      kind: 'training',
      location: 'Karachi, Pakistan',
      period: '',
      description:
        'Structured training in web and application development: front-end fundamentals, responsive layout, JavaScript and component-driven interfaces, with project work assessed throughout the course.',
      highlights: ['Front-end fundamentals', 'Responsive layout systems', 'Project-based assessment'],
      order: 10,
    },
    {
      title: 'Hackathon Participant',
      organisation: 'Hackathon collaboration',
      kind: 'hackathon',
      location: '',
      period: '',
      description:
        'Took part in hackathon builds working against a deadline in a small team: scoping, splitting the front end, integrating quickly and presenting a working result rather than a slide deck.',
      highlights: ['Rapid prototyping', 'Team collaboration under deadline', 'Live demo delivery'],
      order: 20,
    },
    {
      title: 'Self-directed engineering practice',
      organisation: 'Independent',
      kind: 'milestone',
      location: 'Karachi, Pakistan',
      period: 'Ongoing',
      description:
        'Continuous building outside coursework: full-stack applications, a content-managed platform and a WebGL experiment suite, each shipped and maintained rather than left as a tutorial exercise.',
      highlights: ['Full-stack applications', 'Interactive 3D on the web', 'Content-managed products'],
      order: 30,
    },
  ];
  for (const item of items) {
    insert.run(
      item.title,
      item.organisation,
      item.kind,
      item.location,
      item.period || null,
      item.description,
      JSON.stringify(item.highlights),
      item.order,
      'published',
    );
  }
}

function seedServices(db: SeedDb) {
  if (!isEmpty(db, 'services')) return;
  const insert = db.prepare(`
    INSERT INTO services (title, slug, summary, description, deliverables, cta_label, display_order, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const services = [
    {
      title: 'Custom websites',
      slug: 'custom-websites',
      summary: 'Art-directed, fast, responsive sites built around your content — not a purchased template.',
      description:
        'Design and build of a complete website: structure, visual language, responsive behaviour, content modelling and deployment. Built to be maintained, with a clear content model from the first commit.',
      deliverables: ['Design direction and page system', 'Responsive build', 'Content structure', 'Deployment setup'],
    },
    {
      title: 'Frontend engineering',
      slug: 'frontend-engineering',
      summary: 'Component architecture, design systems and interaction craft in React and Next.js.',
      description:
        'Turning a design or an idea into a maintainable front end: reusable components, accessible states, sensible data flow and motion that supports the interface instead of competing with it.',
      deliverables: ['Component library', 'Design tokens', 'Accessible interactions', 'Performance pass'],
    },
    {
      title: 'Backend development',
      slug: 'backend-development',
      summary: 'APIs, authentication and data models that hold up under real content.',
      description:
        'Server-side work: schema design, typed API endpoints, validation, session authentication and authorisation. Built so the data model can grow without a rewrite.',
      deliverables: ['Data model and schema', 'REST endpoints', 'Authentication and roles', 'Validation and error handling'],
    },
    {
      title: 'Responsive applications',
      slug: 'responsive-applications',
      summary: 'One application that works properly from a 360px phone to a wide desktop.',
      description:
        'Full application builds with layouts verified at each breakpoint: no horizontal overflow, no clipped headings, touch targets that respect the thumb, and navigation that works without a mouse.',
      deliverables: ['Mobile-first layout system', 'Breakpoint verification', 'Touch and keyboard support', 'Cross-device testing'],
    },
    {
      title: 'E-commerce',
      slug: 'e-commerce',
      summary: 'Product catalogues, carts and checkout flows with a clear, reliable data model.',
      description:
        'Storefront engineering: catalogue structure, product media, cart state, checkout integration and an admin surface for managing products and orders.',
      deliverables: ['Catalogue and product model', 'Cart and checkout flow', 'Payment integration', 'Order administration'],
    },
    {
      title: 'API integration',
      slug: 'api-integration',
      summary: 'Connecting your product to the services it depends on — securely and observably.',
      description:
        'Integration of third-party and internal APIs: authentication, request shaping, error handling, retries and server-side proxying so credentials never reach the browser.',
      deliverables: ['Integration layer', 'Server-side secret handling', 'Error and retry strategy', 'Documentation'],
    },
    {
      title: 'Blockchain / Web3',
      slug: 'blockchain-web3',
      summary: 'On-chain aware interfaces and smart-contract integration where the work calls for it.',
      description:
        'Web3 interface and integration work: wallet connection flows, reading on-chain state, transaction feedback and contract-aware UI. Scoped honestly — where a requirement is outside my verified experience I will say so before starting.',
      deliverables: ['Wallet connection flow', 'Contract read/write integration', 'Transaction state UI', 'Security review of client flows'],
    },
  ];
  services.forEach((service, index) => {
    insert.run(
      service.title,
      service.slug,
      service.summary,
      service.description,
      JSON.stringify(service.deliverables),
      'Start a project',
      (index + 1) * 10,
      'published',
    );
  });
}

function seedLab(db: SeedDb) {
  if (!isEmpty(db, 'lab_experiments')) return;
  const insert = db.prepare(`
    INSERT INTO lab_experiments (title, slug, summary, description, kind, accent, tech, display_order, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const experiments = [
    {
      title: 'Particle Dimension',
      slug: 'particle-dimension',
      summary: 'A twenty-thousand point field that reacts to the pointer and breathes with time.',
      description:
        'A GPU-friendly point cloud staged inside a rotating volume. Density, spread and drift are adjustable; the camera answers to the pointer with damped motion.',
      kind: 'particles',
      accent: '#d6ad55',
      tech: ['Three.js', 'BufferGeometry', 'Points'],
    },
    {
      title: 'Liquid Metallic World',
      slug: 'liquid-metallic-world',
      summary: 'A fullscreen fragment shader that folds noise into polished champagne metal.',
      description:
        'Domain-warped fractal noise drives the surface normal, then a two-light metallic shading model turns it into flowing gold. Time, warp and sheen respond to the controls.',
      kind: 'liquid',
      accent: '#f4d58a',
      tech: ['GLSL', 'Three.js', 'Shaders'],
    },
    {
      title: 'Orbital Engine',
      slug: 'orbital-engine',
      summary: 'Instanced bodies on elliptical paths with adjustable speed and separation.',
      description:
        'An instanced draw call renders dozens of orbiting bodies around a luminous core. Orbit radius, angular speed and body scale are live parameters, with no per-body draw overhead.',
      kind: 'orbital',
      accent: '#947039',
      tech: ['Three.js', 'InstancedMesh', 'Math'],
    },
    {
      title: 'Shader Playground',
      slug: 'shader-playground',
      summary: 'Edit a fragment shader in the browser and compile it against the live canvas.',
      description:
        'A live GLSL editor with a real compiler. Press compile to build the program against the running canvas; on failure the compiler log appears inline and the previous program keeps rendering.',
      kind: 'shader',
      accent: '#d6ad55',
      tech: ['GLSL', 'WebGL', 'Editor'],
    },
    {
      title: '3D Typography Studio',
      slug: '3d-typography-studio',
      summary: 'Metallic type on textured planes, lit and rotated in real space.',
      description:
        'Type rendered to a canvas texture and wrapped onto rotating planes, lit with a warm key light and a cool rim. Adjust rotation speed, depth and spacing to compose a title.',
      kind: 'typography',
      accent: '#f4d58a',
      tech: ['Three.js', 'CanvasTexture', 'Type'],
    },
    {
      title: 'Motion Lab',
      slug: 'motion-lab',
      summary: 'A GSAP timeline driving staggered motion with full lifecycle cleanup.',
      description:
        'A timeline choreographs a stack of panels with eased stagger. Replay, speed and easing are adjustable, and the timeline is reverted when the experiment unmounts.',
      kind: 'motion',
      accent: '#d6ad55',
      tech: ['GSAP', 'Timeline', 'Cleanup'],
    },
    {
      title: 'Creative CSS Dimension',
      slug: 'creative-css-dimension',
      summary: 'A CSS 3D composition that needs no GPU context at all.',
      description:
        'A rotating cube built from transformed faces, with a gold wireframe and depth-aware shading. It renders even where WebGL is unavailable, and respects reduced motion.',
      kind: 'css-dimension',
      accent: '#947039',
      tech: ['CSS 3D', 'Transforms', 'No WebGL'],
    },
    {
      title: 'Visual Playground',
      slug: 'visual-playground',
      summary: 'A wave grid of instanced cells you can tilt, compress and recolour.',
      description:
        'A grid of instanced cells animated by a travelling sine field. Amplitude, frequency and cell size are adjustable, with wireframe and fill modes for inspecting the geometry.',
      kind: 'playground',
      accent: '#d6ad55',
      tech: ['Three.js', 'Instancing', 'Sine field'],
    },
  ];
  experiments.forEach((experiment, index) => {
    insert.run(
      experiment.title,
      experiment.slug,
      experiment.summary,
      experiment.description,
      experiment.kind,
      experiment.accent,
      JSON.stringify(experiment.tech),
      (index + 1) * 10,
      'published',
    );
  });
}

function seedAdmin(db: SeedDb) {
  if (!isEmpty(db, 'admin_users')) return;
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!email || !password || password.length < 10) return;
  db.prepare('INSERT INTO admin_users (email, name, password_hash, role) VALUES (?, ?, ?, ?)').run(
    email.toLowerCase(),
    'Muhammad Ibsam',
    hashPassword(password),
    'owner',
  );
}

export function seedDatabase(db: SeedDb) {
  const marker = db.prepare("SELECT value FROM site_settings WHERE key = 'seed_version'").get() as
    | { value: string }
    | undefined;
  if (marker) return;

  const transaction = db.transaction(() => {
    seedSettings(db);
    seedNavigation(db);
    seedProjects(db);
    seedSkills(db);
    seedExperience(db);
    seedServices(db);
    seedLab(db);
    db.prepare("INSERT OR REPLACE INTO site_settings (key, value) VALUES ('seed_version', ?)").run(SEED_VERSION);
    db.prepare(
      "INSERT INTO activity_log (actor, action, entity, detail) VALUES ('system', 'seed', 'database', 'Initial content seeded from verified owner facts')",
    ).run();
  });
  transaction();
  seedAdmin(db);
}
