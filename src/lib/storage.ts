import fs from 'node:fs/promises';
import path from 'node:path';
import { databasePath } from './db';

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB
export const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml'];
export const ALLOWED_DOCUMENT_TYPES = ['application/pdf'];

export function storageRoot(kind: 'uploads' | 'resumes'): string {
  if (kind === 'uploads') {
    const configured = process.env.MEDIA_STORAGE_DIR?.trim();
    return path.resolve(configured || path.join(path.dirname(databasePath()), 'uploads'));
  }
  return path.join(path.dirname(databasePath()), 'resumes');
}

export async function ensureStorage(kind: 'uploads' | 'resumes'): Promise<string> {
  const dir = storageRoot(kind);
  await fs.mkdir(dir, { recursive: true });
  return dir;
}

export function safeFileName(original: string): string {
  const base = path.basename(original).replace(/[^a-zA-Z0-9._-]/g, '-').slice(-80);
  const stamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 8);
  return `${stamp}-${random}-${base}`.replace(/-+/g, '-').toLowerCase();
}

export function resolveStoredFile(kind: 'uploads' | 'resumes', name: string): string | null {
  // Reject traversal outright: only bare file names are ever addressable.
  if (!name || name.includes('/') || name.includes('\\') || name.includes('..')) return null;
  const dir = storageRoot(kind);
  const full = path.join(dir, name);
  if (!full.startsWith(dir)) return null;
  return full;
}

export async function saveFile(kind: 'uploads' | 'resumes', file: File): Promise<{ storedName: string; fullPath: string; size: number }> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(`File is larger than the ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB limit.`);
  }
  const dir = await ensureStorage(kind);
  const storedName = safeFileName(file.name || 'upload');
  const fullPath = path.join(dir, storedName);
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(fullPath, buffer);
  return { storedName, fullPath, size: buffer.byteLength };
}

/**
 * Optional Cloudinary forwarding. Only attempted when all three credentials are
 * present; the local copy remains the source of truth if the upload fails.
 */
export async function forwardToCloudinary(file: File): Promise<string | null> {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) return null;

  try {
    const { createHash } = await import('node:crypto');
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = createHash('sha1')
      .update(`timestamp=${timestamp}${secret}`)
      .digest('hex');
    const body = new FormData();
    body.append('file', file);
    body.append('api_key', key);
    body.append('timestamp', String(timestamp));
    body.append('signature', signature);
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/auto/upload`, { method: 'POST', body });
    if (!response.ok) return null;
    const json = (await response.json()) as { secure_url?: string };
    return json.secure_url ?? null;
  } catch {
    return null;
  }
}
