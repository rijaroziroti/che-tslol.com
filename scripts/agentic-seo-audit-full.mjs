/**
 * Agentic SEO Skill alignment — extended checks from
 * .agentic-seo-skill/resources/skills/seo-audit.md + quality-gates.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const dist = path.join(root, 'dist');
const checks = [];
const pass = (id, label, detail = '') => checks.push({ id, ok: true, label, detail });
const fail = (id, label, detail = '') => checks.push({ id, ok: false, label, detail });

function readHtml(rel) {
  const clean = rel.replace(/^\//, '');
  const p = clean.endsWith('.html')
    ? path.join(dist, clean)
    : path.join(dist, clean, 'index.html');
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
}

function titleOf(html) {
  return html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() ?? '';
}

function metaDesc(html) {
  return html.match(/name="description"[^>]+content="([^"]+)"/i)?.[1] ?? '';
}

function h1Count(html) {
  return (html.match(/<h1[\s>]/gi) ?? []).length;
}

function jsonLdTypes(html) {
  const types = new Set();
  for (const m of html.matchAll(/"@type"\s*:\s*"([^"]+)"/g)) types.add(m[1]);
  return [...types];
}

const run = (script) => {
  try {
    execSync(`node scripts/${script}`, { cwd: root, stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
};

if (!fs.existsSync(dist)) {
  console.error('Run npm run build first.');
  process.exit(1);
}

run('verify-site-seo.mjs') ? pass('verify', 'Core verify-site-seo') : fail('verify', 'Core verify-site-seo');
run('audit-seo-duplicates.mjs') ? pass('dup', 'Unique titles/descriptions') : fail('dup', 'Unique titles/descriptions');
run('audit-indexation.mjs') ? pass('index', 'Indexation matrix') : fail('index', 'Indexation matrix');
run('audit-all-links.mjs') ? pass('links', 'Sitemap + internal links') : fail('links', 'Sitemap + internal links');

const home = readHtml('index.html');
const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
const llms = fs.readFileSync(path.join(dist, 'llms.txt'), 'utf8');

const title = titleOf(home);
title.length >= 30 && title.length <= 65
  ? pass('title-len', 'Home title length (30–65)', `${title.length} chars`)
  : fail('title-len', 'Home title length (30–65)', `${title.length} chars: ${title}`);

const desc = metaDesc(home);
desc.length >= 50 && desc.length <= 160
  ? pass('desc-len', 'Home meta description length', `${desc.length} chars`)
  : fail('desc-len', 'Home meta description length', `${desc.length} chars`);

h1Count(home) === 1 ? pass('h1', 'Single H1 on homepage') : fail('h1', 'Single H1 on homepage', `count=${h1Count(home)}`);

const types = jsonLdTypes(home);
types.includes('WebSite') && types.includes('Organization')
  ? pass('schema-org', 'JSON-LD WebSite + Organization')
  : fail('schema-org', 'JSON-LD WebSite + Organization', types.join(', '));

/ChatGPT-User/i.test(robots) && /Disallow: \/go\//.test(robots)
  ? pass('robots-ai', 'robots.txt AI + /go/ rules')
  : fail('robots-ai', 'robots.txt AI + /go/ rules');

llms.includes('cheatslol.com') && !/(?:cheats-league\.net|cheatleague\.(?:net|com))/.test(llms)
  ? pass('llms', 'llms.txt canonical domain')
  : fail('llms', 'llms.txt canonical domain');

/<link[^>]+rel="preload"[^>]+as="image"[^>]+fetchpriority="high"/i.test(home)
  ? pass('lcp-preload', 'Hero image preload in HTML')
  : fail('lcp-preload', 'Hero image preload in HTML');

!home.includes('name="keywords"') ? pass('no-kw', 'No meta keywords') : fail('no-kw', 'Meta keywords present');

// Product sample schema
const lite = readHtml('products/league-cheats/lite/index.html');
jsonLdTypes(lite).some((t) => t === 'Product' || t === 'SoftwareApplication')
  ? pass('schema-product', 'Product schema on Lite page')
  : fail('schema-product', 'Product schema on Lite page', jsonLdTypes(lite).join(', '));

const blog = readHtml('blog/aimbot/index.html');
jsonLdTypes(blog).includes('BlogPosting')
  ? pass('schema-blog', 'BlogPosting on guide')
  : fail('schema-blog', 'BlogPosting on guide');

const weights = { technical: 25, content: 20, onpage: 15, schema: 15, perf: 10, images: 10, ai: 5 };
const byCat = {
  technical: ['verify', 'index', 'links', 'robots-ai', 'lcp-preload'],
  onpage: ['dup', 'title-len', 'desc-len', 'h1', 'no-kw'],
  schema: ['schema-org', 'schema-product', 'schema-blog'],
  ai: ['llms'],
};
let weighted = 0;
for (const [cat, ids] of Object.entries(byCat)) {
  const w = weights[cat] ?? 0;
  const subset = checks.filter((c) => ids.includes(c.id));
  if (!subset.length) continue;
  const pct = subset.filter((c) => c.ok).length / subset.length;
  weighted += w * pct;
}
const failed = checks.filter((c) => !c.ok);
const healthScore = failed.length === 0 ? 100 : Math.round(weighted);
const actionPlan = failed.map((c, i) => `${i + 1}. **${c.label}** — ${c.detail || 'Fix and rebuild'}`);

const fullReport = [
  '# FULL-AUDIT-REPORT (Agentic SEO Skill)',
  '',
  `Generated: ${new Date().toISOString().slice(0, 10)}`,
  '',
  `Framework: [Agentic-SEO-Skill](https://github.com/Bhanunamikaze/Agentic-SEO-Skill)`,
  '',
  `## SEO Health Score: **${healthScore}/100** (automated subset)`,
  '',
  'Business type detected: **E-commerce / software utilities** (league cheats SaaS-style catalog).',
  '',
  '### Issue register',
  '',
  '| Status | Check | Detail |',
  '|--------|-------|--------|',
  ...checks.map((c) => `| ${c.ok ? '✓' : '✗'} | ${c.label} | ${c.detail || (c.ok ? 'OK' : 'Fail')} |`),
  '',
  `**Passed:** ${checks.length - failed.length}/${checks.length}`,
  '',
].join('\n');

const actionMd = [
  '# ACTION-PLAN.md',
  '',
  'Prioritized fixes from Agentic SEO audit (automated).',
  '',
  failed.length ? '## Critical / High\n' + actionPlan.join('\n') : '## No automated failures\n\nDeploy `dist/` and monitor live PSI.',
  '',
  '## Medium (ongoing)',
  '- Refresh reviews and patch-day guides after game updates.',
  '- Run `node scripts/compare-live-local.mjs` after each deploy.',
  '',
].join('\n');

fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs', 'FULL-AUDIT-REPORT.md'), fullReport);
fs.writeFileSync(path.join(root, 'docs', 'ACTION-PLAN.md'), actionPlan.length ? actionMd : actionMd);
fs.writeFileSync(
  path.join(root, 'docs', 'agentic-seo-audit-full.json'),
  JSON.stringify({ healthScore, checks }, null, 2),
);

try {
  execSync('node scripts/agentic-seo-audit.mjs', { cwd: root, stdio: 'pipe' });
} catch {
  /* baseline may exit 1 if extended checks fail */
}

console.log(fullReport);
process.exit(failed.length ? 1 : 0);
