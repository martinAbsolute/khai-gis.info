import Image from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import { ArrowRightIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { postAnchor, type NewsPost } from "@/lib/news";
import { cn } from "@/lib/utils";

/**
 * Two layouts from the old site:
 * - "hero": image tile with a dark caption, on the home hero
 * - "featured": the newest post, large, at the top of /news
 * - "list": a row with a big date, title, the opening paragraphs and image, on /news
 *
 * Posts the list shows in full (`post.complete`) have no link or "Read more" there.
 */
export async function NewsCard({ post, variant = "list" }: { post: NewsPost; variant?: "hero" | "featured" | "list" }) {
  const format = await getFormatter();
  const t = await getTranslations("Common");
  const tc = await getTranslations("News.categories");
  const date = new Date(post.date);
  // A post the list shows in full is read in place: the hero links to it there, lists don't link it.
  const href = post.complete ? `/news#${postAnchor(post.slug)}` : `/news/${post.slug}`;

  if (variant === "hero") {
    return (
      <article className="group relative isolate flex aspect-[16/10] flex-col justify-end overflow-hidden bg-black/40 text-left lg:aspect-video">
        {post.cover ? (
          <Image
            src={post.cover.src}
            alt={post.cover.alt}
            fill
            draggable={false}
            sizes="(min-width: 1024px) 22rem, (min-width: 640px) 50vw, 100vw"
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
            <span className="text-[#ff4d74]">{t(post.complete ? "read" : "readMore")}</span>
          </p>
        </div>
      </article>
    );
  }

  // The old blog showed the opening of each post; fall back to the teaser when a post has no body text.
  const paragraphs =
    post.preview.paragraphs.length > 0
      ? post.preview.paragraphs
      : post.excerpt && post.excerpt !== post.title
        ? [post.excerpt]
        : [];
  const day = format.dateTime(date, { day: "numeric" });
  // Month as it reads after a day ("8 жовтня", not "жовтень"), without the day itself.
  const month = format.dateTime(date, { day: "numeric", month: "long" }).replace(/\d+/g, "").trim();
  const year = format.dateTime(date, { year: "numeric" });
  const readMore = (color = "text-brand-red") => (
    <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${color}`}>
      {t("readMore")}
      <ArrowRightIcon
        className="size-4 transition-transform duration-300 group-hover:translate-x-1"
        aria-hidden="true"
      />
    </span>
  );

  const full = post.complete;
  const title = (hoverColor: string) =>
    full ? (
      post.title
    ) : (
      <Link href={href} className={cn("transition-colors after:absolute after:inset-0", hoverColor)}>
        {post.title}
      </Link>
    );

  if (variant === "featured") {
    return (
      <article
        id={postAnchor(post.slug)}
        className={cn(
          "relative grid overflow-hidden bg-ink text-white lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]",
          !full && "group",
        )}
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-black/40 lg:aspect-auto lg:min-h-[26rem]">
          {post.cover ? (
            <Image
              src={post.cover.src}
              alt={post.cover.alt}
              fill
              preload
              sizes="(min-width: 1024px) 45rem, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : null}
        </div>
        <div className="flex flex-col gap-4 p-6 sm:p-8 lg:p-10">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold tracking-wider uppercase">
            <span className="bg-brand px-2 py-1 text-white">{tc(post.category)}</span>
            <time dateTime={post.date} className="text-white/70">
              {format.dateTime(date, { dateStyle: "long" })}
            </time>
          </p>
          <h2 className="font-heading text-2xl leading-tight font-black uppercase sm:text-3xl">
            {title("group-hover:text-brand")}
          </h2>
          {/* A teaser is trimmed to fit; a post read in place shows all of its text. */}
          <div
            className={cn(
              "flex flex-col gap-3 text-sm leading-relaxed text-white/75 sm:text-base",
              !full && "[&>p:nth-child(n+3)]:max-lg:hidden",
            )}
          >
            {(full ? paragraphs : paragraphs.slice(0, 4)).map((text, i) => (
              <p key={i} className={full ? undefined : "line-clamp-5"}>
                {text}
              </p>
            ))}
          </div>
          {full ? null : <div className="mt-auto pt-2">{readMore("text-[#ff4d74]")}</div>}
        </div>
      </article>
    );
  }

  return (
    <article
      id={postAnchor(post.slug)}
      className={cn(
        "relative grid gap-5 border-b py-10 first:pt-0 last:border-b-0 md:grid-cols-[4.5rem_minmax(0,1fr)] md:gap-8 lg:grid-cols-[4.5rem_minmax(0,1fr)_minmax(0,20rem)]",
        !full && "group",
      )}
    >
      <p className="flex flex-row items-baseline gap-2 font-heading md:flex-col md:items-center md:gap-1 md:border-r-2 md:border-brand md:pr-5 md:text-center">
        <time dateTime={post.date} className="contents">
          <span className="text-3xl leading-none font-black text-brand-blue md:text-4xl">{day}</span>
          <span className="text-xs font-semibold text-muted-foreground uppercase">{month}</span>
          <span className="text-xs text-muted-foreground">{year}</span>
        </time>
      </p>
      <div className="flex min-w-0 flex-col gap-3">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">{tc(post.category)}</p>
        <h2 className="font-heading text-lg leading-snug font-extrabold uppercase sm:text-xl">
          {title("group-hover:text-primary")}
        </h2>
        {paragraphs.length > 0 ? (
          <div
            className={cn(
              "flex flex-col gap-2.5 leading-relaxed text-muted-foreground",
              !full && "max-sm:[&>p:nth-child(n+3)]:hidden",
            )}
          >
            {paragraphs.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
        ) : null}
        {full ? null : <div className="pt-1">{readMore()}</div>}
      </div>
      {post.photo ? (
        <div className="relative aspect-[3/2] self-start overflow-hidden bg-muted max-md:order-first md:col-start-2 lg:col-start-auto">
          <Image
            src={post.photo.src}
            alt={post.photo.alt}
            fill
            sizes="(min-width: 1024px) 20rem, (min-width: 768px) 80vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      ) : null}
    </article>
  );
}
