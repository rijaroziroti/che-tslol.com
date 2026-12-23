/**
 * Fetch league Supabase library images:
 * - Hero masters (homepage carousel): league library — refresh when FORCE_WF_HERO_FETCH=1.
 * - Blog / product galleries: same library — refresh when FORCE_WF_BLOG_FETCH=1.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const blogDir = path.join(root, 'public', 'images', 'blog');
const widths = [320, 400, 512, 640, 960];

const LEAGUE_BASE =
  'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Jinx_0.jpg';

const MASTERS = {
  showcase:
    `${LEAGUE_BASE}/0e78c912-900f-4849-91c9-74888510b61b/1794392257086-hgqo80-updated-showcase-league-league-cheat-hack-vlone-undetected-2-27-screenshot.webp`,
  beach:
    `${LEAGUE_BASE}/0e78c912-900f-4849-91c9-74888510b61b/1794391484424-tv4zy5-tropical-operator-survival-beach-gameplay.webp`,
  shoreline:
    `${LEAGUE_BASE}/0e78c912-900f-4849-91c9-74888510b61b/1794391470698-bvj1xo-tropical-operator-shoreline-adventure.webp`,
  jungleHud:
    `${LEAGUE_BASE}/0e78c912-900f-4849-91c9-74888510b61b/1794391132695-vcbksq-jungle-root-hunter-hud.webp`,
  league3: `${LEAGUE_BASE}/ad4c79ec-795c-4c4f-b7f2-4126c15eb0d4/1793458663436-u7jj0r-league3.webp`,
};

/** Homepage hero carousel */
const HERO_FETCH = [
  {
    id: 'league-hero-1',
    url: MASTERS.showcase,
    alt: 'league league cheat showcase with ESP overlay and HUD on PC',
    caption: 'Loader view',
    captionDesc: 'ESP and menu layers over live league gameplay',
  },
  {
    id: 'league-hero-2',
    url: MASTERS.beach,
    alt: 'Tropical operator survival beach gameplay on league',
    caption: 'Shoreline grow',
    captionDesc: 'Read the beach before you commit to a hunt',
  },
  {
    id: 'league-hero-3',
    url: MASTERS.shoreline,
    alt: 'Tropical operator shoreline adventure on league league',
    caption: 'Coast rotation',
    captionDesc: 'Spot subs and ambush lanes along the water',
  },
  {
    id: 'league-hero-4',
    url: MASTERS.jungleHud,
    alt: 'league jungle hunt with urban tactical HUD and overlay markers',
    caption: 'Jungle reads',
    captionDesc: 'HUD cues when roots and cover get dense',
  },
  {
    id: 'league-hero-5',
    url: MASTERS.league3,
    alt: 'league gameplay screenshot with cheat overlay on PC',
    caption: 'Field ESP',
    captionDesc: 'Player and threat markers in open terrain',
  },
];

/** Blogs, product slides — reuse hero masters */
const BLOG_FETCH = [
  { id: 'league-shot-1', url: MASTERS.showcase, alt: HERO_FETCH[0].alt },
  { id: 'league-shot-2', url: MASTERS.beach, alt: HERO_FETCH[1].alt },
  { id: 'league-shot-3', url: MASTERS.shoreline, alt: HERO_FETCH[2].alt },
  { id: 'league-shot-4', url: MASTERS.jungleHud, alt: HERO_FETCH[3].alt },
  { id: 'league-shot-5', url: MASTERS.league3, alt: HERO_FETCH[4].alt },
  { id: 'league-shot-6', url: MASTERS.showcase, alt: HERO_FETCH[0].alt },
  { id: 'league-shot-7', url: MASTERS.jungleHud, alt: HERO_FETCH[3].alt },
];

const RAID_BASE = `${LEAGUE_BASE}/225f6a30-6122-4c29-9cf0-e9e2b7459c9b`;

/** Products hub in-raid flip cards */
const GALLERY_FETCH = [
  {
    id: 'league-gallery-1',
    url: `${RAID_BASE}/1796679628275-7k20v8-league1.webp`,
    alt: 'league in-raid screenshot with cheat overlay league1',
  },
  {
    id: 'league-gallery-2',
    url: `${RAID_BASE}/1796679645625-r9fgt2-league2.webp`,
    alt: 'league in-raid gameplay with ESP markers league2',
  },
  {
    id: 'league-gallery-3',
    url: `${RAID_BASE}/1796679664412-j77b1q-league3.webp`,
    alt: 'league in-raid combat with overlay HUD league3',
  },
];

fs.mkdirSync(blogDir, { recursive: true });

async function download(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function writeDerivatives(item, buf, sharp) {
  const master = path.join(blogDir, `${item.id}.webp`);
  await sharp(buf).webp({ quality: 82, effort: 6 }).toFile(master);
  await sharp(buf)
    .resize({ width: 1200, height: 630, fit: 'cover', position: 'centre' })
    .webp({ quality: 78 })
    .toFile(path.join(blogDir, `${item.id}-og.webp`));
  for (const width of widths) {
    await sharp(buf)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 68 })
      .toFile(path.join(blogDir, `${item.id}-${width}.webp`));
  }
}

async function fetchSet(list, { skipIfPresent, label }) {
  const { default: sharp } = await import('sharp');
  for (const item of list) {
    const master = path.join(blogDir, `${item.id}.webp`);
    if (skipIfPresent && fs.existsSync(master)) {
      process.stdout.write(`${item.id} (cached) `);
      continue;
    }
    process.stdout.write(item.id);
    const buf = await download(item.url);
    await writeDerivatives(item, buf, sharp);
    process.stdout.write(' ok ');
  }
  console.log(`\n${label}`);
}

const forceBlog = process.env.FORCE_WF_BLOG_FETCH === '1' || process.env.FORCE_OW2_FETCH === '1';
const forceHero = process.env.FORCE_WF_HERO_FETCH === '1' || process.env.FORCE_OW2_FETCH === '1';

const heroMissing = HERO_FETCH.some((item) => !fs.existsSync(path.join(blogDir, `${item.id}.webp`)));
if (heroMissing || forceHero) {
  await fetchSet(HERO_FETCH, { skipIfPresent: false, label: `Hero carousel (${HERO_FETCH.length} shots).` });
} else {
  console.log('Hero masters present; set FORCE_WF_HERO_FETCH=1 to refresh.');
}

const blogMissing = BLOG_FETCH.some((item) => !fs.existsSync(path.join(blogDir, `${item.id}.webp`)));
if (blogMissing || forceBlog) {
  await fetchSet(BLOG_FETCH, { skipIfPresent: false, label: `Blog WF library (${BLOG_FETCH.length} shots).` });
} else {
  console.log('Blog WF masters present; set FORCE_WF_BLOG_FETCH=1 to refresh from Supabase.');
}

const galleryMissing = GALLERY_FETCH.some((item) => !fs.existsSync(path.join(blogDir, `${item.id}.webp`)));
if (galleryMissing || forceBlog) {
  await fetchSet(GALLERY_FETCH, { skipIfPresent: false, label: `Gallery WF shots (${GALLERY_FETCH.length}).` });
} else {
  console.log('Gallery masters present; set FORCE_WF_BLOG_FETCH=1 to refresh.');
}

/** Remove stale blog files not in operator or blog sets. */
const keep = new Set([
  ...HERO_FETCH.flatMap((i) => [
    `${i.id}.webp`,
    `${i.id}-og.webp`,
    ...widths.map((w) => `${i.id}-${w}.webp`),
  ]),
  ...BLOG_FETCH.flatMap((i) => [
    `${i.id}.webp`,
    `${i.id}-og.webp`,
    ...widths.map((w) => `${i.id}-${w}.webp`),
  ]),
  ...GALLERY_FETCH.flatMap((i) => [
    `${i.id}.webp`,
    `${i.id}-og.webp`,
    ...widths.map((w) => `${i.id}-${w}.webp`),
  ]),
]);

let pruned = 0;
for (const name of fs.readdirSync(blogDir)) {
  if (!/\.webp$/i.test(name)) continue;
  if (keep.has(name)) continue;
  if (!name.startsWith('league-')) continue;
  fs.unlinkSync(path.join(blogDir, name));
  pruned++;
}
console.log(`Pruned ${pruned} unused blog derivative(s).`);