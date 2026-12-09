import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ImagesIcon } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { EmptyState } from "@/components/site/empty-state";
import { Container, PageHeader } from "@/components/site/section";
import { pageMetadata } from "@/lib/seo";
import { PageStructuredData } from "@/components/site/page-structured-data";

export async function generateMetadata({ params }: PageProps<"/[locale]/gallery">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, page: "gallery" });
}

// TODO(backend): albums come from Convex; render the album list and /gallery/[slug] pages once seeded.
export default async function GalleryPage({ params }: PageProps<"/[locale]/gallery">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "Gallery" });

  return (
    <>
      <PageStructuredData locale={locale} page="gallery" />
      <PageHeader title={t("title")} description={t("description")} />
      <Container className="py-12 sm:py-16">
        <EmptyState icon={ImagesIcon} title={t("emptyTitle")} description={t("emptyText")} />
      </Container>
    </>
  );
}
