import type { MetadataRoute } from "next";
import { routing, type Locale } from "@/i18n/routing";
import type { AlbumKind } from "@/convex/model";
import { getPublishedAlbumSlugs, getPublishedPostSlugs } from "@/lib/content-source";
import { absoluteUrl, publicPaths } from "@/lib/seo";

const priority: Partial<Record<(typeof publicPaths)[number], number>> = {
  "/": 1,
  "/admissions": 0.9,
  "/news": 0.8,
  "/contact": 0.7,
};

/** One entry per language the page exists in, each listing the others as alternates. */
function entries(
  href: string,
  locales: readonly Locale[],
  extra: Omit<MetadataRoute.Sitemap[number], "url" | "alternates">,
): MetadataRoute.Sitemap {
  return locales.map((locale) => ({
    url: absoluteUrl(locale, href),
    ...extra,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, absoluteUrl(l, href)])) },
  }));
}

/** Public pages, news posts, galleries and museum collections. /admin is never listed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = publicPaths.flatMap((href) =>
    entries(href, routing.locales, {
      changeFrequency: href === "/news" || href === "/" ? "weekly" : "monthly",
      priority: priority[href] ?? 0.5,
    }),
  );

  const [posts, galleries, museums] = await Promise.all([
    getPublishedPostSlugs(),
    getPublishedAlbumSlugs("gallery"),
    getPublishedAlbumSlugs("museum"),
  ]);
  const localesOf = (hasEn: boolean): Locale[] => (hasEn ? [...routing.locales] : ["uk"]);

  const postEntries = posts.flatMap((post) =>
    entries(`/news/${post.slug}`, localesOf(post.hasEn), {
      lastModified: new Date(post.updatedAt),
      changeFrequency: "yearly",
      priority: 0.6,
    }),
  );
  const albumEntries = (kind: AlbumKind, albums: typeof galleries) =>
    albums.flatMap((album) =>
      entries(`/${kind}/${album.slug}`, localesOf(album.hasEn), {
        lastModified: new Date(album.updatedAt),
        changeFrequency: "yearly",
        priority: 0.4,
      }),
    );

  return [...pages, ...postEntries, ...albumEntries("gallery", galleries), ...albumEntries("museum", museums)];
}
