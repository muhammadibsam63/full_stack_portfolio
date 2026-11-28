/**
 * Brand constants and default site content.
 *
 * Only facts supplied by the owner are hard-coded here (name, role, location,
 * contact details, training and hackathon participation). Everything else is
 * editorial copy or content the owner can rewrite in the admin studio.
 */
export const OWNER = {
  name: 'Muhammad Ibsam',
  brand: 'IBSAM® TECH',
  role: 'Full-Stack Web Developer | Blockchain & Web3 Developer',
  location: 'Karachi, Pakistan',
  email: 'muhammadibsam63@gmail.com',
  phone: '+92 322 8742404',
  github: 'https://github.com/muhammadibsam63',
} as const;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'http://localhost:3000';

export type CtaLink = { label: string; href: string };

export type SiteContent = {
  site: {
    name: string;
    owner: string;
    role: string;
    location: string;
    email: string;
    phone: string;
    github: string;
    status: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subhead: string;
    intro: string;
    primary: CtaLink;
    secondary: CtaLink;
  };
  statement: {
    eyebrow: string;
    lines: string[];
    body: string;
  };
  about: {
    heading: string;
    intro: string;
    paragraphs: string[];
    philosophy: string;
    journey: string;
    approach: string[];
    learning: string[];
  };
  contact: {
    heading: string;
    blurb: string;
    projectTypes: string[];
  };
  seo: {
    title: string;
    description: string;
    ogImage: string;
  };
  footer: {
    tagline: string;
    note: string;
  };
  resume: {
    summary: string;
    ongoing: string[];
  };
};

export const DEFAULT_CONTENT: SiteContent = {
  site: {
    name: OWNER.brand,
    owner: OWNER.name,
    role: OWNER.role,
    location: OWNER.location,
    email: OWNER.email,
    phone: OWNER.phone,
    github: OWNER.github,
    status: 'Open to opportunities',
  },
  hero: {
    eyebrow: 'Karachi, Pakistan — Available for work',
    headline: 'Muhammad Ibsam',
    subhead: 'Full-Stack Web Developer | Blockchain & Web3 Developer',
    intro:
      'I build interfaces and systems that feel considered: precise engineering underneath, editorial craft on the surface. Currently focused on full-stack applications, Web3 tooling and interactive 3D experiences.',
    primary: { label: 'Explore the work', href: '/projects' },
    secondary: { label: 'Download CV', href: '/api/resume/download' },
  },
  statement: {
    eyebrow: 'The standard',
    lines: ['Engineered with precision.', 'Designed to be remembered.'],
    body:
      'Every project begins with the same question: what is this actually for? From there I work outward — data model, then interface, then motion — until the experience is quiet, fast and deliberate. No decoration that cannot justify itself.',
  },
  about: {
    heading: 'A developer with an editorial eye',
    intro:
      'I am Muhammad Ibsam, a full-stack web developer based in Karachi, Pakistan, building for the web and for on-chain products.',
    paragraphs: [
      'My work sits where engineering discipline meets visual craft. I care about how a page is structured, how a database is modelled, and how a visitor moves through an interface — in that order.',
      'I trained at Saylani Mass IT Training (SMIT) and have taken part in hackathons, which shaped how I work: quickly, collaboratively and with a bias toward shipping something real.',
      'Right now I am deepening my work in React, Next.js, Node.js and Web3 — and building interactive 3D experiences to understand the browser as a rendering medium, not just a document viewer.',
    ],
    philosophy:
      'Craft over volume. Clarity over cleverness. Ship something that works, then make it beautiful.',
    journey:
      'Formal training at SMIT, hackathon collaboration, and continuous self-directed building — each project a deliberate step rather than an accident.',
    approach: [
      'Structure first: model the data and the routes before styling a single screen.',
      'Accessibility and performance are part of the design, not a later pass.',
      'Every interaction ships working — no dead buttons, no placeholder screens.',
      'Motion is used to clarify hierarchy, never to hide content.',
    ],
    learning: [
      'React and Next.js application architecture and server-side rendering.',
      'Node.js service design and relational data modelling.',
      'Blockchain and Web3 development: on-chain data and wallet integration.',
      'Real-time 3D in the browser with Three.js and custom shaders.',
    ],
  },
  contact: {
    heading: "Let's build something worth remembering.",
    blurb:
      'Available for freelance projects, collaborative builds and full-stack roles. Tell me what you are working on and I will reply personally.',
    projectTypes: [
      'General enquiry',
      'Website or landing page',
      'Full-stack application',
      'E-commerce',
      'API integration',
      'Blockchain / Web3',
      'Collaboration',
    ],
  },
  seo: {
    title: 'IBSAM® TECH — Muhammad Ibsam, Full-Stack & Web3 Developer',
    description:
      'Muhammad Ibsam — full-stack web developer and blockchain/Web3 developer in Karachi, Pakistan. Selected projects, case studies, an interactive WebGL lab and a downloadable CV.',
    ogImage: '/artwork/home.png',
  },
  footer: {
    tagline: 'Engineered with precision. Designed to be remembered.',
    note: 'Built and maintained by Muhammad Ibsam.',
  },
  resume: {
    summary:
      'Full-stack web developer and blockchain/Web3 developer based in Karachi, Pakistan. I build production web applications end to end — React and Next.js interfaces on the front, Node.js services and SQL databases behind them — with a growing focus on Web3 tooling and interactive 3D experiences in the browser. Trained at Saylani Mass IT Training (SMIT) and experienced in hackathon collaboration, I work toward clear structure, accessible interfaces and code that another developer can pick up.',
    ongoing: [
      'Deepening React and Next.js application architecture through ongoing self-directed builds.',
      'Studying Node.js service design, relational data modelling and API integration.',
      'Exploring blockchain and Web3 development, including on-chain data and wallet integration.',
      'Building WebGL and Three.js experiments to understand the browser as a rendering medium.',
    ],
  },
};

export const NAVIGATION_SEED = [
  { label: 'Home', href: '/', placement: 'primary', display_order: 10 },
  { label: 'About', href: '/about', placement: 'primary', display_order: 20 },
  { label: 'Projects', href: '/projects', placement: 'primary', display_order: 30 },
  { label: 'Skills', href: '/skills', placement: 'primary', display_order: 40 },
  { label: 'Experience', href: '/experience', placement: 'primary', display_order: 50 },
  { label: 'Lab', href: '/lab', placement: 'primary', display_order: 60 },
  { label: 'Resume', href: '/resume', placement: 'primary', display_order: 70 },
  { label: 'Contact', href: '/contact', placement: 'primary', display_order: 80 },
];

export const PROJECT_CATEGORIES = [
  'Full-Stack',
  'Frontend',
  '3D / Interactive',
  'E-Commerce',
  'Blockchain / Web3',
  'Hackathon',
] as const;

export const SKILL_CATEGORIES = [
  'Frontend',
  'Backend',
  'Database',
  'Blockchain / Web3',
  'Creative Development',
  'Tools',
] as const;
