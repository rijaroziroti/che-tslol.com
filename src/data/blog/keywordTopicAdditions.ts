import type { BlogBlock } from './types';

/** Additional answers for existing League of Legends guides. */
export const KEYWORD_TOPIC_ADDITIONS: Record<string, BlogBlock[]> = {
  'are-league-cheats-safe': [
    { type: 'h2', text: 'What people mean by League of Legends cheating' },
    { type: 'p', text: 'League of Legends cheating can describe unauthorized software, abuse of an exploit, or behavior that only looks suspicious in a clip. Read the actual feature list and Riot Games rules before making a decision. If you are reporting a player, keep the match context and use the official reporting tools.' },
  ],
  esp: [
    { type: 'h2', text: 'What does League of Legends wallhack usually mean?' },
    { type: 'p', text: 'Players sometimes use wallhack as a broad search term for extra visibility. In League of Legends, the useful question is whether a tool claims to show champion positions, wards, or map information and how it handles normal fog of war. Check the current product list before assuming a feature is included.' },
  ],
  vehicles: [
    { type: 'h2', text: 'Map awareness in League of Legends' },
    { type: 'p', text: 'League of Legends maps have lanes, jungle camps, wards, and major objectives. An awareness overlay should describe which of these it displays and whether information is available during the current match. Check the current module list for exact support.' },
  ],
  'map-overlay': [
    { type: 'h2', text: 'Map overlays and objective timers' },
    { type: 'p', text: 'A League of Legends map overlay can help organize lanes, rotations, wards, and objectives. Check whether the current product includes timers or other map features before buying. A screenshot alone cannot confirm live compatibility.' },
  ],
  'league-anti-cheat-undetected': [
    { type: 'h2', text: 'Which anti-cheat does League of Legends use?' },
    { type: 'p', text: 'League of Legends uses Riot Vanguard. Check Riot Games support and current patch notes for changes. A seller status label describes its own compatibility check and cannot guarantee account safety.' },
  ],
};
