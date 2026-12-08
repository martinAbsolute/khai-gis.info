import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Hero } from "@/components/home/hero";
import {
  AboutSection,
  EmploymentSection,
  PartnersSection,
  ProgramsSection,
  TeamSection,
} from "@/components/home/sections";
import { JsonLd } from "@/components/site/json-ld";
import { contact, siteUrl, social } from "@/lib/site";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return pageMetadata({ locale, href: "/", description: t("description") });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "Common" });
  const tm = await getTranslations({ locale, namespace: "Metadata" });

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollegeOrUniversity",
          "@id": `${siteUrl}/#organization`,
          name: t("department"),
          alternateName: ["KhAI GIS", "ХАІ ГІС", t("departmentShort")],
          description: tm("description"),
          url: absoluteUrl(locale, "/"),
          logo: `${siteUrl}/images/brand/logo.png`,
          image: `${siteUrl}/images/og-default.jpg`,
          telephone: contact.phones.map((p) => p.tel),
          address: {
            "@type": "PostalAddress",
            streetAddress: contact.street[locale],
            addressLocality: contact.city[locale],
            postalCode: contact.postalCode,
            addressCountry: "UA",
          },
          geo: {
            "@type": "GeoCoordinates",
            latitude: contact.coordinates.lat,
            longitude: contact.coordinates.lng,
          },
          parentOrganization: {
            "@type": "CollegeOrUniversity",
            name: t("university"),
            url: "https://khai.edu/",
          },
          sameAs: [social.instagram.href, social.facebook.href, social.youtube.href],
        }}
      />
      <Hero />
      <ProgramsSection />
      <TeamSection />
      <AboutSection />
      <PartnersSection />
      <EmploymentSection />
    </>
  );
}
