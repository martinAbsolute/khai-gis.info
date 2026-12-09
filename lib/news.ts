import type { Locale } from "@/i18n/routing";
import type { NewsCategory } from "@/convex/model";
import { getLatestPublishedPosts, getPublishedPosts } from "@/lib/content-source";

export type { NewsCategory };

/** A post as the public lists show it. Posts are edited in /admin and stored in Convex. */
export type NewsPost = {
  slug: string;
  title: string;
  excerpt: string;
  /** The first paragraphs of the body, and whether the post goes on past them. */
  preview: { paragraphs: string[]; truncated: boolean };
  /**
   * The list shows the whole post (short text, no gallery or files), so lists
   * don't link to its page or offer "Read more"; it is read where it stands.
   */
  complete: boolean;
  date: string; // YYYY-MM-DD
  category: NewsCategory;
  /** Banner image: the homepage hero and the featured post. */
  cover?: { src: string; alt: string };
  /** The post's first photo, or the cover: list rows, as on the old blog. */
  photo?: { src: string; alt: string };
};

export const NEWS_PAGE_SIZE = 10;

/** Anchor of a post in the /news list, for posts read in place. */
export const postAnchor = (slug: string) => `post-${slug}`;

type Card = Awaited<ReturnType<typeof getPublishedPosts>>[number];

function toNewsPost(card: Card): NewsPost {
  return {
    slug: card.slug,
    title: card.title,
    excerpt: card.excerpt,
    preview: card.preview,
    complete: card.complete,
    date: card.date,
    category: card.category,
    cover: card.cover ? { src: card.cover.url, alt: card.title } : undefined,
    photo: card.photo
      ? { src: card.photo.url, alt: card.title }
      : card.cover
        ? { src: card.cover.url, alt: card.title }
        : undefined,
  };
}

export async function getLatestPosts(locale: Locale, limit = 3): Promise<NewsPost[]> {
  return (await getLatestPublishedPosts(locale, limit)).map(toNewsPost);
}

/** One page of posts (1-based), newest first, plus the page count. */
export async function getPosts(
  locale: Locale,
  { category, page = 1 }: { category?: NewsCategory; page?: number } = {},
): Promise<{ posts: NewsPost[]; page: number; pageCount: number }> {
  const all = await getPublishedPosts(locale, category);
  const pageCount = Math.max(1, Math.ceil(all.length / NEWS_PAGE_SIZE));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pageCount);
  const start = (current - 1) * NEWS_PAGE_SIZE;
  return { posts: all.slice(start, start + NEWS_PAGE_SIZE).map(toNewsPost), page: current, pageCount };
}
