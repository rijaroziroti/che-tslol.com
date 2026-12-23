/**
 * Compare supporting keyword posts to their linked primary guides (cannibalization review).
 * Run after: npm run build
 */
import fs from 'node:fs';
import path from 'node:path';
import { BLOG_SUPPORT_OF } from './seo-support-config.mjs';

const dist = path.resolve('dist');
const SITE = 'https://cheatslol.com';

function pick(html, re) {
  const m = html.match(re);
  return m?.[1]?.replace(/&amp;/g, '&').trim() ?? '';
}

function analyze(relPath) {
  const file = path.join(dist, relPath);
  const html = fs.readFileSync(file, 'utf8');
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return {
    title: pick(html, /<title>([^<]+)</),
    description: pick(html, /name="description" content="([^"]+)"/i),
    canonical: pick(html, /rel="canonical" href="([^"]+)"/i),
    robots: pick(html, /name="robots" content="([^"]+)"/i),
    words: text.split(' ').filter(Boolean).length,
  };
}

function slugToPath(slug) {
  return `blog/${slug}/index.html`;
}

const rows = [];
for (const { slug, canonical } of BLOG_SUPPORT_OF) {
  const primarySlug = canonical.replace(/^\/blog\/|\/$/g, '');
  const support = analyze(slugToPath(slug));
  const primary = analyze(slugToPath(primarySlug));
  const titleOverlap =
    support.title &&
    primary.title &&
    support.title.split('|')[0].trim().toLowerCase() ===
      primary.title.split('|')[0].trim().toLowerCase();

  rows.push({
    slug,
    primary: primarySlug,
    supportTitle: support.title,
    primaryTitle: primary.title,
    supportWords: support.words,
    primaryWords: primary.words,
    supportCanonical: support.canonical,
    indexable: !/noindex/i.test(support.robots),
    titleOverlap,
    uniqueQueryAngle:
      slug.includes('silent-magic') ||
      slug.includes('ESP') ||
      slug.includes('loot-aim') ||
      slug.includes('undetected') ||
      slug.includes('anti-cheat'),
  });
}

const out = path.join(dist, '_reports', 'supporting-blogs-audit.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ generatedAt: new Date().toISOString(), rows }, null, 2));

console.log('Supporting blog cannibalization audit:\n');
for (const r of rows) {
  console.log(`• /blog/${r.slug}/ → primary /blog/${r.primary}/`);
  console.log(`  Title: ${r.supportTitle}`);
  console.log(`  Words: support ${r.supportWords} vs primary ${r.primaryWords}`);
  console.log(`  Canonical: ${r.supportCanonical}`);
  console.log(`  Indexable: ${r.indexable}`);
  console.log('');
}