import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";

/** Internal, locale-less pathnames of the public site. */
export const publicPaths = [
  "/",
  "/news",
  "/news/international",
  "/admissions",
  "/gallery",
  "/museum",
  "/education-quality",
  "/gis-day",
  "/contact",
] as const;

export type PublicPath = (typeof publicPaths)[number];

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

/** Standard page metadata: localized title/description, canonical, hreflang and Open Graph. */
export async function pageMetadata({
  locale,
  href,
  title,
  description,
}: {
  locale: Locale;
  href: PublicPath;
  title?: string;
  description: string;
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: title ?? { absolute: t("homeTitle") },
    description,
    alternates: alternates(locale, href),
    openGraph: {
      title: title ?? t("homeTitle"),
      description,
      url: absoluteUrl(locale, href),
    },
  };
}
