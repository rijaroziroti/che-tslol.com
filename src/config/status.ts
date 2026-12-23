/**
 * Product availability is maintained manually. Do not imply a live check.
 */

export type StatusLevel = 'online' | 'updating' | 'offline';

export interface StatusProductLine {
  id: string;
  name: string;
  status: StatusLevel;
  detail: string;
  href: string;
}

export const STATUS_LABEL: Record<StatusLevel, string> = {
  online: 'Online',
  updating: 'Updating',
  offline: 'Offline',
};

/** Overall store health shown on /status/ and the operator pill when online. */
export const LIVE_STATUS_OVERALL: StatusLevel = 'online';

export const LIVE_STATUS_HEADLINE =
  'Loader and portal status for the current League of Legends PC build.';

export const LIVE_STATUS_PRODUCTS: StatusProductLine[] = [
  {
    id: 'lite',
    name: 'League Lite',
    status: 'online',
    detail: 'Player ESP, map overlay, FOV',
    href: '/products/league-cheats/lite/',
  },
  {
    id: 'pro',
    name: 'League Pro',
    status: 'online',
    detail: 'Soft aim + full Lite stack',
    href: '/products/league-cheats/pro/',
  },
  {
    id: 'skin',
    name: 'Skin Changer',
    status: 'online',
    detail: 'Local cosmetic preview',
    href: '/products/league-cheats/unlock-all/',
  },
  {
    id: 'hwid',
    name: 'HWID Spoofer',
    status: 'online',
    detail: 'Spoof workflow + portal guide',
    href: '/products/league-cheats/hwid-spoofer/',
  },
  {
    id: 'ugc',
    name: 'UGC Recovery',
    status: 'online',
    detail: 'Appeal workspace tools',
    href: '/products/league-cheats/ugc/',
  },
  {
    id: 'cloud-dma',
    name: 'Cloud DMA',
    status: 'online',
    detail: 'External routing add-on - see utilities hub',
    href: '/products/league-cheats/utilities/',
  },
];
