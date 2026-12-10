import { fetchQuery } from "convex/nextjs";
import { cacheLife, cacheTag } from "next/cache";
import { api } from "@/convex/_generated/api";
import type { Locale } from "@/i18n/routing";
import type { AlbumKind, NewsCategory } from "@/convex/model";

/*
 * Cached reads of published content from Convex for the public site.
 * Each read is tagged; Convex (via /api/revalidate) and the admin (via a
 * Server Action) expire the tag when content changes. The "content" cache
 * life (next.config.ts) is only a backstop: hourly in the background, and a
 * page keeps its last good copy for a month if Convex can't be reached.
 */

export const contentTags = ["posts", "albums", "staff"] as const;
export type ContentTag = (typeof contentTags)[number];

export async function getPublishedPosts(locale: Locale, category?: NewsCategory) {
  "use cache";
  cacheTag("posts");
  cacheLife("content");
  return await fetchQuery(api.posts.listPublished, { locale, category });
}

export async function getLatestPublishedPosts(locale: Locale, limit: number) {
  "use cache";
  cacheTag("posts");
  cacheLife("content");
  return await fetchQuery(api.posts.listPublished, { locale, limit });
}

export async function getPublishedPost(locale: Locale, slug: string) {
  "use cache";
  cacheTag("posts");
  cacheLife("content");
  return await fetchQuery(api.posts.getPublished, { locale, slug });
}

export async function getPublishedPostSlugs() {
  "use cache";
  cacheTag("posts");
  cacheLife("content");
  return await fetchQuery(api.posts.publishedSlugs, {});
}

export async function getPublishedAlbums(kind: AlbumKind, locale: Locale) {
  "use cache";
  cacheTag("albums");
  cacheLife("content");
  return await fetchQuery(api.albums.listPublished, { kind, locale });
}

export async function getPublishedAlbum(kind: AlbumKind, locale: Locale, slug: string) {
  "use cache";
  cacheTag("albums");
  cacheLife("content");
  return await fetchQuery(api.albums.getPublished, { kind, locale, slug });
}

export async function getPublishedAlbumSlugs(kind: AlbumKind) {
  "use cache";
  cacheTag("albums");
  cacheLife("content");
  return await fetchQuery(api.albums.publishedSlugs, { kind });
}

export async function getVisibleStaff(locale: Locale) {
  "use cache";
  cacheTag("staff");
  cacheLife("content");
  return await fetchQuery(api.staff.listVisible, { locale });
}
