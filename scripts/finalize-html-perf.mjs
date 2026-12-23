/**
 * Post-build: preload the primary layout stylesheet so LCP paint starts sooner on live networks.
 */
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

let patched = 0;
for (const file of walkHtml(dist)) {
  let html = fs.readFileSync(file, 'utf8');
  const re = /<link rel="stylesheet" href="(\/_astro\/[^"]+\.css)">/;
  const m = html.match(re);
  if (!m || html.includes(`rel="preload" as="style" href="${m[1]}"`)) continue;
  const insert = `<link rel="preload" href="${m[1]}" as="style">\n`;
  html = html.replace(m[0], insert + m[0]);
  fs.writeFileSync(file, html, 'utf8');
  patched++;
}

console.log(`finalize-html-perf: preloaded main CSS on ${patched} HTML file(s).`);