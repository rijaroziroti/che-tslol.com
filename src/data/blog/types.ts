import type { BlogPost } from '../../i18n/types';

export type BlogBlock =
  | { type: 'h2' | 'h3' | 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'cta'; title: string; text: string; href: string }
  | { type: 'image'; src: string; alt: string; caption?: string };

export interface BlogFaq {
  q: string;
  a: string;
}

export interface BlogPostFull extends BlogPost {
  featured?: boolean;
  author?: string;
  /** Accessible alt text for the cover / operator image. */
  imageAlt?: string;
  /** Full document title (≤60 chars). When set, used instead of pageTitle(title). */
  seoTitle?: string;
  /** Primary guide this keyword post supports (canonical depth URL). */
  supportOf?: string;
  /** Article-specific FAQ — used for on-page FAQ + FAQPage schema when present. */
  faqs?: BlogFaq[];
  body: BlogBlock[];
}
