import type { Metadata } from "next";
import { Suspense } from "react";
import type { Locale } from "@/i18n/routing";
import { AlbumDetail, AlbumDetailSkeleton, albumMetadata, albumStaticParams } from "@/components/albums/album-pages";

type Props = PageProps<"/[locale]/museum/[slug]">;

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  return albumStaticParams("museum", params.locale);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  return albumMetadata("museum", locale, slug);
}

export default function Page({ params }: Props) {
  // The album depends on the URL, so it streams in behind a skeleton and the
  // route's shared App Shell can be prefetched once for every album link.
  return (
    <Suspense fallback={<AlbumDetailSkeleton />}>
      <Album params={params} />
    </Suspense>
  );
}

async function Album({ params }: Pick<Props, "params">) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  return <AlbumDetail kind="museum" locale={locale} slug={slug} />;
}
