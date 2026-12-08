import type { useTranslations } from "next-intl";

type NavKey = Parameters<ReturnType<typeof useTranslations<"Nav">>>[0];

export type NavLink = { key: NavKey; href: string };

/** Top-level links shown directly in the header. */
export const primaryLinks: NavLink[] = [
  { key: "news", href: "/news" },
  { key: "admissions", href: "/admissions" },
  { key: "gallery", href: "/gallery" },
];

/** The "Sections" dropdown. */
export const sectionLinks: NavLink[] = [
  { key: "about", href: "/#about" },
  { key: "programs", href: "/#programs" },
  { key: "team", href: "/#team" },
  { key: "international", href: "/news/international" },
  { key: "museum", href: "/museum" },
  { key: "gisDay", href: "/gis-day" },
  { key: "educationQuality", href: "/education-quality" },
  { key: "partners", href: "/#partners" },
];
