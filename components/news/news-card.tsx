import Image from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { NewsPost } from "@/lib/news";

/**
 * Two layouts from the old site:
 * - "hero": image tile with a dark caption, on the home hero
 * - "list": a row with a big date, title, excerpt and image, on /news
 */
export async function NewsCard({ post, variant = "list" }: { post: NewsPost; variant?: "hero" | "list" }) {
  const format = await getFormatter();
  const t = await getTranslations("Common");
  const tc = await getTranslations("News.categories");
  const date = new Date(post.date);
  const href = `/news/${post.slug}`;

  if (variant === "hero") {
    return (
      <article className="group relative isolate flex aspect-[3/2] flex-col justify-end overflow-hidden bg-black/40 text-left">
        {post.cover ? (
          <Image
            src={post.cover.src}
            alt={post.cover.alt}
            fill
            sizes="(min-width: 768px) 22rem, 100vw"
            className="-z-10 object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : null}
        <div className="bg-black/70 px-4 py-3">
          <h3 className="line-clamp-2 text-sm leading-snug font-semibold text-white">
            <Link href={href} className="after:absolute after:inset-0">
              {post.title}
            </Link>
          </h3>
          <p className="mt-1 text-xs text-white/75">
            <time dateTime={post.date}>{format.dateTime(date, { dateStyle: "short" })}</time>{" "}
            <span className="text-[#ff4d74]">{t("readMore")}</span>
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative grid gap-6 border-b py-10 first:pt-0 last:border-b-0 md:grid-cols-[5rem_minmax(0,1fr)_minmax(0,22rem)] md:gap-8">
      <p className="flex flex-row items-baseline gap-2 font-heading md:flex-col md:items-center md:gap-0 md:border-r-2 md:border-brand md:pr-6">
        <time dateTime={post.date} className="contents">
          <span className="text-3xl font-black text-foreground">{format.dateTime(date, { day: "numeric" })}</span>
          <span className="text-xs text-muted-foreground uppercase">{format.dateTime(date, { month: "short" })}</span>
          <span className="text-xs text-muted-foreground">{format.dateTime(date, { year: "numeric" })}</span>
        </time>
      </p>
      <div className="flex flex-col gap-3">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">{tc(post.category)}</p>
        <h2 className="font-heading text-lg leading-snug font-extrabold uppercase">
          <Link href={href} className="transition-colors after:absolute after:inset-0 group-hover:text-primary">
            {post.title}
          </Link>
        </h2>
        {post.excerpt ? <p className="line-clamp-4 leading-relaxed text-muted-foreground">{post.excerpt}</p> : null}
        <span className="text-sm font-medium text-brand-red">{t("readMore")}</span>
      </div>
      {post.cover ? (
        <div className="relative aspect-[3/2] overflow-hidden bg-muted">
          <Image
            src={post.cover.src}
            alt={post.cover.alt}
            fill
            sizes="(min-width: 768px) 22rem, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      ) : null}
    </article>
  );
}
