import Image from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { NewsPost } from "@/lib/news";

export async function NewsCard({ post, tone = "light" }: { post: NewsPost; tone?: "light" | "dark" }) {
  const format = await getFormatter();
  const t = await getTranslations("News.categories");
  const dark = tone === "dark";

  return (
    <article
      className={
        dark
          ? "group relative flex flex-col overflow-hidden rounded-2xl bg-white/8 ring-1 ring-white/15 backdrop-blur-md"
          : "group relative flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-border"
      }
    >
      {post.cover ? (
        <div className="relative aspect-video overflow-hidden">
          <Image
            src={post.cover.src}
            alt={post.cover.alt}
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className={dark ? "text-xs text-white/60" : "text-xs text-muted-foreground"}>
          <time dateTime={post.date}>{format.dateTime(new Date(post.date), { dateStyle: "long" })}</time>
          {" · "}
          {t(post.category)}
        </p>
        <h3 className="font-medium leading-snug">
          <Link href={`/news/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
      </div>
    </article>
  );
}
