import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRightIcon, AwardIcon, BookOpenIcon, CalendarRangeIcon, GraduationCapIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { NewsCard } from "@/components/news/news-card";
import { Container } from "@/components/site/section";
import { getLatestPosts } from "@/lib/news";

export async function Hero() {
  const t = await getTranslations("Home");
  const locale = (await getLocale()) as Locale;
  const posts = await getLatestPosts(locale, 3);

  const stats = [
    { value: "62", label: t("stats.disciplines"), icon: BookOpenIcon },
    { value: "21", label: t("stats.years"), icon: CalendarRangeIcon },
    { value: t("stats.firstPlaces"), label: t("stats.firstPlacesLabel"), icon: AwardIcon },
    { value: "600+", label: t("stats.graduates"), icon: GraduationCapIcon },
  ];

  return (
    <section aria-labelledby="hero-title" className="relative isolate -mt-18 overflow-hidden bg-ink text-white">
      <Image
        src="/images/home/hero.jpg"
        alt=""
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        className="-z-20 object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,color-mix(in_oklch,var(--ink)_75%,transparent)_0%,color-mix(in_oklch,var(--ink)_60%,transparent)_45%,var(--ink)_100%)]"
      />

      <Container className="flex min-h-[min(100svh,56rem)] flex-col justify-end gap-12 pt-36 pb-10 sm:pt-44">
        <div className="flex max-w-4xl flex-col gap-6">
          <p className="inline-flex items-center gap-2 text-sm font-medium tracking-[0.16em] text-white/85 uppercase before:h-px before:w-8 before:bg-brand">{t("heroEyebrow")}</p>
          <h1
            id="hero-title"
            className="font-heading text-[min(2.25rem,calc((100vw-2rem)/12.25))] leading-[1.08] font-bold tracking-tight sm:text-5xl lg:text-6xl"
          >
            {t("heroTitle")}
          </h1>
          <Link
            href="/admissions"
            className="group inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 self-start rounded-2xl bg-white/10 py-2 pr-4 pl-2 text-sm ring-1 ring-white/20 backdrop-blur-md transition-colors hover:bg-white/15 sm:rounded-full"
          >
            <span className="rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-ink">
              {t("admissionsBadge")}
            </span>
            <span className="text-white/90">{t("admissionsText")}</span>
            <span className="inline-flex items-center gap-1 font-semibold text-brand">
              {t("admissionsCta")}
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
        </div>

        {posts.length > 0 ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold tracking-wider text-white/70 uppercase">{t("latestNews")}</h2>
              <Link href="/news" className="text-sm font-medium text-brand hover:underline">
                {t("allNews")}
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {posts.map((post) => (
                <NewsCard key={post.slug} post={post} tone="dark" />
              ))}
            </div>
          </div>
        ) : null}

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/15 backdrop-blur-md lg:grid-cols-4">
          {stats.map(({ value, label, icon: Icon }) => (
            <div key={label} className="flex flex-col gap-1 bg-ink/40 p-5 sm:p-6">
              <Icon className="mb-2 size-5 text-brand" aria-hidden="true" />
              <dt className="order-2 text-sm text-white/70">{label}</dt>
              <dd className="order-1 font-heading text-2xl font-semibold sm:text-3xl">{value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
