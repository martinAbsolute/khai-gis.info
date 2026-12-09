import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";
import { AlbumDetail, albumMetadata, albumStaticParams } from "@/components/albums/album-pages";

type Props = PageProps<"/[locale]/gallery/[slug]">;

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  return albumStaticParams("gallery", params.locale);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  return albumMetadata("gallery", locale, slug);
}

export default async function Page({ params }: Props) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  return <AlbumDetail kind="gallery" locale={locale} slug={slug} />;
}
