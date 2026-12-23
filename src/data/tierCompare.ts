/** Indexable tier matrix for products hub (Lite + Pro only). */
export const TIER_COMPARE_ROWS: {
  feature: string;
  lite: string;
  pro: string;
}[] = [
  { feature: "Player ESP, roles & distance", lite: "Yes", pro: "Yes" },
  { feature: "Map / minimap overlay", lite: "Yes", pro: "Yes" },
  { feature: "FOV camera helper", lite: "Yes", pro: "Yes" },
  { feature: "Stream-proof overlay", lite: "Yes", pro: "Yes" },
  { feature: "Loot & container ESP", lite: "Yes", pro: "Yes" },
  { feature: "Vehicle ESP", lite: "Yes", pro: "Yes" },
  { feature: "Soft aim / aim assist", lite: "—", pro: "Yes" },
  { feature: "Bone select & smoothing", lite: "—", pro: "Yes" },
  { feature: "Shot timing assist", lite: "—", pro: "Yes" },
  { feature: "Loot farm / grind helpers", lite: "—", pro: "Yes" },
  { feature: "Skin preview (client-side)", lite: "—", pro: "Add-on / unlock-all" },
];