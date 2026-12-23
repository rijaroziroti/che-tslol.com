/** Unique forum search snippets. Descriptions stay at or below 150 characters. */
export interface ForumPostMeta {
  title: string;
  description: string;
}

export const FORUM_POST_META: Record<string, ForumPostMeta> = {
  'admin-official': { title: 'Do Practice Commands Work in Ranked LoL?', description: 'See the community answer on League of Legends practice commands, host access and why ranked matches work differently.' },
  'practice-console': { title: 'Where Is the League of Legends Practice Key?', description: 'Having trouble with a practice key? Read the discussion about key settings, host access and supported practice options.' },
  'aim-drill-safe': { title: 'How to Practice League of Legends Aim Safely', description: 'Read community tips for repeating the same League of Legends practice drill without putting a ranked match on the line.' },
  'after-patch': { title: 'League of Legends Updated: What to Check?', description: 'See what the community checks after a League of Legends update, from status notes to a short practice test.' },
  'lite-or-pro': { title: 'League of Legends Lite or Pro: Forum Advice', description: 'Compare community questions about League of Legends Lite and Pro before choosing a tier or reading the full product guide.' },
  'aim-drill-host': { title: 'Can You Practice LoL Team Fights Offline?', description: 'Read practical tips for setting up repeatable League of Legends team fight practice without a ranked result at stake.' },
  'aim-modules': { title: 'Which League of Legends Tier Has Aim Tools?', description: 'See how forum members compare League of Legends Lite and Pro features, then check the current product details.' },
  'esp-include': { title: 'What Is Included in League of Legends ESP?', description: 'Browse the forum answer on player markers, map details and which League of Legends ESP options to check before buying.' },
  'esp-setup': { title: 'First League of Legends ESP Setup: Where to Start', description: 'Get simple forum tips for a readable League of Legends ESP display, including color choices and reducing clutter.' },
  'fov-settings': { title: 'League of Legends FOV: What Feels Natural?', description: 'Read community advice on changing League of Legends FOV gradually and comparing the same practice scenario.' },
  'aim-smooth': { title: 'LoL Aim Smoothing: What Does It Change?', description: 'Learn what smoothing means in League of Legends tool settings and why changing one option at a time helps.' },
  'shot-timing-drill': { title: 'Test League of Legends Timing Outside Ranked', description: 'See how players compare timing settings in practice before trying changes in a League of Legends ranked match.' },
  'elite-tools': { title: 'League of Legends Lite vs Pro Upgrades', description: 'Read a community comparison of League of Legends Lite, Pro and utility options before exploring current product pages.' },
  'lite-pro': { title: 'League of Legends Lite vs Pro in Plain English', description: 'See the forum discussion on League of Legends product tiers, feature differences and what to check before checkout.' },
  'skin-info': { title: 'League of Legends Skin Preview: What Changes?', description: 'Find out what a League of Legends skin preview changes locally and what other players may still see.' },
  'anti-cheat-init': { title: 'League of Legends Anti Cheat Startup Error', description: 'Read the forum discussion on League of Legends startup errors and how to check official support before assuming a ban.' },
  'eac-init': { title: 'LoL Vanguard Error: Ban or Setup Problem?', description: 'See why a Vanguard startup message does not always mean a ban and which basic League of Legends checks come first.' },
  'ext-loader': { title: 'What Is an External League of Legends Loader?', description: 'Read a simple forum explanation of external League of Legends loaders, access steps and update checks.' },
  'stream-check': { title: 'Will LoL ESP Show in an OBS Recording?', description: 'Read how community members test League of Legends overlays with a saved OBS recording before going live.' },
  'hwid-check': { title: 'LoL Hardware Restriction: What to Check First', description: 'See why account and device restrictions need different next steps before choosing a League of Legends recovery product.' },
  'pre-install': { title: 'Before Installing LoL Tools: Forum Checklist', description: 'Review the community checklist for League of Legends product status, PC requirements and the official setup guide.' },
  'choose-tier': { title: 'Which League of Legends Cheat Tier Fits?', description: 'Browse community advice on League of Legends tiers and compare current features before making a purchase.' },
};

export function getForumPostMeta(slug: string): ForumPostMeta | undefined {
  return FORUM_POST_META[slug];
}
