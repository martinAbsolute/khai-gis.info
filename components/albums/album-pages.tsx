import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { ArrowLeftIcon, ImagesIcon, LandmarkIcon } from "lucide-react";
import type { AlbumKind } from "@/convex/model";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { EmptyState } from "@/components/site/empty-state";
import { JsonLd } from "@/components/site/json-ld";
import { PhotoGallery } from "@/components/site/photo-gallery";
import { Container, SectionHeading } from "@/components/site/section";
import { getPublishedAlbum, getPublishedAlbums, getPublishedAlbumSlugs } from "@/lib/content-source";
import { absoluteUrl } from "@/lib/seo";
import { ids } from "@/lib/structured-data";

/*
 * Galleries and museum collections are the same thing in Convex (an album of
 * pictures with captions); these render both, worded per kind.
 */

const pathOf: Record<AlbumKind, "/gallery" | "/museum"> = { gallery: "/gallery", museum: "/museum" };
const namespaceOf = { gallery: "Gallery", museum: "Museum" } as const;

type AlbumCard = Awaited<ReturnType<typeof getPublishedAlbums>>["albums"][number];

/** The album grid on /gallery (grouped by category) and /museum. */
export async function AlbumIndex({ kind, locale }: { kind: AlbumKind; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: namespaceOf[kind] });
  const { categories, albums } = await getPublishedAlbums(kind, locale);

  if (albums.length === 0) {
    return (
      <EmptyState icon={kind === "gallery" ? ImagesIcon : LandmarkIcon} title={t("emptyTitle")} description={t("emptyText")} />
    );
  }

  // Galleries: one section per category (in the admin's order) when there are any.
  const groups =
    kind === "gallery" && albums.some((a) => a.categoryId)
      ? [
          ...categories.map((c) => ({ id: c.id, name: c.name, albums: albums.filter((a) => a.categoryId === c.id) })),
          { id: "other", name: t("other"), albums: albums.filter((a) => !a.categoryId) },
        ].filter((g) => g.albums.length > 0)
      : [{ id: "all", name: null, albums }];

  return (
    <div className="flex flex-col gap-14">
      {groups.map((group) => (
        <section key={group.id} aria-labelledby={group.name ? `group-${group.id}` : undefined} className="flex flex-col gap-6">
          {group.name ? (
            <h2 id={`group-${group.id}`} className="font-heading text-xl font-extrabold uppercase">
              {group.name}
            </h2>
          ) : null}
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {group.albums.map((album) => (
              <li key={album.slug}>
                <AlbumTile kind={kind} album={album} locale={locale} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

async function AlbumTile({ kind, album, locale }: { kind: AlbumKind; album: AlbumCard; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: namespaceOf[kind] });
  const format = await getFormatter({ locale });
  const count = kind === "gallery" ? t("photoCount", { count: album.itemCount }) : t("exhibitCount", { count: album.itemCount });

  return (
    <article className="group relative flex flex-col gap-3">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {album.cover ? (
          <Image
            src={album.cover.url}
            alt=""
            fill
            sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : null}
      </div>
      <h3 className="font-heading text-base leading-snug font-extrabold uppercase">
        <Link href={`${pathOf[kind]}/${album.slug}`} className="transition-colors after:absolute after:inset-0 group-hover:text-primary">
          {album.title}
        </Link>
      </h3>
      <p className="flex gap-4 text-sm text-muted-foreground">
        <time dateTime={album.date.slice(0, 7)}>{format.dateTime(new Date(album.date), { year: "numeric", month: "long" })}</time>
        <span>{count}</span>
      </p>
    </article>
  );
}

/** Params for every published album in the languages it exists in. */
export async function albumStaticParams(kind: AlbumKind, locale: string) {
  const albums = await getPublishedAlbumSlugs(kind);
  const slugs = albums.filter((a) => locale === "uk" || a.hasEn).map((a) => ({ slug: a.slug }));
  // Cache Components needs at least one param to validate the route; it 404s.
  return slugs.length > 0 ? slugs : [{ slug: "__none__" }];
}

export async function albumMetadata(kind: AlbumKind, locale: Locale, slug: string): Promise<Metadata> {
  const album = await getPublishedAlbum(kind, locale, slug);
  if (!album) return {};
  const tm = await getTranslations({ locale, namespace: "Metadata" });
  const href = `${pathOf[kind]}/${album.slug}`;
  // An album exists on /en only with an English title, so both languages share one check.
  const enAlbum = locale === "en" ? album : await getPublishedAlbum(kind, "en", slug);
  const locales = routing.locales.filter((l) => l === "uk" || enAlbum);
  const description = album.description || undefined;
  const images = album.cover ? [{ url: album.cover.url, alt: album.title }] : undefined;

  return {
    title: album.title,
    description,
    alternates: {
      canonical: absoluteUrl(locale, href),
      languages: {
        ...Object.fromEntries(locales.map((l) => [l, absoluteUrl(l, href)])),
        "x-default": absoluteUrl("uk", href),
      },
    },
    openGraph: {
      type: "website",
      siteName: tm("siteName"),
      locale: locale === "uk" ? "uk_UA" : "en_US",
      title: album.title,
      description,
      url: absoluteUrl(locale, href),
      ...(images ? { images } : {}),
    },
    twitter: { card: images ? "summary_large_image" : "summary", title: album.title, description },
  };
}

export async function AlbumDetail({ kind, locale, slug }: { kind: AlbumKind; locale: Locale; slug: string }) {
  const album = await getPublishedAlbum(kind, locale, slug);
  if (!album) notFound();
  const t = await getTranslations({ locale, namespace: namespaceOf[kind] });
  const format = await getFormatter({ locale });
  const url = absoluteUrl(locale, `${pathOf[kind]}/${album.slug}`);
  const museum = kind === "museum";

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": museum ? "Collection" : "ImageGallery",
          name: album.title,
          description: album.description || undefined,
          url,
          inLanguage: locale,
          dateCreated: album.date,
          dateModified: new Date(album.updatedAt).toISOString(),
          publisher: { "@id": ids.organization },
          image: album.items.slice(0, 20).map((item) => item.image.url),
        }}
      />
      <Container className="pt-10 pb-4 sm:pt-14">
        <Link
          href={pathOf[kind]}
          className="mb-8 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase transition-colors hover:text-primary"
        >
          <ArrowLeftIcon className="size-4" />
          {museum ? t("backToMuseum") : t("backToGallery")}
        </Link>
        <SectionHeading
          as="h1"
          align="start"
          title={album.title}
          className="max-w-4xl"
          description={
            <span className="flex flex-col gap-3">
              {album.description ? <span className="whitespace-pre-line">{album.description}</span> : null}
              <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {/* Album dates are approximate (old albums were dated by upload), so month and year only. */}
                <time dateTime={album.date.slice(0, 7)}>
                  {format.dateTime(new Date(album.date), { year: "numeric", month: "long" })}
                </time>
                <span>{museum ? t("exhibitCount", { count: album.items.length }) : t("photoCount", { count: album.items.length })}</span>
                {album.category ? <span className="font-semibold tracking-wider text-primary uppercase">{album.category}</span> : null}
              </span>
            </span>
          }
        />
      </Container>
      <Container className="py-10 sm:py-12">
        <PhotoGallery
          captions={museum}
          className={museum ? "grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"}
          photos={album.items.map((item, i) => ({
            src: item.image.url,
            alt: item.title || `${album.title} (${i + 1})`,
            title: item.title || undefined,
            description: item.description || undefined,
          }))}
        />
      </Container>
    </>
  );
}
