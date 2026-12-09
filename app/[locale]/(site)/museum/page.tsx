import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { AlbumIndex } from "@/components/albums/album-pages";
import { Container, PageHeader } from "@/components/site/section";
import { pageMetadata } from "@/lib/seo";
import { PageStructuredData } from "@/components/site/page-structured-data";

export async function generateMetadata({ params }: PageProps<"/[locale]/museum">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, page: "museum" });
}

export default async function MuseumPage({ params }: PageProps<"/[locale]/museum">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "Museum" });

  return (
    <>
      <PageStructuredData locale={locale} page="museum" />
      <PageHeader title={t("title")} description={t("description")} />
      <Container className="py-12 sm:py-16">
        <AlbumIndex kind="museum" locale={locale} />
      </Container>
    </>
  );
}
