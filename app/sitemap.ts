import type { MetadataRoute } from "next";
import { routing, type Locale } from "@/i18n/routing";
import type { AlbumKind } from "@/convex/model";
import { getPublishedAlbumSlugs, getPublishedPostSlugs } from "@/lib/content-source";
import { absoluteUrl, publicPaths } from "@/lib/seo";

type Entry = { href: string; locales: readonly Locale[]; lastModified?: number };

/** One <url> per language the page exists in, each listing every language and x-default (Ukrainian). */
function urls({ href, locales, lastModified }: Entry): MetadataRoute.Sitemap {
  const languages = {
    ...Object.fromEntries(locales.map((l) => [l, absoluteUrl(l, href)])),
    "x-default": absoluteUrl(locales.includes("uk") ? "uk" : locales[0], href),
  };
  return locales.map((locale) => ({
    url: absoluteUrl(locale, href),
    ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
    alternates: { languages },
  }));
}

/** Public pages, news posts, galleries and museum collections. /admin is never listed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, galleries, museums] = await Promise.all([
    getPublishedPostSlugs(),
    getPublishedAlbumSlugs("gallery"),
    getPublishedAlbumSlugs("museum"),
  ]);
  const localesOf = (hasEn: boolean): readonly Locale[] => (hasEn ? routing.locales : ["uk"]);
  const albums = (kind: AlbumKind, list: typeof galleries): Entry[] =>
    list.map((a) => ({ href: `/${kind}/${a.slug}`, locales: localesOf(a.hasEn), lastModified: a.updatedAt }));

  return [
    ...publicPaths.map((href) => ({ href, locales: routing.locales })),
    ...posts.map((p) => ({ href: `/news/${p.slug}`, locales: localesOf(p.hasEn), lastModified: p.updatedAt })),
    ...albums("gallery", galleries),
    ...albums("museum", museums),
  ].flatMap(urls);
}
