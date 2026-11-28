/**
 * Generates the original decorative artwork used for project covers, section
 * visuals and the social preview card. These are abstract brand compositions —
 * never presented as screenshots of real software.
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.join(process.cwd(), 'public', 'artwork');
fs.mkdirSync(OUT, { recursive: true });

const W = 1600;
const H = 1000;

const defs = `
  <defs>
    <linearGradient id="obsidian" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0a0a0b"/>
      <stop offset="55%" stop-color="#101113"/>
      <stop offset="100%" stop-color="#070707"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f4d58a"/>
      <stop offset="45%" stop-color="#d6ad55"/>
      <stop offset="100%" stop-color="#947039"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="52%">
      <stop offset="0%" stop-color="#d6ad55" stop-opacity="0.30"/>
      <stop offset="60%" stop-color="#d6ad55" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#d6ad55" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
      <path d="M80 0H0V80" fill="none" stroke="#ffffff" stroke-opacity="0.035" stroke-width="1"/>
    </pattern>
  </defs>`;

function frame(inner: string, label: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label}">
  ${defs}
  <rect width="${W}" height="${H}" fill="url(#obsidian)"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  ${inner}
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="none" stroke="#ffffff" stroke-opacity="0.08"/>
</svg>`;
}

const hexagon = (cx: number, cy: number, r: number, extra = '') => {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
  }).join(' ');
  return `<polygon points="${pts}" ${extra}/>`;
};

const pieces: Record<string, string> = {
  home: `
    <circle cx="800" cy="500" r="330" fill="none" stroke="#d6ad55" stroke-opacity="0.25" stroke-width="1.5"/>
    <circle cx="800" cy="500" r="250" fill="none" stroke="#f4d58a" stroke-opacity="0.16" stroke-width="1"/>
    ${hexagon(800, 500, 210, 'fill="none" stroke="url(#gold)" stroke-width="2.5"')}
    ${hexagon(800, 500, 150, 'fill="#d6ad55" fill-opacity="0.14" stroke="#f4d58a" stroke-opacity="0.6"')}
    <line x1="470" y1="500" x2="1130" y2="500" stroke="#d6ad55" stroke-opacity="0.28"/>
    <text x="800" y="880" text-anchor="middle" font-family="Georgia, serif" font-size="42" fill="#f4f2ed" fill-opacity="0.85" letter-spacing="10">IBSAM® TECH</text>`,
  projects: `
    <rect x="150" y="210" width="430" height="300" fill="#17191c" stroke="#d6ad55" stroke-opacity="0.45"/>
    <rect x="620" y="210" width="830" height="300" fill="#101113" stroke="#ffffff" stroke-opacity="0.10"/>
    <rect x="150" y="550" width="620" height="240" fill="#101113" stroke="#ffffff" stroke-opacity="0.10"/>
    <rect x="810" y="550" width="640" height="240" fill="#17191c" stroke="#d6ad55" stroke-opacity="0.35"/>
    <line x1="150" y1="180" x2="520" y2="180" stroke="url(#gold)" stroke-width="3"/>
    <circle cx="1000" cy="360" r="90" fill="none" stroke="#d6ad55" stroke-opacity="0.5"/>
    <circle cx="1000" cy="360" r="46" fill="#d6ad55" fill-opacity="0.18"/>`,
  'project-detail': `
    <rect x="140" y="170" width="1320" height="360" fill="#101113" stroke="#ffffff" stroke-opacity="0.09"/>
    ${hexagon(800, 350, 120, 'fill="#d6ad55" fill-opacity="0.18" stroke="url(#gold)" stroke-width="2"')}
    <rect x="140" y="580" width="620" height="270" fill="#17191c" stroke="#d6ad55" stroke-opacity="0.3"/>
    <rect x="800" y="580" width="660" height="270" fill="#17191c" stroke="#ffffff" stroke-opacity="0.08"/>
    <line x1="180" y1="640" x2="520" y2="640" stroke="#d6ad55" stroke-opacity="0.55" stroke-width="3"/>
    <line x1="180" y1="690" x2="700" y2="690" stroke="#f4f2ed" stroke-opacity="0.18"/>
    <line x1="180" y1="720" x2="640" y2="720" stroke="#f4f2ed" stroke-opacity="0.12"/>`,
  admin: `
    <rect x="120" y="150" width="330" height="700" fill="#101113" stroke="#ffffff" stroke-opacity="0.08"/>
    <rect x="150" y="200" width="180" height="14" fill="#d6ad55" fill-opacity="0.8"/>
    <rect x="150" y="260" width="240" height="10" fill="#f4f2ed" fill-opacity="0.16"/>
    <rect x="150" y="300" width="200" height="10" fill="#f4f2ed" fill-opacity="0.12"/>
    <rect x="150" y="340" width="220" height="10" fill="#f4f2ed" fill-opacity="0.12"/>
    <rect x="510" y="150" width="420" height="220" fill="#17191c" stroke="#d6ad55" stroke-opacity="0.35"/>
    <rect x="970" y="150" width="510" height="220" fill="#17191c" stroke="#ffffff" stroke-opacity="0.08"/>
    <rect x="510" y="410" width="970" height="440" fill="#101113" stroke="#ffffff" stroke-opacity="0.08"/>
    <rect x="560" y="470" width="120" height="330" fill="#d6ad55" fill-opacity="0.55"/>
    <rect x="720" y="560" width="120" height="240" fill="#d6ad55" fill-opacity="0.35"/>
    <rect x="880" y="500" width="120" height="300" fill="#f4d58a" fill-opacity="0.45"/>
    <rect x="1040" y="620" width="120" height="180" fill="#d6ad55" fill-opacity="0.25"/>`,
  lab: `
    ${Array.from({ length: 120 }, (_, i) => {
      const x = 80 + ((i * 137) % 1440);
      const y = 70 + ((i * 211) % 860);
      const r = 1.5 + ((i * 7) % 5);
      const o = 0.2 + ((i % 7) / 12);
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#f4d58a" fill-opacity="${o.toFixed(2)}"/>`;
    }).join('')}
    <circle cx="800" cy="500" r="300" fill="none" stroke="#d6ad55" stroke-opacity="0.22" stroke-dasharray="3 9"/>
    <circle cx="800" cy="500" r="190" fill="none" stroke="#f4d58a" stroke-opacity="0.30"/>
    <circle cx="800" cy="500" r="18" fill="url(#gold)"/>`,
  'lab-experiment': `
    ${[0, 1, 2, 3, 4]
      .map(
        (i) =>
          `<path d="M90 ${260 + i * 110} C 500 ${140 + i * 120}, 1080 ${700 - i * 90}, 1510 ${220 + i * 100}" fill="none" stroke="#d6ad55" stroke-opacity="${(0.55 - i * 0.08).toFixed(2)}" stroke-width="${3 - i * 0.3}"/>`,
      )
      .join('')}
    <circle cx="800" cy="500" r="230" fill="none" stroke="#f4d58a" stroke-opacity="0.2"/>`,
  'design-system': `
    <rect x="150" y="230" width="280" height="520" fill="#070707" stroke="#ffffff" stroke-opacity="0.14"/>
    <rect x="470" y="230" width="280" height="520" fill="#101113" stroke="#ffffff" stroke-opacity="0.14"/>
    <rect x="790" y="230" width="280" height="520" fill="#d6ad55"/>
    <rect x="1110" y="230" width="280" height="520" fill="#f4d58a"/>
    <text x="800" y="860" text-anchor="middle" font-family="Georgia, serif" font-size="36" fill="#f4f2ed" fill-opacity="0.7" letter-spacing="8">OBSIDIAN · CHAMPAGNE · GRAPHITE</text>`,
};

let count = 0;
for (const [name, inner] of Object.entries(pieces)) {
  fs.writeFileSync(path.join(OUT, `${name}.svg`), frame(inner, `IBSAM TECH decorative artwork: ${name}`));
  count += 1;
}

// Social preview card (1200x630) — rasterised to PNG for platforms that reject SVG.
const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  ${defs}
  <rect width="1200" height="630" fill="#070707"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  ${hexagon(600, 300, 130, 'fill="none" stroke="url(#gold)" stroke-width="2"')}
  ${hexagon(600, 300, 90, 'fill="#d6ad55" fill-opacity="0.2" stroke="#f4d58a" stroke-opacity="0.6"')}
  <text x="600" y="520" text-anchor="middle" font-family="Georgia, serif" font-size="52" fill="#f4f2ed" letter-spacing="12">IBSAM® TECH</text>
  <text x="600" y="570" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="20" fill="#a2a2a2" letter-spacing="6">FULL-STACK · WEB3 · CREATIVE DEVELOPMENT</text>
</svg>`;
fs.writeFileSync(path.join(OUT, 'og.svg'), og);
console.log(`wrote ${count + 1} artwork files to ${OUT}`);
