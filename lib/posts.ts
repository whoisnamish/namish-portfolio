// Reads the posts in content/writing at build time. Server only (uses the file system).
//
// A post is a .md file. The top of the file holds a few settings between --- lines:
//
//   ---
//   title: Why EMIs cost more than you think
//   date: 2026-12-01
//   summary: One line for the list and for link previews.
//   draft: true        (optional: leave it in while you're still writing)
//   ---
//
// The file name becomes the address: emi-costs.md -> /writing/emi-costs/
// Files starting with _ are ignored (see _template.md).

import fs from 'node:fs';
import path from 'node:path';

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  summary: string;
  minutes: number;
}

export interface Post extends PostMeta {
  body: string;
}

const DIR = path.join(process.cwd(), 'content', 'writing');

function parse(slug: string, raw: string): (Post & { draft: boolean }) | null {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const meta: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  if (!meta.title || !meta.date) return null;
  const body = m[2].trim();
  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: meta.title,
    date: meta.date,
    summary: meta.summary ?? '',
    minutes: Math.max(1, Math.round(words / 220)),
    body,
    draft: meta.draft === 'true',
  };
}

/** Every published post, newest first. */
export function getPosts(): Post[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => parse(f.replace(/\.md$/, ''), fs.readFileSync(path.join(DIR, f), 'utf8')))
    .filter((p): p is Post & { draft: boolean } => !!p && !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug);
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}
