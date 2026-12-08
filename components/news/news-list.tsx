import { getLocale, getTranslations } from "next-intl/server";
import { NewspaperIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { BrandIcon } from "@/components/site/brand-icon";
import { EmptyState } from "@/components/site/empty-state";
import { Button } from "@/components/ui/button";
import { getPosts, type NewsCategory } from "@/lib/news";
import { social } from "@/lib/site";
import { cn } from "@/lib/utils";
import { NewsCard } from "./news-card";

/** Category filter + post grid, shared by /news and /news/international. */
export async function NewsList({ category }: { category?: NewsCategory }) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("News");
  const posts = await getPosts(locale, { category });

  const filters = [
    { label: t("all"), href: "/news", active: !category },
    { label: t("internationalTitle"), href: "/news/international", active: category === "international" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <nav aria-label={t("title")} className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <Link
            key={filter.href}
            href={filter.href}
            aria-current={filter.active ? "page" : undefined}
            className={cn(
              "inline-flex h-9 items-center rounded-full px-4 text-sm font-medium ring-1 transition-colors",
              filter.active
                ? "bg-primary text-primary-foreground ring-primary"
                : "bg-background ring-border hover:bg-muted",
            )}
          >
            {filter.label}
          </Link>
        ))}
      </nav>

      {posts.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <NewsCard key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <EmptyState icon={NewspaperIcon} title={t("emptyTitle")} description={t("emptyText")}>
          <Button
            nativeButton={false}
            render={<a href={social.instagram.href} target="_blank" rel="noopener noreferrer" />}
            variant="outline"
            className="h-10 rounded-full px-4"
          >
            <BrandIcon name="instagram" className="size-4" />
            {t("followInstagram")}
          </Button>
        </EmptyState>
      )}
    </div>
  );
}
