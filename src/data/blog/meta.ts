import type { BlogBlock, BlogPostFull } from './types';

const WORDS_PER_MINUTE = 200;

function blockText(block: BlogBlock): string {
  switch (block.type) {
    case 'p':
    case 'h2':
    case 'h3':
      return block.text;
    case 'ul':
      return block.items.join(' ');
    case 'table':
      return [...block.headers, ...block.rows.flat()].join(' ');
    case 'cta':
      return `${block.title} ${block.text}`;
    case 'image':
      return block.caption ?? block.alt;
    default:
      return '';
  }
}

export function blogBodyWordCount(body: BlogBlock[]): number {
  const text = body
    .map(blockText)
    .join(' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return text ? text.split(' ').filter(Boolean).length : 0;
}

export function postWordCount(
  post: BlogPostFull | { title?: string; desc?: string; body?: BlogBlock[]; faqs?: { q: string; a: string }[] },
): number {
  const parts = [post.title ?? '', post.desc ?? ''];
  if (post.body?.length) parts.push(post.body.map(blockText).join(' '));
  if ('faqs' in post && post.faqs?.length) {
    parts.push(post.faqs.map((faq) => `${faq.q} ${faq.a}`).join(' '));
  }
  return blogBodyWordCount([{ type: 'p', text: parts.join(' ') } as BlogBlock]);
}

/** Reading time reflects the content currently published, not a manually assigned target. */
export function getEffectiveReadTime(
  post: BlogPostFull | { slug?: string; readTime: string; body?: BlogBlock[]; title?: string; desc?: string; faqs?: { q: string; a: string }[] },
): string {
  const words = postWordCount(post);
  return `${Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))} min read`;
}

/** Use each article's recorded publication date. */
export function getEffectivePublishDate(post: BlogPostFull): string {
  return post.date;
}

export function getEffectiveReadMinutes(post: BlogPostFull): number {
  const match = getEffectiveReadTime(post).match(/(\d+)/);
  return match ? Number(match[1]) : 0;
}
