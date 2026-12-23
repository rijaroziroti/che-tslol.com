/**
 * Finds duplicate titles/descriptions and indexing rule violations after build.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BLOG_REDIRECT_DUPLICATES,
  BLOG_SUPPORT_OF,
  FORUM_MIRROR_THREADS,
  FORUM_UNIQUE_THREADS,
} from './seo-support-config.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const failures = [];
const ORIGIN = 'https://cheatslol.com';

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(full, out);
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function bucket(map, key, val) {
  if (!key) return;
  const k = key.trim().toLowerCase();
  if (!map.has(k)) map.set(k, []);
  map.get(k).push(val);
}

function robotsMeta(html) {
  const m =
    html.match(/name=["']robots["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/content=["']([^"']+)["'][^>]+name=["']robots["']/i);
  return m?.[1] ?? '';
}

function canonicalHref(html) {
  const m =
    html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ||
    html.match(/href=["']([^"']+)["'][^>]+rel=["']canonical["']/i);
  return m?.[1]?.trim() ?? '';
}

if (!fs.existsSync(dist)) {
  console.error('FAIL  dist missing');
  process.exit(1);
}

const titles = new Map();
const descs = new Map();
const htmlFiles = walkHtml(dist).filter((f) => !f.includes('404'));

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  if (html.length < 800 && /refresh/i.test(html)) continue;
  const rel = path.relative(dist, file).replace(/\\/g, '/');
  const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [, ''])[1];
  const desc = (html.match(/name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/content=["']([^"']*)["'][^>]+name=["']description["']/i) || [, ''])[1];
  bucket(titles, title, rel);
  bucket(descs, desc, rel);
}

for (const [title, paths] of titles) {
  if (paths.length > 1) {
    failures.push(
      `Duplicate <title> (${paths.length}): "${title.slice(0, 70)}" → ${paths.join(', ')}`,
    );
  }
}

for (const [desc, paths] of descs) {
  if (paths.length > 1 && desc.length > 30) {
    failures.push(
      `Duplicate meta description (${paths.length}) → ${paths.slice(0, 4).join(', ')}${paths.length > 4 ? '…' : ''}`,
    );
  }
}

function loadSitemapXml() {
  const combined = ['sitemap-0.xml', 'sitemap-blog.xml', 'sitemap-pages.xml', 'sitemap-forum.xml'];
  let xml = '';
  for (const name of combined) {
    const p = path.join(dist, name);
    if (fs.existsSync(p)) xml += fs.readFileSync(p, 'utf8');
  }
  return xml;
}

const sm = loadSitemapXml();

for (const { slug } of BLOG_SUPPORT_OF) {
  const htmlPath = path.join(dist, 'blog', slug, 'index.html');
  if (!fs.existsSync(htmlPath)) {
    failures.push(`supporting blog page missing from build: ${slug}`);
    continue;
  }
  const html = fs.readFileSync(htmlPath, 'utf8');
  const selfUrl = `${ORIGIN}/blog/${slug}/`;
  if (!/noindex/i.test(robotsMeta(html))) {
    failures.push(`supporting blog must be noindex: /blog/${slug}/`);
  }
  if (!/http-equiv=["']refresh["']/i.test(html) && canonicalHref(html)) {
    failures.push(`supporting blog must not combine noindex with a canonical: ${slug}`);
  }
  if (sm.includes(selfUrl)) failures.push(`supporting blog must not be in sitemap: ${slug}`);
}

for (const { slug } of FORUM_MIRROR_THREADS) {
  const htmlPath = path.join(dist, 'forum', slug, 'index.html');
  if (!fs.existsSync(htmlPath)) continue;
  const html = fs.readFileSync(htmlPath, 'utf8');
  if (!/noindex/i.test(robotsMeta(html))) {
    failures.push(`thin forum mirror must be noindex: /forum/${slug}/`);
  }
  if (!/http-equiv=["']refresh["']/i.test(html) && canonicalHref(html)) {
    failures.push(`thin forum must not combine noindex with a canonical: ${slug}`);
  }
  const forumUrl = `${ORIGIN}/forum/${slug}/`;
  if (sm.includes(forumUrl)) failures.push(`thin forum in sitemap: ${slug}`);
}

for (const slug of FORUM_UNIQUE_THREADS) {
  const htmlPath = path.join(dist, 'forum', slug, 'index.html');
  if (!fs.existsSync(htmlPath)) continue;
  const html = fs.readFileSync(htmlPath, 'utf8');
  const selfUrl = `${ORIGIN}/forum/${slug}/`;
  if (/noindex/i.test(robotsMeta(html))) {
    failures.push(`unique forum must be indexable: /forum/${slug}/`);
  }
  if (canonicalHref(html) !== selfUrl) {
    failures.push(`unique forum canonical must be self: /forum/${slug}/`);
  }
  if (!sm.includes(selfUrl)) failures.push(`unique forum missing from sitemap: ${slug}`);
}

const eliteInSitemap = /league-cheats\/elite/.test(sm);
if (eliteInSitemap) failures.push('Elite product URL in sitemap');

for (const slug of BLOG_REDIRECT_DUPLICATES) {
  const htmlPath = path.join(dist, 'blog', slug, 'index.html');
  if (!fs.existsSync(htmlPath)) continue;
  const html = fs.readFileSync(htmlPath, 'utf8');
  if (!/noindex/i.test(robotsMeta(html))) {
    failures.push(`blog redirect duplicate must be noindex: /blog/${slug}/`);
  }
  const selfUrl = `${ORIGIN}/blog/${slug}/`;
  if (sm.includes(selfUrl)) failures.push(`blog redirect duplicate in sitemap: ${slug}`);
}

if (failures.length) {
  console.error('SEO duplicate / indexing issues:\n');
  for (const f of failures.slice(0, 30)) console.error(` - ${f}`);
  if (failures.length > 30) console.error(` … and ${failures.length - 30} more`);
  process.exit(1);
}

console.log(`PASS  No duplicate titles/descriptions among ${htmlFiles.length} HTML files`);
console.log(
  `PASS  Indexing: ${BLOG_SUPPORT_OF.length} supporting blogs noindex→primary; ${FORUM_MIRROR_THREADS.length} thin forum mirrors excluded; ${FORUM_UNIQUE_THREADS.length} unique forum threads indexable`,
);
