import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRightIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { NewsCard } from "@/components/news/news-card";
import { NewsCarousel } from "@/components/home/news-carousel";
import { Container } from "@/components/site/section";
import { getLatestPosts } from "@/lib/news";

/**
 * Home hero: the terrain image, a centred uppercase title, the scrolling
 * admissions ribbon, the latest news as a carousel, and the stats band along the bottom,
 * all inside the first screen on desktop.
 */
export async function Hero() {
  const t = await getTranslations("Home");
  const locale = (await getLocale()) as Locale;
  const posts = await getLatestPosts(locale, 9);

  const stats = [
    { value: "62", label: t("stats.disciplines"), href: "#about" },
    { value: "21", label: t("stats.years"), href: "#about" },
    { value: t("stats.firstPlaces"), label: t("stats.firstPlacesLabel"), href: "#partners" },
    { value: "1000+", label: t("stats.graduates"), href: "#programs" },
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
      {/* Shade under the header, then a black fade over the bottom third so the green and white type on top of it reads. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/0.55)_0%,rgb(0_0_0/0.15)_28%,rgb(0_0_0/0.1)_55%,rgb(0_0_0/0.55)_78%,rgb(0_0_0/0.85)_100%)]"
      />

      {/*
        Sized from the viewport height on wide screens, so the title, ribbon, news and stats band
        all fit in the first screen, from 1280x720 laptops up.
      */}
      <Container className="flex flex-1 flex-col items-center justify-center gap-5 pt-[calc(var(--header-h)+1.5rem)] pb-8 text-center lg:gap-[clamp(1rem,2.6svh,2rem)] lg:pt-[calc(var(--header-h)+clamp(0.5rem,3svh,3rem))] lg:pb-[clamp(1rem,3svh,2.5rem)]">
        <h1
          id="hero-title"
          className="max-w-4xl font-heading text-[min(2.25rem,calc((100vw-2rem)/11.5))] leading-[1.12] font-black tracking-tight uppercase [text-shadow:0_2px_18px_rgb(0_0_0/0.35)] sm:text-5xl lg:text-[clamp(2.25rem,5.4svh,3.2rem)] 2xl:max-w-5xl"
        >
          {t("heroTitle")}
        </h1>

        {/*
          Scrolling admissions ribbon: one link, two copies of the text on a loop.
          Hovering or focusing it stops it.
        */}
        <Link
          href="/admissions"
          className="group relative block w-full max-w-4xl overflow-hidden bg-black/40 [mask-image:linear-gradient(90deg,transparent,black_5%,black_95%,transparent)] text-[0.9375rem] font-normal text-white/85 backdrop-blur-[2px] transition-colors hover:bg-black/55 sm:text-base 2xl:max-w-5xl"
        >
          <span className="sr-only">
            {t.rich("ribbon", { b: (chunks) => chunks })}. {t("admissionsCta")}
          </span>
          <span
            aria-hidden="true"
            className="flex w-max animate-marquee group-hover:[animation-play-state:paused] group-focus-visible:[animation-play-state:paused]"
          >
            {[0, 1].map((copy) => (
              <span key={copy} className="flex h-11 shrink-0 items-center gap-4 pr-6 leading-none whitespace-nowrap">
                <span>
                  {t.rich("ribbon", { b: (chunks) => <span className="font-semibold text-brand">{chunks}</span> })}
                </span>
                <span className="inline-flex items-center gap-1.5 border border-white/30 px-2.5 py-1.5 text-[0.6875rem] font-semibold tracking-[0.12em] text-white uppercase transition-colors group-hover:border-brand group-hover:bg-brand">
                  {t("admissionsCta")}
                  <ArrowRightIcon className="size-3.5" />
                </span>
                <span className="size-1.5 shrink-0 bg-brand" />
              </span>
            ))}
          </span>
        </Link>

        {posts.length > 0 ? (
          // Wider (so taller) where the screen has height to spare, still fitting the first screen at 1280x720.
          <div className="w-full max-w-5xl lg:max-w-[clamp(64rem,calc(100svh*1.42),80rem)]">
            <NewsCarousel label={t("latestNews")}>
              {posts.map((post) => (
                <NewsCard key={post.slug} post={post} variant="hero" />
              ))}
            </NewsCarousel>
          </div>
        ) : null}
      </Container>

      {/*
        Stats band over the bottom of the image. On wide screens, hovering a
        stat slides a white panel up behind it and a photo up and out above it, fading in.
      */}
      <ul className="grid grid-cols-2 border-t border-white/15 bg-black/30 backdrop-blur-[2px] lg:grid-cols-4 lg:bg-transparent lg:backdrop-blur-none">
        {stats.map(({ value, label, href }, i) => (
          <li
            key={label}
            className="border-white/25 even:border-l lg:[&:not(:first-child)]:border-l max-lg:[&:nth-child(n+3)]:border-t"
          >
            <a
              href={href}
              className="group relative isolate flex h-full min-h-40 flex-col items-center justify-center gap-3 px-4 py-8 text-center outline-none sm:min-h-44 lg:min-h-0 lg:gap-[clamp(0.25rem,1.2svh,0.75rem)] lg:py-[clamp(0.75rem,2.6svh,2rem)]"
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
                className="size-11 transition-[filter] duration-300 lg:size-[clamp(2rem,5svh,2.75rem)] lg:group-hover:invert-[.6] lg:group-focus-visible:invert-[.6]"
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
