/**
 * One primary URL per search intent — use on hub pages and internal linking.
 * Secondary URLs support the primary; long-tail supporting blogs stay indexable with self-canonicals.
 */
export interface SeoIntentRow {
  intent: string;
  primaryPath: string;
  primaryLabel: string;
  secondary: { path: string; label: string }[];
  rule: string;
}

export const SEO_INTENT_MAP: SeoIntentRow[] = [
  {
    intent: 'Buy / transactional league cheats',
    primaryPath: '/products/league-cheats/',
    primaryLabel: 'Products hub',
    secondary: [
      { path: '/products/league-cheats/pro/', label: 'Pro aim assist' },
      { path: '/products/league-cheats/lite/', label: 'Lite ESP' },
      { path: '/blog/buy-guide/', label: 'Subscription worth it?' },
      { path: '/status/', label: 'Loader status' },
    ],
    rule: 'Money intent → hub or tier page; always check status before checkout.',
  },
  {
    intent: 'Safe / status / ban risk',
    primaryPath: '/blog/are-league-cheats-safe/',
    primaryLabel: 'Are league cheats safe?',
    secondary: [
      { path: '/status/', label: 'status page' },
      { path: '/blog/patch-day/', label: 'Patch day' },
    ],
    rule: 'Safety hub is primary; undetected / anti-cheat keyword posts are separate indexable support URLs.',
  },
  {
    intent: 'HWID / hardware ban recovery',
    primaryPath: '/products/league-cheats/hwid-spoofer/',
    primaryLabel: 'HWID Spoofer product',
    secondary: [
      { path: '/blog/hwid/', label: 'HWID setup guide' },
      { path: '/products/league-cheats/utilities/', label: 'Utilities hub' },
    ],
    rule: 'Commercial HWID queries → product; how-to → blog.',
  },
  {
    intent: 'Account / UGC recovery',
    primaryPath: '/products/league-cheats/ugc/',
    primaryLabel: 'UGC product',
    secondary: [{ path: '/products/league-cheats/utilities/', label: 'Utilities hub' }],
    rule: 'UGC buy intent stays on UGC.',
  },
  {
    intent: 'Aim assist / aim assist how-to',
    primaryPath: '/blog/aimbot/',
    primaryLabel: 'Soft aim guide',
    secondary: [
      { path: '/blog/bones/', label: 'Bone priority' },
      { path: '/blog/fov/', label: 'FOV tuning' },
      { path: '/products/league-cheats/pro/', label: 'Pro tier' },
    ],
    rule: 'Silent/magic bullet URL is noindex → /blog/aimbot/; deep tuning stays on aimbot guide.',
  },
  {
    intent: 'ESP / ESP how-to',
    primaryPath: '/blog/esp/',
    primaryLabel: 'ESP guide',
    secondary: [
      { path: '/blog/loot/', label: 'Loot ESP' },
      { path: '/blog/map-overlay/', label: 'Map overlay' },
      { path: '/products/league-cheats/lite/', label: 'Lite tier' },
    ],
    rule: 'Buy-ESP support URL is noindex → /blog/esp/; setup depth stays on ESP guide.',
  },
  {
    intent: 'Tier comparison / what to buy',
    primaryPath: '/blog/lite-vs-pro/',
    primaryLabel: 'Lite vs Pro',
    secondary: [
      { path: '/products/league-cheats/', label: 'Products hub' },
      { path: '/blog/buy-guide/', label: 'Lite vs Pro renewals' },
    ],
    rule: 'Legacy /elite/ URL redirects or noindexes here.',
  },
  {
    intent: 'Loader status / patch day',
    primaryPath: '/status/',
    primaryLabel: 'status page',
    secondary: [{ path: '/blog/patch-day/', label: 'Patch-day checklist (primary)' }],
    rule: 'Status is truth after anti-cheat updates; league-patch-day-checklist is noindex → patch-day.',
  },
  {
    intent: 'Map overlay / minimap hack',
    primaryPath: '/blog/map-overlay/',
    primaryLabel: 'Map overlay guide',
    secondary: [
      { path: '/blog/esp/', label: 'ESP guide' },
      { path: '/blog/vehicles/', label: 'Vehicle ESP' },
    ],
    rule: 'Map overlay intent stays on map-overlay guide.',
  },
  {
    intent: 'Buy combat assist / Official server cheats',
    primaryPath: '/blog/buy-league-combat-assist-ranked/',
    primaryLabel: 'Buy Official server combat assist',
    secondary: [
      { path: '/blog/league-combat-assist-esp-explained/', label: 'Aim assist & ESP tuning' },
      { path: '/blog/loot/', label: 'Product guide' },
    ],
    rule: 'High-intent buyers → Official server checkout guide; tune on combat assist article.',
  },
  {
    intent: 'Free cheats / downloads',
    primaryPath: '/blog/free/',
    primaryLabel: 'Free cheats risks',
    secondary: [
      { path: '/blog/are-league-cheats-safe/', label: 'Safety guide' },
      { path: '/blog/buy-guide/', label: 'When to renew' },
    ],
    rule: 'Free-download intent → risk education, then safe checkout path.',
  },
];