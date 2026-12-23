import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const files = [
  'src/config/pageSeo.ts',
  'src/config/blogPostMeta.ts',
  'src/config/forumPostMeta.ts',
];

function descriptionsFromFile(filePath) {
  const src = fs.readFileSync(filePath, 'utf8');
  const out = [];
  const re = /description:\s*\n\s*['"]([^'"]*)['"]/g;
  let m;
  while ((m = re.exec(src))) {
    out.push({ file: path.basename(filePath), desc: m[1] });
  }
  return out;
}

const over = [];
const seenDesc = new Map();
const dupDesc = [];

for (const rel of files) {
  const f = path.join(root, rel);
  for (const { file, desc } of descriptionsFromFile(f)) {
    if (desc.length > 150) over.push({ file, len: desc.length, desc });
    const key = desc.trim().toLowerCase();
    if (seenDesc.has(key)) dupDesc.push({ file, match: seenDesc.get(key) });
    else seenDesc.set(key, file);
  }
}

console.log('Descriptions over 150:', over.length);
for (const o of over) console.log(`  [${o.file}] ${o.len}: ${o.desc}`);

console.log('Duplicate descriptions:', dupDesc.length);
for (const d of dupDesc.slice(0, 10)) {
  console.log(`  ${d.file} duplicates ${d.match}`);
}

process.exit(over.length ? 1 : 0);