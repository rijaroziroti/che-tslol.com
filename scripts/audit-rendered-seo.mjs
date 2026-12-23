import fs from 'node:fs';
import path from 'node:path';

const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (entry.name === 'index.html') files.push(file);
  }
}
walk('dist');

const issues = [];
let contentPages = 0;
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  if (/http-equiv=["']refresh["']/i.test(html)) continue;
  contentPages++;
  for (const img of html.match(/<img\b[^>]*>/gi) ?? []) {
    if (!/\balt\s*=/i.test(img)) issues.push(`${file}: image missing alt`);
  }
  if (/hreflang\s*=/i.test(html)) issues.push(`${file}: unexpected hreflang`);
  if (/<meta[^>]+name=["']keywords/i.test(html)) issues.push(`${file}: meta keywords tag`);
  if ((html.match(/rel=["']canonical/gi) ?? []).length > 1) issues.push(`${file}: multiple canonicals`);
}
console.log(`${contentPages} content pages checked, ${issues.length} rendered SEO issues`);
for (const issue of issues) console.log(issue);
if (issues.length) process.exitCode = 1;
