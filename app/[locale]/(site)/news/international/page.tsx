import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { NewsList } from "@/components/news/news-list";
import { Container, PageHeader } from "@/components/site/section";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/news/international">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "News" });
  return pageMetadata({
    locale,
    href: "/news/international",
    title: t("internationalTitle"),
    description: t("internationalDescription"),
  });
}

export default async function InternationalNewsPage({ params }: PageProps<"/[locale]/news/international">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "News" });

  return (
    <>
      <PageHeader title={t("internationalTitle")} description={t("internationalDescription")} />
      <Container className="py-12 sm:py-16">
        <NewsList category="international" />
      </Container>
    </>
  );
}
