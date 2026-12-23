/**
 * Agentic SEO Skill–aligned audit (Node port of baseline checks).
 * Reference: _agentic-seo-skill/resources/skills/seo-audit.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const dist = path.join(root, 'dist');
const outPath = path.join(root, 'docs', 'AGENTIC-SEO-AUDIT-REPORT.md');
const checks = [];

const pass = (id, label, detail = '') => checks.push({ id, ok: true, label, detail });
const fail = (id, label, detail = '') => checks.push({ id, ok: false, label, detail });

function readHtml(rel) {
  const file = path.join(dist, rel.replace(/^\//, ''), rel.endsWith('.html') ? '' : 'index.html');
  const p = fs.existsSync(file) ? file : path.join(dist, rel);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
}

const runScript = (name) => {
  try {
    execSync(`node scripts/${name}`, { cwd: root, stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
};

if (!fs.existsSync(dist)) {
  console.error('Run npm run build first.');
  process.exit(1);
}

runScript('verify-site-seo.mjs') ? pass('tech-verify', 'Site SEO verify script') : fail('tech-verify', 'Site SEO verify script');
runScript('audit-seo-duplicates.mjs')
  ? pass('dup-meta', 'Unique titles/descriptions')
  : fail('dup-meta', 'Unique titles/descriptions');
runScript('audit-indexation.mjs') ? pass('indexation', 'Indexation audit') : fail('indexation', 'Indexation audit');

const home = readHtml('index.html');
const about = readHtml('about/index.html');
const robots = fs.existsSync(path.join(dist, 'robots.txt')) ? fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8') : '';
const llms = fs.existsSync(path.join(dist, 'llms.txt')) ? fs.readFileSync(path.join(dist, 'llms.txt'), 'utf8') : '';

robots.trim() && /Sitemap:\s*https:\/\//i.test(robots)
  ? pass('robots', 'robots.txt + sitemap URL')
  : fail('robots', 'robots.txt + sitemap URL');
llms.includes('cheatslol.com') ? pass('llms', 'llms.txt on-domain') : fail('llms', 'llms.txt on-domain');

home.includes('rel="canonical"') && home.includes('hreflang')
  ? pass('canonical', 'Canonical + hreflang on homepage')
  : fail('canonical', 'Canonical + hreflang on homepage');

home.includes('property="og:title"') && home.includes('property="og:image"') && home.includes('twitter:card')
  ? pass('social', 'Open Graph + Twitter cards')
  : fail('social', 'Open Graph + Twitter cards');

home.includes('application/ld+json')
  ? pass('schema-home', 'JSON-LD on homepage')
  : fail('schema-home', 'JSON-LD on homepage');

/about/.test(about) && /editorial-standards|Jamie Cole/i.test(about)
  ? pass('eeat', 'E-E-A-T author / policy on About')
  : fail('eeat', 'E-E-A-T author / policy on About');

!home.includes('name="keywords"')
  ? pass('no-keywords', 'Meta keywords removed (Agentic: low value)')
  : fail('no-keywords', 'Meta keywords still present');

/Disallow: \/go\//.test(robots)
  ? pass('checkout-block', 'Checkout /go/ disallowed')
  : fail('checkout-block', 'Checkout /go/ disallowed');

const broken = checks.filter((c) => !c.ok);
const md = [
  '# Agentic SEO Audit — cheatslol.com',
  '',
  `Generated: ${new Date().toISOString().slice(0, 10)}`,
  '',
  'Framework: [Agentic-SEO-Skill](https://github.com/Bhanunamikaze/Agentic-SEO-Skill) (Node-aligned baseline).',
  '',
  '## Issue register',
  '',
  '| Status | Check | Notes |',
  '|--------|-------|-------|',
  ...checks.map((c) => `| ${c.ok ? '✓' : '✗'} | ${c.label} | ${c.detail || (c.ok ? 'Pass' : 'Fail')} |`),
  '',
  `**Summary:** ${checks.length - broken.length}/${checks.length} passed.`,
  '',
  '## Performance (separate)',
  '',
  'See `docs/lighthouse-local-summary.json` and live PSI when deployment returns HTTP 200.',
  '',
].join('\n');

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, md);
fs.writeFileSync(
  path.join(root, 'docs', 'agentic-seo-audit.json'),
  JSON.stringify({ generatedAt: new Date().toISOString(), checks }, null, 2),
);
console.log(md);
process.exit(broken.length ? 1 : 0);