import { build } from 'esbuild';
import path from 'node:path';
import fs from 'node:fs';

const root = path.resolve('.');
const result = await build({
  stdin: {
    contents: `import { blogPosts } from './src/data/blog.ts';
import { postWordCount, getEffectiveReadTime } from './src/data/blog/meta.ts';
export const rows = blogPosts.filter(post => post.slug !== 'elite').map(post => ({ slug: post.slug, words: postWordCount(post), readTime: getEffectiveReadTime(post), storedReadTime: post.readTime }));`,
    resolveDir: root,
    sourcefile: 'blog-length-audit.ts',
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
  logLevel: 'silent',
});
const code = result.outputFiles[0].text;
const { rows } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
const detailed = new Set(['are-league-cheats-safe', 'buy-guide', 'features', 'patch-day']);
let failures = 0;
console.log('slug\twords\treadTime\ttarget\tresult');
for (const row of rows) {
  const target = detailed.has(row.slug) ? '10-12' : '4-5';
  const minutes = Math.max(1, Math.ceil(row.words / 200));
  const inRange = detailed.has(row.slug) ? minutes >= 10 && minutes <= 12 : minutes >= 4 && minutes <= 5;
  const consistent = row.readTime === `${minutes} min read` && row.storedReadTime === row.readTime;
  const renderedPath = path.join(root, 'dist', 'blog', row.slug, 'index.html');
  const rendered = fs.existsSync(renderedPath) ? fs.readFileSync(renderedPath, 'utf8') : '';
  const published = rendered.includes('blog-article__prose') && rendered.includes(`title="${row.readTime}"`);
  const result = inRange && consistent && published ? 'PASS' : 'FAIL';
  if (result === 'FAIL') failures++;
  console.log(`${row.slug}\t${row.words}\t${row.readTime}\t${target}\t${result}`);
}
console.log(`${rows.length} blogs checked; ${failures} failures`);
if (rows.length !== 40 || failures) process.exitCode = 1;
