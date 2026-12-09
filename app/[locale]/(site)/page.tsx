import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";
import { Hero } from "@/components/home/hero";
import {
  AboutSection,
  EmploymentSection,
  PartnersSection,
  ProgramsSection,
  StudentServicesSection,
  TeamSection,
} from "@/components/home/sections";
import { PageStructuredData } from "@/components/site/page-structured-data";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, page: "home" });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = (await params) as { locale: Locale };

  return (
    <>
      <PageStructuredData locale={locale} page="home" />
      <Hero />
      <ProgramsSection />
      <StudentServicesSection />
      <TeamSection />
      <AboutSection />
      <PartnersSection />
      <EmploymentSection />
    </>
  );
}
