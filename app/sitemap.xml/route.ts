import { routing, type Locale } from "@/i18n/routing";
import type { AlbumKind } from "@/convex/model";
import { getPublishedAlbumSlugs, getPublishedPostSlugs } from "@/lib/content-source";
import { absoluteUrl, publicPaths } from "@/lib/seo";

/*
 * /sitemap.xml: every public page, news post, gallery and museum collection, one <url> per
 * language with hreflang alternates (x-default is Ukrainian). /admin is never listed.
 * Written by hand rather than with app/sitemap.ts so it can point at /sitemap.xsl, which
 * makes browsers render it as a readable page; crawlers ignore the stylesheet.
 */

type Entry = { href: string; locales: readonly Locale[]; lastModified?: number };

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function urls({ href, locales, lastModified }: Entry) {
  const links = [
    ...locales.map((l) => [l, absoluteUrl(l, href)]),
    ["x-default", absoluteUrl(locales.includes("uk") ? "uk" : locales[0], href)],
  ]
    .map(([lang, url]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${escape(url)}"/>`)
    .join("\n");
  const lastmod = lastModified ? `\n    <lastmod>${new Date(lastModified).toISOString()}</lastmod>` : "";
  return locales.map((l) => `  <url>\n    <loc>${escape(absoluteUrl(l, href))}</loc>${lastmod}\n${links}\n  </url>`);
}

export async function GET() {
  const [posts, galleries, museums] = await Promise.all([
    getPublishedPostSlugs(),
    getPublishedAlbumSlugs("gallery"),
    getPublishedAlbumSlugs("museum"),
  ]);
  const localesOf = (hasEn: boolean): readonly Locale[] => (hasEn ? routing.locales : ["uk"]);
  const albums = (kind: AlbumKind, list: typeof galleries): Entry[] =>
    list.map((a) => ({ href: `/${kind}/${a.slug}`, locales: localesOf(a.hasEn), lastModified: a.updatedAt }));

  const entries: Entry[] = [
    ...publicPaths.map((href) => ({ href, locales: routing.locales })),
    ...posts.map((p) => ({ href: `/news/${p.slug}`, locales: localesOf(p.hasEn), lastModified: p.updatedAt })),
    ...albums("gallery", galleries),
    ...albums("museum", museums),
  ];

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries.flatMap(urls),
    "</urlset>",
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
