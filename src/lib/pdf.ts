import fs from 'node:fs/promises';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import { all, get, run } from './db';
import { getMilestones, getProjects, getSkills } from './content';
import { getContent } from './settings';
import { ensureStorage } from './storage';
import { OWNER } from './site';

type ResumeSource = {
  name: string;
  role: string;
  location: string;
  phone: string;
  email: string;
  github: string;
  summary: string;
  skills: { category: string; items: string[] }[];
  projects: { title: string; technologies: string[]; description: string }[];
  training: { title: string; organisation: string; period: string | null; description: string }[];
  education: { title: string; institution: string; period: string | null }[];
  development: string[];
};

const INK = '#141414';
const MUTED = '#4a4a4a';
const GOLD = '#8a6a2f';

export function collectResumeSource(): ResumeSource {
  const settings = getContent();
  const skills = getSkills();
  const grouped = new Map<string, string[]>();
  for (const skill of skills) {
    const list = grouped.get(skill.category) ?? [];
    list.push(skill.name);
    grouped.set(skill.category, list);
  }
  const projects = getProjects({ limit: 5 });
  const training = getMilestones('experience').filter((item) => item.kind !== 'milestone');
  const education = getMilestones('education');

  return {
    name: OWNER.name,
    role: OWNER.role,
    location: OWNER.location,
    phone: OWNER.phone,
    email: OWNER.email,
    github: OWNER.github,
    summary: settings.resume.summary,
    skills: [...grouped.entries()].map(([category, items]) => ({ category, items })),
    projects: projects.map((project) => ({
      title: project.title,
      technologies: project.technologies,
      description: project.shortDescription,
    })),
    training: training.map((item) => ({
      title: item.title,
      organisation: item.organisation,
      period: item.period,
      description: item.description,
    })),
    education: education.map((item) => ({
      title: item.title,
      institution: item.organisation,
      period: item.period,
    })),
    development: settings.resume.ongoing,
  };
}

/** Renders an ATS-friendly A4 PDF with selectable, searchable text. */
export function renderResumePdf(source: ResumeSource): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 48, bottom: 48, left: 52, right: 52 },
      info: {
        Title: `${source.name} — Curriculum Vitae`,
        Author: source.name,
        Subject: 'Curriculum Vitae',
        Keywords: 'full-stack developer, web3, frontend, backend, karachi',
      },
    });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;

    const sectionTitle = (text: string) => {
      doc.moveDown(0.9);
      doc.fillColor(GOLD).font('Helvetica-Bold').fontSize(9.5).text(text.toUpperCase(), { characterSpacing: 1.1 });
      const y = doc.y + 3;
      doc.moveTo(doc.page.margins.left, y).lineTo(doc.page.margins.left + width, y).lineWidth(0.6).strokeColor('#cfcfcf').stroke();
      doc.moveDown(0.55);
      doc.fillColor(INK).font('Helvetica').fontSize(10);
    };

    const body = (text: string, options: { indent?: number; muted?: boolean } = {}) => {
      doc
        .font('Helvetica')
        .fontSize(9.6)
        .fillColor(options.muted ? MUTED : INK)
        .text(text, { width: width - (options.indent ?? 0), align: 'left', lineGap: 1.6 });
    };

    // --- Header -------------------------------------------------------------
    doc.font('Helvetica-Bold').fontSize(24).fillColor(INK).text(source.name, { characterSpacing: 0.4 });
    doc.moveDown(0.2);
    doc.font('Helvetica').fontSize(11).fillColor(GOLD).text(source.role);
    doc.moveDown(0.35);
    doc.fontSize(9.2).fillColor(MUTED).text(
      [source.location, source.phone, source.email].filter(Boolean).join('  •  '),
    );
    const linkY = doc.y;
    doc.fontSize(9.2).fillColor(GOLD).text(source.github, { link: `https://${source.github}`, underline: false });
    doc.y = linkY;

    // --- Summary ------------------------------------------------------------
    sectionTitle('Professional summary');
    body(source.summary);

    // --- Technical skills ---------------------------------------------------
    sectionTitle('Technical skills');
    for (const group of source.skills) {
      doc.font('Helvetica-Bold').fontSize(9.4).fillColor(INK).text(`${group.category}: `, { continued: true });
      doc.font('Helvetica').fillColor(MUTED).text(group.items.join(', '), { lineGap: 1.4 });
    }

    // --- Projects -----------------------------------------------------------
    sectionTitle('Selected projects');
    for (const project of source.projects) {
      doc.font('Helvetica-Bold').fontSize(9.8).fillColor(INK).text(project.title);
      if (project.technologies.length) {
        doc.font('Helvetica-Oblique').fontSize(8.8).fillColor(MUTED).text(project.technologies.join(' · '));
      }
      doc.font('Helvetica').fontSize(9.4).fillColor(INK).text(project.description, { lineGap: 1.4 });
      doc.moveDown(0.35);
    }

    // --- Training / milestones ---------------------------------------------
    if (source.training.length) {
      sectionTitle('Training & practical experience');
      for (const item of source.training) {
        doc.font('Helvetica-Bold').fontSize(9.8).fillColor(INK).text(item.title, { continued: Boolean(item.organisation) });
        if (item.organisation) {
          doc.font('Helvetica').fillColor(MUTED).text(item.organisation);
        }
        if (item.period) doc.font('Helvetica').fontSize(8.8).fillColor(MUTED).text(item.period);
        doc.font('Helvetica').fontSize(9.4).fillColor(INK).text(item.description, { lineGap: 1.4 });
        doc.moveDown(0.35);
      }
    }

    // --- Education ----------------------------------------------------------
    if (source.education.length) {
      sectionTitle('Education');
      for (const item of source.education) {
        doc.font('Helvetica-Bold').fontSize(9.8).fillColor(INK).text(item.title);
        const meta = [item.institution, item.period].filter(Boolean).join(' · ');
        if (meta) doc.font('Helvetica').fontSize(9).fillColor(MUTED).text(meta);
        doc.moveDown(0.3);
      }
    }

    // --- Ongoing development ------------------------------------------------
    sectionTitle('Ongoing technical development');
    for (const line of source.development) {
      doc.font('Helvetica').fontSize(9.5).fillColor(INK).text(`•  ${line}`, { indent: 2, lineGap: 1.5 });
    }

    doc.moveDown(1.2);
    doc.font('Helvetica-Oblique').fontSize(8).fillColor('#8a8a8a').text(
      `Generated from the ${OWNER.brand} content studio. Every statement reflects verified training, projects or ongoing study.`,
      { width, align: 'left' },
    );

    doc.end();
  });
}

export type ResumeRecord = {
  id: number;
  label: string;
  version: string;
  file_name: string;
  file_path: string;
  size: number;
  origin: string;
  notes: string;
  is_active: number;
  created_at: string;
};

export function listResumes(): ResumeRecord[] {
  return all<ResumeRecord>('SELECT * FROM resumes ORDER BY is_active DESC, datetime(created_at) DESC');
}

export function activeResume(): ResumeRecord | null {
  return get<ResumeRecord>('SELECT * FROM resumes WHERE is_active = 1 LIMIT 1') ?? null;
}

/**
 * Guarantees an active, on-disk CV exists. Regenerates from CMS content when the
 * active record is missing or its file disappeared from storage.
 */
export async function ensureActiveResume(): Promise<ResumeRecord> {
  const current = activeResume();
  if (current) {
    try {
      await fs.access(current.file_path);
      return current;
    } catch {
      // fall through and regenerate
    }
  }

  return regenerateResume();
}

/** Always re-renders the CV PDF from live content and marks it active. */
export async function regenerateResume(): Promise<ResumeRecord> {
  const dir = await ensureStorage('resumes');
  const storedName = `ibsam-cv-${Date.now().toString(36)}.pdf`;
  const fullPath = path.join(dir, storedName);
  const buffer = await renderResumePdf(collectResumeSource());
  await fs.writeFile(fullPath, buffer);

  run('UPDATE resumes SET is_active = 0');
  const existing = get<{ id: number }>('SELECT id FROM resumes WHERE origin = ? ORDER BY id ASC LIMIT 1', [
    'generated',
  ]);
  if (existing) {
    run(
      `UPDATE resumes
          SET file_name = ?, file_path = ?, size = ?, is_active = 1, created_at = datetime('now')
        WHERE id = ?`,
      ['Muhammad-Ibsam-CV.pdf', fullPath, buffer.byteLength, existing.id],
    );
  } else {
    run(
      `INSERT INTO resumes (label, version, file_name, file_path, size, origin, notes, is_active)
       VALUES (?, ?, ?, ?, ?, 'generated', ?, 1)`,
      ['Generated CV', '1.0', 'Muhammad-Ibsam-CV.pdf', fullPath, buffer.byteLength, 'Rendered from live content studio data.'],
    );
  }
  return activeResume() as ResumeRecord;
}
