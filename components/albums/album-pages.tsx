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
import { Container } from "@/components/site/section";
import { getPublishedAlbum, getPublishedAlbums, getPublishedAlbumSlugs } from "@/lib/content-source";
import { absoluteUrl, metaDescription, ogImageSize, ogImageUrl } from "@/lib/seo";
import { ids, itemBreadcrumbs } from "@/lib/structured-data";
import { cn } from "@/lib/utils";

/*
 * Galleries and museum collections are the same thing in Convex (an album of
 * pictures with captions); these render both, worded per kind.
 */

const pathOf: Record<AlbumKind, "/gallery" | "/museum"> = { gallery: "/gallery", museum: "/museum" };
const namespaceOf = { gallery: "Gallery", museum: "Museum" } as const;

type AlbumCard = Awaited<ReturnType<typeof getPublishedAlbums>>["albums"][number];

/*
 * Index tiles sit in a 6-column grid on large screens and 2 on small ones.
 * A gallery section opens with a featured tile (4x2) beside two stacked ones;
 * the rest go three to a row (museum: two), and the last row's tiles widen to
 * fill it, so a section never ends with a gap.
 */
type TileSize = "feature" | 2 | 3 | 6;
const lgSpan: Record<TileSize, string> = {
  feature: "lg:col-span-4 lg:row-span-2",
  2: "lg:col-span-2",
  3: "lg:col-span-3",
  6: "lg:col-span-6",
};

function tileLayout(count: number, perRow: 2 | 3, featured: boolean) {
  const start = featured && count >= 3 ? 3 : 0;
  const remainder = (count - start) % perRow;
  const lg = Array.from({ length: count }, (_, i): TileSize => {
    if (start && i === 0) return "feature";
    if (i < start) return 2;
    if (remainder && i >= count - remainder) return (6 / remainder) as 3 | 6;
    return (6 / perRow) as 2 | 3;
  });
  // Two columns below lg: the featured tile spans both; an odd one out at the end too.
  const small = count - (start ? 1 : 0);
  const sm = Array.from(
    { length: count },
    (_, i) => (start && i === 0) || (small % 2 === 1 && i === count - 1 && count > 1),
  );
  return lg.map((size, i) => ({ size, wide: sm[i] }));
}

/** The album grid on /gallery (grouped by category) and /museum. */
export async function AlbumIndex({ kind, locale }: { kind: AlbumKind; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: namespaceOf[kind] });
  const tg = await getTranslations({ locale, namespace: "Gallery" });
  const { categories, albums } = await getPublishedAlbums(kind, locale);

  if (albums.length === 0) {
    return (
      <EmptyState
        icon={kind === "gallery" ? ImagesIcon : LandmarkIcon}
        title={t("emptyTitle")}
        description={t("emptyText")}
      />
    );
  }

  // Galleries: one section per category (in the admin's order) when there are any.
  const groups =
    kind === "gallery" && albums.some((a) => a.categoryId)
      ? [
          ...categories.map((c) => ({ id: c.id, name: c.name, albums: albums.filter((a) => a.categoryId === c.id) })),
          { id: "other", name: tg("other"), albums: albums.filter((a) => !a.categoryId) },
        ].filter((g) => g.albums.length > 0)
      : [{ id: "all", name: null, albums }];

  return (
    <div className="flex flex-col gap-16 sm:gap-20">
      {groups.length > 1 ? (
        <nav
          aria-label={tg("categories")}
          className="-mx-4 [scrollbar-width:none] overflow-x-auto px-4 sm:mx-0 sm:px-0"
        >
          <ul className="flex gap-2 sm:flex-wrap">
            {groups.map((group) => (
              <li key={group.id} className="shrink-0">
                <a
                  href={`#group-${group.id}`}
                  className="flex items-center gap-2 border border-border px-4 py-2.5 text-xs font-bold tracking-wider uppercase transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                >
                  {group.name}
                  <span className="font-semibold tabular-nums opacity-60">{group.albums.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {groups.map((group) => {
        const layout = tileLayout(group.albums.length, kind === "museum" ? 2 : 3, kind === "gallery");
        return (
          <section
            key={group.id}
            id={group.name ? `group-${group.id}` : undefined}
            aria-labelledby={group.name ? `group-${group.id}-title` : undefined}
            className="flex scroll-mt-24 flex-col gap-6"
          >
            {group.name ? (
              <header className="flex items-baseline justify-between gap-4 border-b border-border pb-3">
                <h2
                  id={`group-${group.id}-title`}
                  className="font-heading text-xl font-black tracking-tight text-brand-blue uppercase sm:text-2xl"
                >
                  {group.name}
                </h2>
                <p className="shrink-0 text-sm text-muted-foreground">
                  {tg("albumCount", { count: group.albums.length })}
                </p>
              </header>
            ) : null}
            <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-6">
              {group.albums.map((album, i) => (
                <li key={album.slug} className={cn(lgSpan[layout[i].size], layout[i].wide && "sm:col-span-2")}>
                  <AlbumTile kind={kind} album={album} locale={locale} feature={layout[i].size === "feature"} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** A cover with the title over it; `feature` is the large first tile of a section. */
export async function AlbumTile({
  kind,
  album,
  locale,
  feature = false,
  headingLevel = 3,
}: {
  kind: AlbumKind;
  album: AlbumCard;
  locale: Locale;
  feature?: boolean;
  headingLevel?: 2 | 3;
}) {
  const t = await getTranslations({ locale, namespace: namespaceOf[kind] });
  const format = await getFormatter({ locale });
  const count =
    kind === "gallery" ? t("photoCount", { count: album.itemCount }) : t("exhibitCount", { count: album.itemCount });
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article
      className={cn(
        "group relative isolate flex h-full flex-col justify-end overflow-hidden bg-ink text-white",
        feature
          ? "aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto lg:min-h-[32rem]"
          : "aspect-[4/3] lg:aspect-auto lg:h-64",
      )}
    >
      {album.cover ? (
        <Image
          src={album.cover.url}
          alt=""
          fill
          sizes={
            feature ? "(min-width: 1024px) 50rem, 100vw" : "(min-width: 1024px) 25rem, (min-width: 640px) 50vw, 100vw"
          }
          className="-z-20 object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      ) : null}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/35 to-transparent transition-opacity duration-500 group-hover:opacity-90"
      />
      <div className={cn("flex flex-col gap-2", feature ? "p-5 sm:p-8" : "p-5")}>
        <span aria-hidden="true" className="h-1 w-8 bg-primary transition-[width] duration-500 group-hover:w-16" />
        <Heading
          className={cn(
            "font-heading leading-tight font-extrabold text-balance uppercase",
            feature ? "text-xl sm:text-3xl" : "text-base sm:text-lg",
          )}
        >
          <Link
            href={`${pathOf[kind]}/${album.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:ring-3 after:focus-visible:ring-primary after:focus-visible:ring-inset"
          >
            {album.title}
          </Link>
        </Heading>
        <p className="flex flex-wrap gap-x-3 text-sm text-white/75">
          <time dateTime={album.date.slice(0, 7)}>
            {format.dateTime(new Date(album.date), { year: "numeric", month: "long" })}
          </time>
          <span aria-hidden="true">·</span>
          <span>{count}</span>
        </p>
      </div>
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
  const ts = await getTranslations({ locale, namespace: "Seo" });
  // Albums rarely have a description of their own: say what it is and how big it is.
  const description = metaDescription(
    album.description,
    ts(`${kind}Album`, { title: album.title, count: album.items.length }),
  );
  const fullTitle = tm("titleTemplate").replace("%s", album.title);
  const images = [
    album.cover
      ? { url: album.cover.url, alt: album.title }
      : { url: ogImageUrl(locale, kind), ...ogImageSize, alt: fullTitle },
  ];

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
      ...(enAlbum ? { alternateLocale: locale === "uk" ? ["en_US"] : ["uk_UA"] } : {}),
      title: fullTitle,
      description,
      url: absoluteUrl(locale, href),
      images,
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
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
      <JsonLd data={await itemBreadcrumbs(locale, kind, album.title, `${pathOf[kind]}/${album.slug}`)} />
      <section className="relative isolate overflow-hidden bg-ink text-white">
        {album.cover ? (
          <Image src={album.cover.url} alt="" fill priority sizes="100vw" className="-z-20 object-cover opacity-70" />
        ) : null}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/25" />
        <Container className="flex min-h-[19rem] flex-col justify-end gap-6 pt-10 pb-10 sm:min-h-[24rem] sm:pt-14 sm:pb-14">
          <Link
            href={pathOf[kind]}
            className="mb-auto inline-flex items-center gap-2 self-start text-xs font-semibold tracking-wider text-white/70 uppercase transition-colors hover:text-white"
          >
            <ArrowLeftIcon className="size-4" />
            {museum ? t("backToMuseum") : t("backToGallery")}
          </Link>
          <div className="flex max-w-4xl flex-col gap-4">
            <span aria-hidden="true" className="title-bar" />
            <h1 className="font-heading text-[min(2.25rem,calc((100vw-2rem)/12))] leading-[1.05] font-black tracking-tight text-balance uppercase sm:text-5xl">
              {album.title}
            </h1>
            {album.description ? (
              <p className="max-w-2xl text-base leading-relaxed whitespace-pre-line text-white/80">
                {album.description}
              </p>
            ) : null}
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/75">
              {/* Album dates are approximate (many were dated by upload), so month and year only. */}
              <time dateTime={album.date.slice(0, 7)}>
                {format.dateTime(new Date(album.date), { year: "numeric", month: "long" })}
              </time>
              <span aria-hidden="true">·</span>
              <span>
                {museum
                  ? t("exhibitCount", { count: album.items.length })
                  : t("photoCount", { count: album.items.length })}
              </span>
              {album.category ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold tracking-wider text-primary uppercase">{album.category}</span>
                </>
              ) : null}
            </p>
          </div>
        </Container>
      </section>
      <Container className="py-8 sm:py-12">
        <PhotoGallery
          layout="justified"
          captions={museum}
          title={album.title}
          className={museum ? "gap-y-6 sm:gap-y-8" : undefined}
          photos={album.items.map((item, i) => ({
            src: item.image.url,
            width: item.image.width,
            height: item.image.height,
            alt: item.title || `${album.title} (${i + 1})`,
            title: item.title || undefined,
            description: item.description || undefined,
          }))}
        />
      </Container>
      <MoreAlbums kind={kind} locale={locale} slug={album.slug} categoryId={album.categoryId} />
    </>
  );
}

/** Up to three other albums at the end of an album: same category first, then the latest. */
async function MoreAlbums({
  kind,
  locale,
  slug,
  categoryId,
}: {
  kind: AlbumKind;
  locale: Locale;
  slug: string;
  categoryId: string | null;
}) {
  const { albums } = await getPublishedAlbums(kind, locale);
  const others = albums.filter((a) => a.slug !== slug);
  const picks = [
    ...others.filter((a) => categoryId && a.categoryId === categoryId),
    ...others.filter((a) => !categoryId || a.categoryId !== categoryId),
  ].slice(0, 3);
  if (picks.length === 0) return null;
  const t = await getTranslations({ locale, namespace: namespaceOf[kind] });
  const heading =
    kind === "museum"
      ? (await getTranslations({ locale, namespace: "Museum" }))("moreCollections")
      : (await getTranslations({ locale, namespace: "Gallery" }))("moreAlbums");

  return (
    <section aria-labelledby="more-albums" className="border-t border-border bg-muted/40">
      <Container className="flex flex-col gap-6 py-12 sm:py-16">
        <header className="flex items-baseline justify-between gap-4">
          <h2
            id="more-albums"
            className="font-heading text-xl font-black tracking-tight text-brand-blue uppercase sm:text-2xl"
          >
            {heading}
          </h2>
          <Link
            href={pathOf[kind]}
            className="shrink-0 text-xs font-semibold tracking-wider text-muted-foreground uppercase transition-colors hover:text-primary"
          >
            {kind === "museum" ? t("backToMuseum") : t("backToGallery")}
          </Link>
        </header>
        <ul className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          {picks.map((album) => (
            <li key={album.slug}>
              <AlbumTile kind={kind} album={album} locale={locale} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/** Stands in for an album page while its URL-specific content streams in. */
export function AlbumDetailSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="bg-ink">
        <Container className="flex min-h-[19rem] flex-col justify-end gap-4 pt-10 pb-10 sm:min-h-[24rem] sm:pt-14 sm:pb-14">
          <span className="title-bar" />
          <div className="h-10 w-2/3 max-w-xl animate-pulse bg-white/10" />
          <div className="h-4 w-48 animate-pulse bg-white/10" />
        </Container>
      </div>
      <Container className="grid grid-cols-2 gap-1.5 py-8 sm:grid-cols-3 sm:gap-2 sm:py-12 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-[4/3] animate-pulse bg-muted" />
        ))}
      </Container>
    </div>
  );
}
