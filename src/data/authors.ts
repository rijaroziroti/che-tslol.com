/** Site-level editorial attribution until individual contributors are verified. */
export interface SiteAuthor {
  name: string;
  role: string;
  profilePath: string;
  bio?: string;
}

export const EDITORIAL_TEAM: SiteAuthor = {
  name: 'League of Legends Cheats Editorial Team',
  role: 'Product guides, setup information and corrections',
  profilePath: '/about/#editorial-team',
  bio: 'For corrections or questions about a guide, contact support with the page URL and the detail that needs review.',
};

export const EDITORIAL_AUTHORS: SiteAuthor[] = [EDITORIAL_TEAM];

export function resolveBlogAuthor(_displayName?: string, _slug?: string): SiteAuthor {
  return EDITORIAL_TEAM;
}
