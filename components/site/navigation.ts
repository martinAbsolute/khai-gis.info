import type { useTranslations } from "next-intl";

type NavKey = Parameters<ReturnType<typeof useTranslations<"Nav">>>[0];

export type NavLink = { key: NavKey; href: string };

/*
 * The site's information architecture, ordered by importance: applicants first
 * (the main reason people come), then who the department is, what it offers
 * current students, and the news, gallery and contact pages. Header, mobile
 * menu and footer are all built from these lists so they stay in step.
 */

export const admissionsLink: NavLink = { key: "admissions", href: "/admissions" };
export const newsLink: NavLink = { key: "news", href: "/news" };
export const galleryLink: NavLink = { key: "gallery", href: "/gallery" };
export const contactLink: NavLink = { key: "contacts", href: "/contact" };

/** "Department" menu: who we are. */
export const departmentLinks: NavLink[] = [
  { key: "about", href: "/#about" },
  { key: "programs", href: "/#programs" },
  { key: "team", href: "/#team" },
  { key: "partners", href: "/#partners" },
  { key: "international", href: "/news/international" },
  { key: "museum", href: "/museum" },
];

/** "Students" menu: pages for people already studying here. */
export const studentLinks: NavLink[] = [
  { key: "educationQuality", href: "/education-quality" },
  { key: "gisDay", href: "/gis-day" },
];

/** Footer: every standalone page as a plain link, so all of them are one click from anywhere. */
export const footerLinks: NavLink[] = [
  admissionsLink,
  newsLink,
  departmentLinks[4],
  galleryLink,
  departmentLinks[5],
  ...studentLinks,
  contactLink,
];
