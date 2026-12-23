/** Read-only audit of generated HTML. Run after npm run build. */
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';

const dist = path.resolve('dist');
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.html')) files.push(full);
  }
}
walk(dist);
const patterns = {
  gameMismatchTerms: /\b(?:survival|grow|nest|farm helpers|loot aim|world ESP|Jensen|apex predator|wanted level|King Row)\b/gi,
  legacyGameMechanic: /\b(?:evrima|bf6|dinosaur|dino|herbivore|carnivore|grow sim|growth percentage|carcass|herbs|tanks, dps|gaijin)\b/gi,
  otherGame: /\b(?:evrima|bf6|dinosaur|dino|herbivore|carnivore|grow sim|growth percentage|carcass|herbs|bite assist|tanks, dps|gaijin)\b/gi,
  questionableGameClaim: /\b(?:easy anti-cheat|EAC|epic or official launcher|growth readouts|world markers|bone select)\b/gi,
  unsupportedAssurance: /\b(?:undetected|unban|safe from detection|24\/7 support|instant delivery|100% safe)\b/gi,
};
const issues = Object.fromEntries(['missingOrMultipleDescription', 'missingOrMultipleCanonical', 'missingTitle', 'h1NotOne', 'titleOver60', 'descriptionOver150', 'thinIndexable', ...Object.keys(patterns)].map(k => [k, []]));
let count = 0;
for (const file of files) {
  const rel = path.relative(dist, file).replaceAll('\\', '/');
  if (rel === '404.html' || rel.startsWith('go/') || rel === 'blog/elite/index.html') continue;
  count++;
  const route = '/' + rel.replace(/index\.html$/, '');
  const doc = parse(fs.readFileSync(file, 'utf8'));
  const nodes = [];
  const texts = [];
  function visit(node, skip = false) {
    if (node.tagName) nodes.push(node);
    const nextSkip = skip || ['script', 'style'].includes(node.tagName);
    if (node.nodeName === '#text' && !nextSkip) texts.push(node.value);
    for (const child of node.childNodes || []) visit(child, nextSkip);
  }
  visit(doc);
  const attr = (node, name) => node.attrs?.find(a => a.name === name)?.value;
  const tags = (name) => nodes.filter(n => n.tagName === name);
  const metas = (name) => tags('meta').filter(n => attr(n, 'name')?.toLowerCase() === name).map(n => attr(n, 'content') || '');
  const title = tags('title').map(n => n.childNodes?.map(c => c.value || '').join('') || '').join('');
  const desc = metas('description');
  const canonical = tags('link').filter(n => attr(n, 'rel') === 'canonical');
  const h1 = tags('h1');
  const body = texts.join(' ').replace(/\s+/g, ' ');
  const words = body.match(/\b[\w'-]+\b/g)?.length || 0;
  if (desc.length !== 1 || !desc[0]) issues.missingOrMultipleDescription.push(route);
  if (canonical.length !== 1) issues.missingOrMultipleCanonical.push(route);
  if (!title) issues.missingTitle.push(route);
  if (h1.length !== 1) issues.h1NotOne.push([route, h1.length]);
  if (title.length > 60) issues.titleOver60.push([route, title.length, title]);
  if (desc[0]?.length > 150) issues.descriptionOver150.push([route, desc[0].length]);
  if (words < 250 && !metas('robots').join(' ').includes('noindex')) issues.thinIndexable.push([route, words]);
  for (const [key, pattern] of Object.entries(patterns)) {
    const matches = [...body.matchAll(pattern)].map(m => m[0].toLowerCase());
    if (matches.length) issues[key].push([route, matches.length, [...new Set(matches)].slice(0, 12)]);
  }
}
for (const key of Object.keys(patterns)) issues[key].sort((a, b) => b[1] - a[1]);
console.log(JSON.stringify({ contentPages: count, issues }, null, 2));
