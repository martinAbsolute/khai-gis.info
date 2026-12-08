import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRightIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { NewsCard } from "@/components/news/news-card";
import { Container } from "@/components/site/section";
import { getLatestPosts } from "@/lib/news";

/**
 * Old-site hero: the terrain image, a centred uppercase title, the admissions
 * strip, the latest news, and the stats band along the bottom of the image.
 */
export async function Hero() {
  const t = await getTranslations("Home");
  const locale = (await getLocale()) as Locale;
  const posts = await getLatestPosts(locale, 3);

  const stats = [
    { value: "62", label: t("stats.disciplines"), href: "#about" },
    { value: "21", label: t("stats.years"), href: "#about" },
    { value: t("stats.firstPlaces"), label: t("stats.firstPlacesLabel"), href: "#partners" },
    { value: "600+", label: t("stats.graduates"), href: "#programs" },
  ];

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate -mt-20 flex min-h-[min(100svh,58rem)] flex-col overflow-hidden bg-ink text-white"
    >
      <Image
        src="/images/home/hero.jpg"
        alt=""
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        className="-z-20 object-cover object-center"
      />
      {/* Just enough shade for the header and title; the image stays vivid. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/0.55)_0%,rgb(0_0_0/0.18)_32%,rgb(0_0_0/0.12)_62%,rgb(0_0_0/0.4)_100%)]"
      />

      <Container className="flex flex-1 flex-col items-center justify-center gap-8 pt-32 pb-14 text-center">
        <h1
          id="hero-title"
          className="max-w-4xl font-heading text-[min(2.25rem,calc((100vw-2rem)/11.5))] leading-[1.12] font-black tracking-tight uppercase [text-shadow:0_2px_18px_rgb(0_0_0/0.35)] sm:text-5xl lg:text-[3.2rem]"
        >
          {t("heroTitle")}
        </h1>

        <Link
          href="/admissions"
          className="group flex w-full max-w-4xl flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-black/40 px-5 py-3 backdrop-blur-sm transition-colors hover:bg-black/55"
        >
          <span className="text-base font-bold text-brand sm:text-lg">{t("admissionsText")}</span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold tracking-wider text-white uppercase">
            {t("admissionsCta")}
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </Link>

        {posts.length > 0 ? (
          <div className="grid w-full max-w-5xl gap-5 md:grid-cols-3">
            {posts.map((post) => (
              <NewsCard key={post.slug} post={post} variant="hero" />
            ))}
          </div>
        ) : null}
      </Container>

      {/* Stats band over the bottom of the image; a photo fades in on hover, as on the old site. */}
      <ul className="grid grid-cols-2 border-t border-white/15 bg-black/25 backdrop-blur-[2px] lg:grid-cols-4 lg:bg-transparent lg:backdrop-blur-none">
        {stats.map(({ value, label, href }, i) => (
          <li
            key={label}
            className="border-white/25 even:border-l max-lg:[&:nth-child(n+3)]:border-t lg:[&:not(:first-child)]:border-l"
          >
            <a
              href={href}
              className="group relative isolate flex h-full min-h-40 flex-col items-center justify-center gap-3 overflow-hidden px-4 py-8 text-center sm:min-h-44"
            >
              <Image
                src={`/images/home/stat-${i + 1}.jpg`}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="-z-10 object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-black/55 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
              />
              <Image src={`/images/home/icons/stat-${i + 1}.png`} alt="" width={45} height={45} className="size-11" />
              <span className="font-heading text-xl font-black text-brand sm:text-2xl">{value}</span>
              <span className="text-xs tracking-wider text-white/90 uppercase sm:text-sm">{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
