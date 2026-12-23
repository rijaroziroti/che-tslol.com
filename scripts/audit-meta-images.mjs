import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const full = path.join(dir, entry.name);
  return entry.isDirectory() ? files(full) : [full];
});
const issues = [];
const seenTitles = new Map();
const seenDescriptions = new Map();
let checked = 0;
let images = 0;
for (const file of files(dist).filter((name) => name.endsWith('.html'))) {
  const html = fs.readFileSync(file, 'utf8');
  if (/http-equiv=["']refresh/i.test(html)) continue;
  const route = path.relative(dist, file).replaceAll('\\', '/');
  checked++;
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1];
  const description = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i)?.[1];
  const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i)?.[1];
  const robots = html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']*)["']/i)?.[1];
  if (!title) issues.push(`${route}: missing title`);
  if (!description) issues.push(`${route}: missing description`);
  if (description && description.length > 150) issues.push(`${route}: description ${description.length} characters`);
  if (!canonical) issues.push(`${route}: missing canonical`);
  if (!robots) issues.push(`${route}: missing robots meta`);
  if (title && !robots?.includes('noindex')) {
    if (seenTitles.has(title)) issues.push(`${route}: duplicate title with ${seenTitles.get(title)}`);
    else seenTitles.set(title, route);
  }
  if (description && !robots?.includes('noindex')) {
    if (seenDescriptions.has(description)) issues.push(`${route}: duplicate description with ${seenDescriptions.get(description)}`);
    else seenDescriptions.set(description, route);
  }
  if (/<meta\s+name=["']keywords["']/i.test(html)) issues.push(`${route}: legacy meta keywords`);
  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    images++;
    const tag = match[0];
    const src = tag.match(/\bsrc=["']([^"']*)["']/i)?.[1] ?? 'unknown';
    const alt = tag.match(/\balt=["']([^"']*)["']/i)?.[1];
    if (alt === undefined) issues.push(`${route}: missing alt on ${src}`);
    if (alt === '' && !/aria-hidden=["']true["']/.test(tag)) issues.push(`${route}: empty alt without aria-hidden on ${src}`);
  }
}
console.log(`Audited ${checked} HTML pages and ${images} image uses. Issues: ${issues.length}`);
for (const issue of issues) console.log(issue);
if (issues.length) process.exitCode = 1;
