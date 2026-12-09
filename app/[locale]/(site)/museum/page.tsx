import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LandmarkIcon } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { EmptyState } from "@/components/site/empty-state";
import { Container, PageHeader } from "@/components/site/section";
import { pageMetadata } from "@/lib/seo";
import { PageStructuredData } from "@/components/site/page-structured-data";

export async function generateMetadata({ params }: PageProps<"/[locale]/museum">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, page: "museum" });
}

// TODO(backend): albums come from Convex; render the album list and /museum/[slug] pages once seeded.
export default async function MuseumPage({ params }: PageProps<"/[locale]/museum">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "Museum" });

  return (
    <>
      <PageStructuredData locale={locale} page="museum" />
      <PageHeader title={t("title")} description={t("description")} />
      <Container className="py-12 sm:py-16">
        <EmptyState icon={LandmarkIcon} title={t("emptyTitle")} description={t("emptyText")} />
      </Container>
    </>
  );
}
