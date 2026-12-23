import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');

function walkHtml(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(full, out);
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const files = walkHtml(dist).filter((f) => !f.includes('404'));
const longTitle = [];
const longDesc = [];
let withSchema = 0;
let withoutSchema = 0;
const legacy = [];

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const title = (html.match(/<title>([^<]*)</) || [])[1] || '';
  const desc = (html.match(/name="description" content="([^"]*)"/i) || [])[1] || '';
  const rel = path.relative(dist, file);
  if (title.length > 60) longTitle.push({ rel, len: title.length, title });
  if (desc.length > 160) longDesc.push({ rel, len: desc.length });
  if (/application\/ld\+json/.test(html)) withSchema++;
  else if (!rel.includes('go')) withoutSchema++;
  if (/bf6-menu|bf6-urban|lawmen|horse ESP/i.test(html)) legacy.push(rel);
}

const out = {
  htmlPages: files.length,
  titlesOver60: longTitle.length,
  descriptionsOver160: longDesc.length,
  jsonLdPages: withSchema,
  pagesWithoutJsonLd: withoutSchema,
  legacyImageRefs: legacy.length,
  sampleLongTitles: longTitle.slice(0, 5),
};
const reportDir = path.join(dist, '_reports');
fs.mkdirSync(reportDir, { recursive: true });
fs.writeFileSync(path.join(reportDir, 'meta-snapshot.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));