import type { IconName } from '../components/icons/types';

export interface ProductFeatureBullet {
  title: string;
  desc: string;
}

export interface ProductFeatureFlipCard {
  index: number;
  num: string;
  title: string;
  icon: IconName;
  bullets: ProductFeatureBullet[];
  viz: 'combat' | 'vision' | 'intel' | 'stealth' | 'hwid' | 'qol';
}

/** Layout and copy aligned to reference feature-card grid (front text / back HUD). */
export const PRODUCT_FEATURE_FLIP_CARDS: ProductFeatureFlipCard[] = [
  {
    index: 0,
    num: '01',
    title: 'Combat & aim',
    icon: 'stepCrosshair',
    viz: 'combat',
    bullets: [
      {
        title: 'Soft aim pull',
        desc: 'Natural, humanized pull toward valid targets.',
      },
      {
        title: 'Ability timing',
        desc: 'Helps time abilities when a valid target is in range.',
      },
      {
        title: 'Target selection',
        desc: 'Prioritize the champion you want to engage.',
      },
    ],
  },
  {
    index: 1,
    num: '02',
    title: 'Vision & clarity',
    icon: 'eye',
    viz: 'vision',
    bullets: [
      {
        title: 'See teammates & foes',
        desc: 'Clean outlines with tags you can read at a glance.',
      },
      {
        title: 'Objective timers',
        desc: 'Track key map objectives and respawn windows.',
      },
      {
        title: 'Ability warnings',
        desc: 'Heads-up alerts for key enemy ability use.',
      },
    ],
  },
  {
    index: 2,
    num: '03',
    title: 'Match intel & ESP',
    icon: 'skeletonEsp',
    viz: 'intel',
    bullets: [
      {
        title: 'ESP outlines',
        desc: 'Champion position cues around the map.',
      },
      {
        title: 'Objective tracker',
        desc: 'Dragon and Baron timing without tabbing out.',
      },
      {
        title: 'Route & flank cues',
        desc: 'Light map cues for rotations and ganks.',
      },
    ],
  },
  {
    index: 3,
    num: '04',
    title: 'Stealth & loader',
    icon: 'streamProof',
    viz: 'stealth',
    bullets: [
      {
        title: 'Stream-proof view',
        desc: 'Invisible to OBS, Discord, and typical capture.',
      },
      {
        title: 'Skin previews',
        desc: 'Local cosmetic previews before you equip.',
      },
      {
        title: 'Fast updates',
        desc: 'Self-updating builds after patches land.',
      },
    ],
  },
  {
    index: 4,
    num: '05',
    title: 'HWID spoofer',
    icon: 'toolkitSpoofers',
    viz: 'hwid',
    bullets: [
      {
        title: 'ID refresh',
        desc: 'One-click hardware refresh when you need it.',
      },
      {
        title: 'Trace cleanup',
        desc: 'Automated wipe of leftover registry traces.',
      },
      {
        title: 'Clean reset',
        desc: 'Hardware state guard across reboots.',
      },
    ],
  },
  {
    index: 5,
    num: '06',
    title: 'Quality of life',
    icon: 'toolkitQol',
    viz: 'qol',
    bullets: [
      {
        title: 'Cloud presets',
        desc: 'Save and sync layouts across your PCs.',
      },
      {
        title: 'Warmup drills',
        desc: 'Practice overlays for short skillshot and movement drills.',
      },
      {
        title: 'Smooth alt-tab',
        desc: 'Multi-monitor stability when you swap apps.',
      },
    ],
  },
];
