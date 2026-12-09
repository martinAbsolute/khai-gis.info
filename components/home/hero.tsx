import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRightIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { NewsCard } from "@/components/news/news-card";
import { Container } from "@/components/site/section";
import { getLatestPosts } from "@/lib/news";

/**
 * Old-site hero: the terrain image, a centred uppercase title, the scrolling
 * admissions ribbon, the latest news, and the stats band along the bottom.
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
      className="relative isolate -mt-(--header-h) flex min-h-svh flex-col overflow-hidden bg-ink text-white"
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

        {/* The old site's scrolling admissions ribbon: one link, two copies of the text on a loop. */}
        <Link
          href="/admissions"
          className="group relative block w-full max-w-4xl overflow-hidden bg-black/30 py-2.5 text-base font-bold text-brand backdrop-blur-[2px] transition-colors hover:bg-black/45 sm:text-lg"
        >
          <span className="sr-only">
            {t("ribbon")}. {t("admissionsCta")}
          </span>
          <span
            aria-hidden="true"
            className="flex w-max animate-marquee group-hover:[animation-play-state:paused] group-focus-visible:[animation-play-state:paused] motion-reduce:hidden"
          >
            {[0, 1].map((copy) => (
              <span key={copy} className="flex shrink-0 items-center gap-3 pr-16 whitespace-nowrap">
                {t("ribbon")}
                <span className="inline-flex items-center gap-1 text-xs font-semibold tracking-wider text-white uppercase">
                  {t("admissionsCta")}
                  <ArrowRightIcon className="size-4" />
                </span>
              </span>
            ))}
          </span>
          {/* Reduced motion: the same text, still, wrapping as needed. */}
          <span aria-hidden="true" className="hidden px-5 motion-reduce:block">
            {t("ribbon")}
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

      {/*
        Stats band over the bottom of the image. On wide screens, as on the old site, hovering a
        stat slides a white panel up behind it and a photo up and out above it, fading in.
      */}
      <ul className="grid grid-cols-2 border-t border-white/15 bg-black/25 backdrop-blur-[2px] lg:grid-cols-4 lg:bg-transparent lg:backdrop-blur-none">
        {stats.map(({ value, label, href }, i) => (
          <li
            key={label}
            className="border-white/25 even:border-l max-lg:[&:nth-child(n+3)]:border-t lg:[&:not(:first-child)]:border-l"
          >
            <a
              href={href}
              className="group relative isolate flex h-full min-h-40 flex-col items-center justify-center gap-3 px-4 py-8 text-center outline-none sm:min-h-44"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-full hidden aspect-[475/240] translate-y-1/2 overflow-hidden opacity-0 transition-[translate,opacity] duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 lg:block"
              >
                <Image src={`/images/home/stat-${i + 1}.jpg`} alt="" fill sizes="25vw" className="object-cover" />
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 hidden translate-y-full bg-white transition-transform duration-300 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0 lg:block"
              />
              <Image
                src={`/images/home/icons/stat-${i + 1}.png`}
                alt=""
                width={45}
                height={45}
                className="size-11 transition-[filter] duration-300 lg:group-hover:invert-[.6] lg:group-focus-visible:invert-[.6]"
              />
              <span className="font-heading text-xl font-black text-brand sm:text-2xl">{value}</span>
              <span className="text-xs tracking-wider text-white/90 uppercase transition-colors duration-300 sm:text-sm lg:group-hover:text-neutral-600 lg:group-focus-visible:text-neutral-600">
                {label}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
