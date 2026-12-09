import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { ArrowLeftIcon, DownloadIcon, FileTextIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { JsonLd } from "@/components/site/json-ld";
import { PhotoGallery } from "@/components/site/photo-gallery";
import { RichText } from "@/components/site/rich-text";
import { Container, SectionHeading } from "@/components/site/section";
import { getPublishedPost, getPublishedPostSlugs } from "@/lib/content-source";
import { absoluteUrl, metaDescription, ogImageSize, ogImageUrl } from "@/lib/seo";
import { ids, itemBreadcrumbs } from "@/lib/structured-data";
import { siteUrl } from "@/lib/site";

type Props = PageProps<"/[locale]/news/[slug]">;

/** Every published post in every language it exists in. */
export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const posts = await getPublishedPostSlugs();
  const slugs = posts.filter((p) => params.locale === "uk" || p.hasEn).map((p) => ({ slug: p.slug }));
  // Cache Components needs at least one param to validate the route; it 404s.
  return slugs.length > 0 ? slugs : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const post = await getPublishedPost(locale, slug);
  if (!post) return {};
  const tm = await getTranslations({ locale, namespace: "Metadata" });
  const ts = await getTranslations({ locale, namespace: "Seo" });
  const href = `/news/${post.slug}`;
  const locales = routing.locales.filter((l) => l === "uk" || post.hasEn);
  const description = metaDescription(post.excerpt, ts("news.description"));
  const fullTitle = tm("titleTemplate").replace("%s", post.title);
  // The cover, or the news section's share card for a post without one.
  const images = [
    post.cover
      ? { url: post.cover.url, width: post.cover.width, height: post.cover.height, alt: post.title }
      : { url: ogImageUrl(locale, "news"), ...ogImageSize, alt: fullTitle },
  ];

  return {
    title: post.title,
    description,
    alternates: {
      canonical: absoluteUrl(locale, href),
      languages: {
        ...Object.fromEntries(locales.map((l) => [l, absoluteUrl(l, href)])),
        "x-default": absoluteUrl("uk", href),
      },
    },
    openGraph: {
      type: "article",
      siteName: tm("siteName"),
      locale: locale === "uk" ? "uk_UA" : "en_US",
      ...(post.hasEn ? { alternateLocale: locale === "uk" ? ["en_US"] : ["uk_UA"] } : {}),
      title: fullTitle,
      description,
      url: absoluteUrl(locale, href),
      publishedTime: post.date,
      modifiedTime: new Date(post.updatedAt).toISOString(),
      section: ts(post.category === "international" ? "international.title" : "news.title"),
      images,
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
  };
}

export default async function PostPage({ params }: Props) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const post = await getPublishedPost(locale, slug);
  if (!post) notFound();

  const t = await getTranslations({ locale, namespace: "News" });
  const format = await getFormatter({ locale });
  const url = absoluteUrl(locale, `/news/${post.slug}`);
  const section = post.category === "international" ? "international" : "news";

  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: post.title,
          description: metaDescription(post.excerpt, "") || undefined,
          datePublished: post.date,
          dateModified: new Date(post.updatedAt).toISOString(),
          inLanguage: locale,
          mainEntityOfPage: url,
          url,
          image: post.cover ? [post.cover.url] : [`${siteUrl}/og/${locale}/news.png`],
          author: { "@id": ids.organization },
          publisher: { "@id": ids.organization },
          articleSection: t(`categories.${post.category}`),
        }}
      />
      <JsonLd data={await itemBreadcrumbs(locale, section, post.title, `/news/${post.slug}`)} />
      <Container className="pt-10 pb-4 sm:pt-14">
        <Link
          href={post.category === "international" ? "/news/international" : "/news"}
          className="mb-8 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase transition-colors hover:text-primary"
        >
          <ArrowLeftIcon className="size-4" />
          {post.category === "international" ? t("internationalTitle") : t("backToNews")}
        </Link>
        <SectionHeading
          as="h1"
          align="start"
          title={post.title}
          className="max-w-4xl"
          description={
            <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <time dateTime={post.date}>{format.dateTime(new Date(post.date), { dateStyle: "long" })}</time>
              <span className="font-semibold tracking-wider text-primary uppercase">
                {t(`categories.${post.category}`)}
              </span>
            </span>
          }
        />
      </Container>

      <Container className="grid gap-12 py-10 sm:py-12">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">
          {post.cover ? (
            <div className="relative aspect-[3/2] overflow-hidden bg-muted">
              <Image
                src={post.cover.url}
                alt=""
                fill
                preload
                sizes="(min-width: 768px) 48rem, 100vw"
                className="object-cover"
              />
            </div>
          ) : null}

          <RichText body={post.body} />

          {post.images.length > 0 ? (
            <section aria-labelledby="post-photos" className="flex flex-col gap-4">
              <h2 id="post-photos" className="font-heading text-lg font-extrabold uppercase">
                {t("photos")}
              </h2>
              <PhotoGallery
                layout="justified"
                title={post.title}
                className="sm:[--row:9rem] lg:[--row:11rem]"
                photos={post.images.map((image, i) => ({
                  src: image.url,
                  width: image.width,
                  height: image.height,
                  alt: image.caption || `${post.title} (${i + 1})`,
                  title: image.caption || undefined,
                }))}
              />
            </section>
          ) : null}

          {post.files.length > 0 ? (
            <section aria-labelledby="post-files" className="flex flex-col gap-4">
              <h2 id="post-files" className="font-heading text-lg font-extrabold uppercase">
                {t("files")}
              </h2>
              <ul className="flex flex-col divide-y border">
                {post.files.map((file) => (
                  <li key={file.url}>
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-3 p-4 transition-colors hover:bg-muted"
                    >
                      <FileTextIcon className="size-5 shrink-0 text-primary" />
                      <span className="min-w-0 flex-1 truncate font-medium group-hover:text-primary">{file.name}</span>
                      {file.size ? (
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {format.number(file.size / 1024 / 1024, { maximumFractionDigits: 1 })} MB
                        </span>
                      ) : null}
                      <DownloadIcon className="size-4 text-muted-foreground" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </Container>
    </article>
  );
}
