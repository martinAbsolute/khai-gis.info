import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";
import { AlbumDetail, albumMetadata, albumStaticParams } from "@/components/albums/album-pages";

type Props = PageProps<"/[locale]/museum/[slug]">;

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  return albumStaticParams("museum", params.locale);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  return albumMetadata("museum", locale, slug);
}

export default async function Page({ params }: Props) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  return <AlbumDetail kind="museum" locale={locale} slug={slug} />;
}
