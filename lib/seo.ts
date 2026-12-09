import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";

/** Public pages: their SEO key (messages Seo.<key>) and internal, locale-less pathname. */
export const seoPages = {
  home: "/",
  admissions: "/admissions",
  news: "/news",
  international: "/news/international",
  gallery: "/gallery",
  museum: "/museum",
  educationQuality: "/education-quality",
  contact: "/contact",
  gisDay: "/gis-day",
} as const;

export type SeoPage = keyof typeof seoPages;
export type PublicPath = (typeof seoPages)[SeoPage];
export const publicPaths = Object.values(seoPages) as PublicPath[];

export function absoluteUrl(locale: Locale, href: string) {
  const path = getPathname({ locale, href });
  return `${siteUrl}${path === "/" ? "" : path}` || siteUrl;
}

export function alternates(locale: Locale, href: string): Metadata["alternates"] {
  return {
    canonical: absoluteUrl(locale, href),
    languages: {
      ...Object.fromEntries(routing.locales.map((l) => [l, absoluteUrl(l, href)])),
      "x-default": absoluteUrl(routing.defaultLocale, href),
    },
  };
}

/** The share card generated for a page (see app/og/[locale]/[file]/route.tsx). */
export function ogImageUrl(locale: Locale, page: SeoPage) {
  return `/og/${locale}/${page}.png`;
}

export const ogImageSize = { width: 1200, height: 630 } as const;

/**
 * A meta description from free text: whitespace collapsed and cut at a word to at most
 * `max` characters (search results show about 155), or `fallback` when there is no text.
 */
export function metaDescription(text: string | undefined, fallback: string, max = 155) {
  const clean = (text ?? "").replace(/\s+/g, " ").trim();
  if (!clean) return fallback;
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:–—-]+$/, "")}…`;
}

/**
 * Complete metadata for a public page: SEO title and description, canonical and hreflang,
 * and the full Open Graph and Twitter set. A page's `openGraph` replaces the layout's
 * entirely in Next.js, so every field is set here rather than inherited.
 */
export async function pageMetadata({ locale, page }: { locale: Locale; page: SeoPage }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Seo" });
  const tm = await getTranslations({ locale, namespace: "Metadata" });
  const href = seoPages[page];
  const title = t(`${page}.title`);
  const description = t(`${page}.description`);
  // The home title already names the department; other pages get the "| Кафедра 407 ХАІ" suffix.
  const fullTitle = page === "home" ? title : tm("titleTemplate").replace("%s", title);
  const image = {
    url: ogImageUrl(locale, page),
    ...ogImageSize,
    alt: fullTitle,
    type: "image/png",
  };

  return {
    title: page === "home" ? { absolute: title } : title,
    description,
    alternates: alternates(locale, href),
    openGraph: {
      type: "website",
      siteName: tm("siteName"),
      locale: locale === "uk" ? "uk_UA" : "en_US",
      alternateLocale: locale === "uk" ? ["en_US"] : ["uk_UA"],
      title: fullTitle,
      description,
      url: absoluteUrl(locale, href),
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
  };
}
