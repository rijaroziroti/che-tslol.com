export interface CheckoutFeatureRow {
  title: string;
  description: string;
}

export const leagueCheckoutIncludedFeatures: CheckoutFeatureRow[] = [
  {
    title: 'League of Legends aim assist',
    description:
      'Review soft aim, smoothing, FOV and target-selection options for PC. Confirm the current module list and compatibility before checkout.',
  },
  {
    title: 'Enemy ESP & ESP overlays',
    description:
      'Compare player boxes, distance labels and team indicators. Available markers and display settings depend on the selected product.',
  },
  {
    title: 'Map and awareness options',
    description:
      'Review map, radar and awareness settings for League of Legends matches. Check the current product page for supported objects and filters.',
  },
  {
    title: 'Map overlay & radar',
    description:
      'Compare overlay scale, distance and visibility settings so the map remains readable during a match.',
  },
  {
    title: 'Lite and Pro options',
    description:
      'Lite focuses on awareness features; Pro lists additional aim options. Check compatibility, status and the seller listing before buying.',
  },
  {
    title: 'HWID spoofer + cleaner (separate checkout)',
    description:
      'A separate utility for device-related restrictions. Confirm its requirements and limitations with support before purchase.',
  },
  {
    title: 'status page + Discord support',
    description:
      'Check the League of Legends status page after updates and use the support channel for setup or order questions.',
  },
];

export const leagueCheckoutDeliverySteps = [
  'Confirm current loader status on the League of Legends status page.',
  'Check the selected product requirements and status before use.',
  'Review the partner checkout for the current price, license period, delivery time and refund terms.',
];
