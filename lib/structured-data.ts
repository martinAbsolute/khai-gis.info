import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { bachelor, faqs, master, phd } from "@/lib/content/admissions";
import { getVisibleStaff } from "@/lib/content-source";
import { absoluteUrl, ogImageUrl, seoPages, type SeoPage } from "@/lib/seo";
import { contact, siteUrl, social } from "@/lib/site";

/*
 * Schema.org data for search and answer engines. Every page publishes one @graph whose
 * nodes point at each other by @id: the department (an EducationalOrganization inside
 * KhAI), the website, the page itself and its breadcrumb trail, plus page-specific nodes
 * (programmes and staff on the home page, the FAQ on admissions, the address on contact).
 */

type Node = Record<string, unknown>;

export const ids = {
  organization: `${siteUrl}/#organization`,
  university: "https://khai.edu/#organization",
  website: `${siteUrl}/#website`,
};

const pageTypes: Partial<Record<SeoPage, string>> = {
  contact: "ContactPage",
  news: "CollectionPage",
  international: "CollectionPage",
  gallery: "CollectionPage",
  educationQuality: "CollectionPage",
  admissions: "FAQPage",
};

/** The department, with address, phones and parent university. Referenced from every page. */
async function organization(locale: Locale): Promise<Node> {
  const tc = await getTranslations({ locale, namespace: "Common" });
  const tm = await getTranslations({ locale, namespace: "Metadata" });
  return {
    "@type": "EducationalOrganization",
    "@id": ids.organization,
    name: tc("department"),
    alternateName: [tc("departmentShort"), "KhAI GIS", "ХАІ ГІС", "Кафедра 407 ХАІ", "KhAI Department 407"],
    description: tm("description"),
    url: absoluteUrl(locale, "/"),
    logo: { "@type": "ImageObject", url: `${siteUrl}/images/brand/logo.png`, width: 1000, height: 721 },
    image: `${siteUrl}${ogImageUrl(locale, "home")}`,
    telephone: contact.phones.map((p) => p.tel),
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.street[locale],
      addressLocality: contact.city[locale],
      postalCode: contact.postalCode,
      addressCountry: "UA",
    },
    geo: { "@type": "GeoCoordinates", latitude: contact.coordinates.lat, longitude: contact.coordinates.lng },
    parentOrganization: {
      "@type": "CollegeOrUniversity",
      "@id": ids.university,
      name: tc("university"),
      url: "https://khai.edu/",
    },
    sameAs: [social.instagram.href, social.facebook.href, social.youtube.href, "https://khai.edu/kafedra-407"],
  };
}

async function website(locale: Locale): Promise<Node> {
  const tm = await getTranslations({ locale, namespace: "Metadata" });
  return {
    "@type": "WebSite",
    "@id": ids.website,
    url: siteUrl,
    name: tm("siteName"),
    inLanguage: ["uk", "en"],
    publisher: { "@id": ids.organization },
  };
}

type Crumb = { name: string; href: string };

async function trailTo(locale: Locale, page: SeoPage): Promise<Crumb[]> {
  const t = await getTranslations({ locale, namespace: "Nav" });
  const ts = await getTranslations({ locale, namespace: "Seo" });
  const trail: Crumb[] = [{ name: t("home"), href: "/" }];
  if (page === "international") trail.push({ name: ts("news.title"), href: seoPages.news });
  if (page !== "home") trail.push({ name: ts(`${page}.title`), href: seoPages[page] });
  return trail;
}

async function breadcrumbs(locale: Locale, page: SeoPage): Promise<Node> {
  return breadcrumbList(locale, seoPages[page], await trailTo(locale, page));
}

/** Breadcrumbs for a news post or an album: its section's trail, then the item itself. */
export async function itemBreadcrumbs(locale: Locale, section: SeoPage, name: string, href: string): Promise<Node> {
  return {
    "@context": "https://schema.org",
    ...breadcrumbList(locale, href, [...(await trailTo(locale, section)), { name, href }]),
  };
}

function breadcrumbList(locale: Locale, href: string, trail: Crumb[]): Node {
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(locale, href)}#breadcrumb`,
    itemListElement: trail.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(locale, item.href),
    })),
  };
}

async function webPage(locale: Locale, page: SeoPage, extra: Node = {}): Promise<Node> {
  const ts = await getTranslations({ locale, namespace: "Seo" });
  const url = absoluteUrl(locale, seoPages[page]);
  return {
    "@type": pageTypes[page] ?? "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: ts(`${page}.title`),
    description: ts(`${page}.description`),
    inLanguage: locale,
    isPartOf: { "@id": ids.website },
    about: { "@id": ids.organization },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: `${siteUrl}${ogImageUrl(locale, page)}`,
      width: 1200,
      height: 630,
    },
    breadcrumb: { "@id": `${url}#breadcrumb` },
    ...extra,
  };
}

/** The degree programmes, from the admissions data. */
function programs(locale: Locale): Node[] {
  const entries = [
    ...bachelor.documents.filter((d) => d.kind === "program").map((d) => ({ d, level: "Bachelor" })),
    ...master.documents.filter((d) => d.kind === "program").map((d) => ({ d, level: "Master" })),
    ...phd.documents.filter((d) => d.kind === "research-program").map((d) => ({ d, level: "Doctoral" })),
  ];
  return entries.map(({ d, level }) => {
    const row = (uk: string) => d.rows.find((r) => r.label.uk === uk)?.value[locale];
    return {
      "@type": "EducationalOccupationalProgram",
      name: d.title?.[locale],
      educationalLevel: level,
      programType: row("Спеціальність"),
      educationalCredentialAwarded: row("Кваліфікація"),
      provider: { "@id": ids.organization },
      url: absoluteUrl(locale, "/admissions"),
      sameAs: `${siteUrl}${d.href}`,
    };
  });
}

async function people(locale: Locale): Promise<Node[]> {
  const staff = await getVisibleStaff(locale);
  return staff.map((person) => ({
    "@type": "Person",
    name: person.name,
    jobTitle: person.role,
    ...(person.degree ? { honorificSuffix: person.degree } : {}),
    ...(person.photo
      ? { image: person.photo.url.startsWith("/") ? `${siteUrl}${person.photo.url}` : person.photo.url }
      : {}),
    worksFor: { "@id": ids.organization },
  }));
}

function faqEntities(locale: Locale): Node[] {
  return faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question[locale],
    acceptedAnswer: { "@type": "Answer", text: faq.answer[locale] },
  }));
}

/** The full @graph for a page. */
export async function pageGraph(locale: Locale, page: SeoPage): Promise<Node> {
  const extra: Node = {};
  const nodes: Node[] = [];

  if (page === "admissions") extra.mainEntity = faqEntities(locale);
  if (page === "home") {
    nodes.push(...programs(locale), ...(await people(locale)));
  }

  const graph = [
    await organization(locale),
    await website(locale),
    await webPage(locale, page, extra),
    await breadcrumbs(locale, page),
    ...nodes,
  ];

  // Drop undefined fields so the output stays clean.
  return JSON.parse(JSON.stringify({ "@context": "https://schema.org", "@graph": graph }));
}
