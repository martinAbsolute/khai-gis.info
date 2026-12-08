import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { NewsList } from "@/components/news/news-list";
import { Container, PageHeader } from "@/components/site/section";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/news">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "News" });
  return pageMetadata({ locale, href: "/news", title: t("title"), description: t("description") });
}

export default async function NewsPage({ params }: PageProps<"/[locale]/news">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "News" });

  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <Container className="py-12 sm:py-16">
        <NewsList />
      </Container>
    </>
  );
}
