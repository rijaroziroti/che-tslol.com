/**
 * Fail CI if any meta description exceeds 150 characters.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

const { PAGE_SEO, META_DESC_MAX } = await import(pathToFileURL(path.join(root, 'src/config/pageSeo.ts')).href);
const { BLOG_POST_META } = await import(pathToFileURL(path.join(root, 'src/config/blogPostMeta.ts')).href);
const { FORUM_POST_META } = await import(pathToFileURL(path.join(root, 'src/config/forumPostMeta.ts')).href);

const failures = [];

function check(label, description) {
  if (description.length > META_DESC_MAX) {
    failures.push(`${label}: ${description.length} chars — ${description}`);
  }
}

for (const [route, entry] of Object.entries(PAGE_SEO)) {
  check(`PAGE_SEO ${route}`, entry.description);
}
for (const [slug, entry] of Object.entries(BLOG_POST_META)) {
  check(`BLOG ${slug}`, entry.description);
}
for (const [slug, entry] of Object.entries(FORUM_POST_META)) {
  check(`FORUM ${slug}`, entry.description);
}

if (failures.length) {
  console.error('Meta descriptions over 150 characters:\n');
  for (const f of failures) console.error(` - ${f}`);
  process.exit(1);
}

console.log(`OK: ${Object.keys(PAGE_SEO).length} pages, ${Object.keys(BLOG_POST_META).length} blog, ${Object.keys(FORUM_POST_META).length} forum meta descriptions ≤ ${META_DESC_MAX} chars.`);