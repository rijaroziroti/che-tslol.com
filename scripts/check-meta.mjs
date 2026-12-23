import fs from 'node:fs';
import path from 'node:path';
import { PAGE_SEO } from '../src/config/pageSeo.ts';
import { BLOG_POST_META } from '../src/config/blogPostMeta.ts';
import { FORUM_POST_META } from '../src/config/forumPostMeta.ts';

const records = [
  ...Object.entries(PAGE_SEO).map(([route, meta]) => ({ route, ...meta })),
  ...Object.entries(BLOG_POST_META).map(([slug, meta]) => ({ route: `/blog/${slug}/`, ...meta })),
  ...Object.entries(FORUM_POST_META).map(([slug, meta]) => ({ route: `/forum/${slug}/`, ...meta })),
];
const issues = [];
const titles = new Map();
const descriptions = new Map();
for (const { route, title, description } of records) {
  if (!title?.trim() || !description?.trim()) issues.push(`${route}: missing title or description`);
  if (description.length > 150) issues.push(`${route}: description ${description.length} characters`);
  if (title.length > 60) issues.push(`${route}: title ${title.length} characters`);
  const titleKey = title.trim().toLowerCase();
  const descKey = description.trim().toLowerCase();
  if (titles.has(titleKey)) issues.push(`${route}: title duplicates ${titles.get(titleKey)}`);
  if (descriptions.has(descKey)) issues.push(`${route}: description duplicates ${descriptions.get(descKey)}`);
  titles.set(titleKey, route);
  descriptions.set(descKey, route);
}
for (const section of ['blog', 'forum']) {
  const dir = path.join('dist', section);
  if (!fs.existsSync(dir)) continue;
  const meta = section === 'blog' ? BLOG_POST_META : FORUM_POST_META;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && !meta[entry.name]) issues.push(`/${section}/${entry.name}/: missing metadata`);
  }
}
if (issues.length) {
  console.error(issues.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Checked ${records.length} unique metadata entries; all titles are at most 60 characters and descriptions at most 150 characters.`);
}
