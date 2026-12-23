/** Build-time URLs for critical self-hosted WOFF2 (font preload in BaseLayout). */
import manrope400 from '@fontsource/manrope/files/manrope-latin-400-normal.woff2?url';
import rajdhani700 from '@fontsource/rajdhani/files/rajdhani-latin-700-normal.woff2?url';

/** Body always; heading font on desktop only (mobile LCP is operator image — saves bandwidth). */
export const CRITICAL_FONT_PRELOADS = [
  { href: manrope400, type: 'font/woff2' as const },
  { href: rajdhani700, type: 'font/woff2' as const, media: '(min-width: 768px)' },
] as const;