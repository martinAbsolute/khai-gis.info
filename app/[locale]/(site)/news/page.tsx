import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Suspense } from "react";
import { NewsList, NewsListSkeleton } from "@/components/news/news-list";
import { Container, PageHeader } from "@/components/site/section";
import { pageMetadata } from "@/lib/seo";
import { PageStructuredData } from "@/components/site/page-structured-data";

export async function generateMetadata({ params }: PageProps<"/[locale]/news">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, page: "news" });
}

export default async function NewsPage({ params, searchParams }: PageProps<"/[locale]/news">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "News" });

  return (
    <>
      <PageStructuredData locale={locale} page="news" />
      <PageHeader title={t("title")} description={t("description")} />
      <Container className="py-12 sm:py-16">
        <Suspense fallback={<NewsListSkeleton />}>
          <PagedNewsList searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}

/** Reads ?page= (request time), so it streams in under the static header. */
async function PagedNewsList({
  category,
  searchParams,
}: {
  category?: "international";
  searchParams: PageProps<"/[locale]/news">["searchParams"];
}) {
  const { page } = await searchParams;
  return <NewsList category={category} page={Number(Array.isArray(page) ? page[0] : page) || 1} />;
}
