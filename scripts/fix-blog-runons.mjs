/**
 * Targeted run-on / legacy phrase fixes in minified blog source (plain text pass).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const blogDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/data/blog');
const targets = ['posts.ts', 'keyword-posts.ts', 'feature-guide-posts.ts'];

const REPLACEMENTS = [
  ['not single-player trainer codes A private', 'not single-player trainer codes. A private'],
  ['enemy soldier markers bite assist', 'enemy markers, bite assist'],
  ['league Spawn room at Arcade with squad', 'league squad spawn with overlay markers'],
  ['in your favor That is', 'in your favor. That is'],
  ['honest answer But the', 'honest answer. But the'],
  ['bite assist It plots', 'bite assist. It plots'],
  ['through walls.', 'through walls.'],
  ['software not single-player', 'software, not single-player'],
  ['cosmetic helpers That is', 'cosmetic helpers. That is'],
  ['player ESP enemy markers', 'player ESP, enemy markers'],
  ['distance rings an FOV', 'distance rings, and an FOV'],
];

let total = 0;
for (const name of targets) {
  const fp = path.join(blogDir, name);
  if (!fs.existsSync(fp)) continue;
  let s = fs.readFileSync(fp, 'utf8');
  let n = 0;
  for (const [from, to] of REPLACEMENTS) {
    if (s.includes(from)) {
      s = s.split(from).join(to);
      n++;
    }
  }
  if (n) {
    fs.writeFileSync(fp, s, 'utf8');
    total += n;
    console.log(`fix-blog-runons: ${name} (${n} patterns)`);
  }
}
console.log(total ? `fix-blog-runons: done` : 'fix-blog-runons: no changes');