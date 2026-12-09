import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArrowLeftIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Countdown } from "@/components/gis-day/countdown";
import { LanguageSwitch } from "@/components/site/language-switch";
import { Logo } from "@/components/site/logo";
import { pageMetadata } from "@/lib/seo";
import { PageStructuredData } from "@/components/site/page-structured-data";

export async function generateMetadata({ params }: PageProps<"/[locale]/gis-day">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, page: "gisDay" });
}

/** Standalone teaser page (no site header/footer), like the original. */
export default async function GisDayPage({ params }: PageProps<"/[locale]/gis-day">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "GisDay" });
  const tc = await getTranslations({ locale, namespace: "Common" });

  return (
    <main className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-ink text-white">
      <PageStructuredData locale={locale} page="gisDay" />
      <Image src="/images/home/hero.jpg" alt="" fill preload sizes="100vw" className="-z-30 object-cover" />
      <video
        className="absolute inset-0 -z-20 size-full object-cover motion-reduce:hidden"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/images/home/hero.jpg"
        aria-hidden="true"
      >
        <source src="/video/gis-day.mp4" type="video/mp4" />
      </video>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink/70" />

      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link href="/" aria-label={tc("department")}>
          <Logo inverted eager alt={tc("department")} className="h-14" />
        </Link>
        <LanguageSwitch />
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-10 px-4 py-12 text-center">
        <h1 className="font-heading text-5xl font-black tracking-tight uppercase sm:text-7xl">{t("title")}</h1>
        <Countdown />
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-sm px-4 py-2 text-xs font-bold tracking-wider text-white/80 uppercase ring-1 ring-white/20 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          {t("back")}
        </Link>
      </div>
    </main>
  );
}
