import type { Locale } from "@/i18n/routing";

/**
 * News data access. Posts will live in Convex (seeded from the old Django
 * database); until then every list is empty and pages render their empty state.
 */

export type NewsCategory = "events" | "international" | "articles" | "studentLife";

export type NewsPost = {
  slug: string;
  title: string;
  excerpt: string;
  date: string; // ISO date
  category: NewsCategory;
  cover?: { src: string; alt: string };
};

export async function getLatestPosts(_locale: Locale, _limit = 3): Promise<NewsPost[]> {
  // TODO(backend): query Convex.
  return [];
}

export async function getPosts(
  _locale: Locale,
  _options: { category?: NewsCategory } = {},
): Promise<NewsPost[]> {
  // TODO(backend): query Convex, paginated.
  return [];
}
