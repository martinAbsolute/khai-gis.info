import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ImagesIcon } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { EmptyState } from "@/components/site/empty-state";
import { Container, PageHeader } from "@/components/site/section";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/gallery">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "Gallery" });
  return pageMetadata({ locale, href: "/gallery", title: t("title"), description: t("description") });
}

// TODO(backend): albums come from Convex; render the album list and /gallery/[slug] pages once seeded.
export default async function GalleryPage({ params }: PageProps<"/[locale]/gallery">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "Gallery" });

  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <Container className="py-12 sm:py-16">
        <EmptyState icon={ImagesIcon} title={t("emptyTitle")} description={t("emptyText")} />
      </Container>
    </>
  );
}
