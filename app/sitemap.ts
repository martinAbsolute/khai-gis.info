import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { absoluteUrl, publicPaths } from "@/lib/seo";

const priority: Partial<Record<(typeof publicPaths)[number], number>> = {
  "/": 1,
  "/admissions": 0.9,
  "/news": 0.8,
  "/contact": 0.7,
};

export default function sitemap(): MetadataRoute.Sitemap {
  // TODO(backend): add news posts and gallery albums from Convex.
  return publicPaths.flatMap((href) =>
    routing.locales.map((locale) => ({
      url: absoluteUrl(locale, href),
      changeFrequency: href === "/news" || href === "/" ? "weekly" : "monthly",
      priority: priority[href] ?? 0.5,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l, absoluteUrl(l, href)])),
      },
    })),
  );
}
