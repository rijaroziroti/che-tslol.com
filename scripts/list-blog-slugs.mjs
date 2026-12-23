import fs from 'node:fs';
import path from 'node:path';

const dirs = ['src/data/blog/posts.ts', 'src/data/blog/feature-guide-posts.ts', 'src/data/blog/keyword-posts.ts'];
const slugs = new Set();
for (const f of dirs) {
  const s = fs.readFileSync(path.join(process.cwd(), f), 'utf8');
  for (const m of s.matchAll(/slug:\s*["']([^"']+)["']/g)) slugs.add(m[1]);
}
const meta = fs.readFileSync('src/config/blogPostMeta.ts', 'utf8');
const metaSlugs = new Set([...meta.matchAll(/^\s*["']?([^"':]+)["']?:\s*\{/gm)].map((m) => m[1]));
const missing = [...slugs].filter((s) => !metaSlugs.has(s)).sort();
const extra = [...metaSlugs].filter((s) => !slugs.has(s) && !s.includes('/')).sort();
console.log('blog slugs', slugs.size);
console.log('meta entries', metaSlugs.size);
console.log('missing meta', missing);
console.log('extra meta', extra);