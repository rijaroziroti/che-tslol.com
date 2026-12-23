/**
 * Editorial pass: league voice, strip Lite/Pro tier talk from blog + forum blobs.
 * Does not touch page SEO, UI strings, or products.ts tier routes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const FILES = [
  'src/data/blog/posts.ts',
  'src/data/blog/keyword-posts.ts',
  'src/data/blog/feature-guide-posts.ts',
  'src/data/forum.ts',
  'src/data/reviews.ts',
];

const REPLACEMENTS = [
  [/league Pro/g, 'league Cheats'],
  [/league Lite/g, 'league Cheats'],
  [/Lite vs Pro/gi, 'ESP vs bite assist'],
  [/lite vs pro/gi, 'ESP vs bite assist'],
  [/Lite\/Pro/g, 'main cheat'],
  [/Lite and Pro/gi, 'the main cheat'],
  [/Lite or Pro/gi, 'the right modules'],
  [/pick Lite or Pro/gi, 'pick the modules you need'],
  [/Compare Lite\/Pro\/Elite/gi, 'Compare features'],
  [/Lite\/Pro\/Elite/gi, 'feature set'],
  [/Elite is basically Pro\/Lite/gi, 'The bundle stacks'],
  [/Elite is worth it over Pro/gi, 'extra modules worth it'],
  [/Is Elite worth it over Pro/gi, 'Are extra modules worth it'],
  [/which tier/gi, 'which modules'],
  [/Which tier/g, 'Which modules'],
  [/Every tier/gi, 'Every module pack'],
  [/each tier/gi, 'each module group'],
  [/by tier/gi, 'by feature'],
  [/features by tier/gi, 'feature overview'],
  [/on Lite/gi, 'with ESP only'],
  [/on Pro/gi, 'with bite assist'],
  [/ships on Pro/gi, 'ships with bite assist'],
  [/Stacks with Lite/gi, 'Works with ESP'],
  [/Lite is the/gi, 'ESP is the'],
  [/Pro keeps/gi, 'Bite assist keeps'],
  [/Pro adds/gi, 'Bite assist adds'],
  [/Pro territory/gi, 'bite-assist territory'],
  [/Pro subscription/gi, 'combat module access'],
  [/Lite subscription/gi, 'ESP access'],
  [/not included in Lite\/Pro/gi, 'not included in the main combat license'],
  [/breakthrough/gi, 'objective'],
  [/conquest/gi, 'squad route'],
  [/sector cap/gi, 'objective defense'],
  [/Steel Path/gi, 'grow path'],
  [/ranked queue/gi, 'official server'],
  [/Competitive game/gi, 'official server'],
  [/medkit/gi, 'carcass'],
  [/MEDKIT/gi, 'CARCASS'],
  [/loot routes/gi, 'water and food routes'],
  [/container ESP/gi, 'resource ESP'],
  [/shield readouts/gi, 'stamina readouts'],
  [/health and shield/gi, 'health and stamina'],
  [/rifle and DMR/gi, 'carnivore bite range'],
  [/ADS/gi, 'sprint bite'],
  [/down-sight/gi, 'locked bite'],
  [/play bf/gi, 'play league'],
  [/play BF/gi, 'play league'],
  [/product: "league Pro"/g, 'product: "league Cheats"'],
  [/productHref: "\/products\/league-cheats\/pro\/"/g, 'productHref: "/products/league-cheats/"'],
  [/bought pro after/gi, 'bought access after'],
  [/pub conquest/gi, 'pub official'],
  [/in conquest/gi, 'on official'],
  [/—/g, ', '],
  [/–/g, ', '],
  [/\/blog\/lite-vs-pro\//g, '/blog/features/'],
  [/Which tier actually has aim assist/g, 'Do bite assist modules stack with ESP'],
  [/slug: "lite-or-pro"/g, 'slug: "aim-modules"'],
  [/\s{2,}/g, ' '],
];

function stripTierForumThreads(text) {
  const removeSlugs = ['elite-tools', 'lite-pro', 'choose-tier'];
  let out = text;
  for (const slug of removeSlugs) {
    const re = new RegExp(
      `guideDiscussion\\(\\{[^}]*slug:\\s*"${slug}"[^}]*\\}\\),\\s*`,
      'g',
    );
    out = out.replace(re, '');
  }
  return out;
}

for (const rel of FILES) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) continue;
  let text = fs.readFileSync(file, 'utf8');
  if (rel.includes('forum')) text = stripTierForumThreads(text);
  for (const [re, rep] of REPLACEMENTS) {
    text = text.replace(re, rep);
  }
  fs.writeFileSync(file, text);
  console.log('humanized', rel);
}