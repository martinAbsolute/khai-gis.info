import { getLocale, getTranslations } from "next-intl/server";
import { ChevronLeftIcon, ChevronRightIcon, NewspaperIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { BrandIcon } from "@/components/site/brand-icon";
import { EmptyState } from "@/components/site/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getPosts, type NewsCategory } from "@/lib/news";
import { social } from "@/lib/site";
import { cn } from "@/lib/utils";
import { NewsCard } from "./news-card";

/** Category filter + post list + pager, shared by /news and /news/international. */
export async function NewsList({ category, page = 1 }: { category?: NewsCategory; page?: number }) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("News");
  const { posts, page: current, pageCount } = await getPosts(locale, { category, page });
  const basePath = category === "international" ? "/news/international" : "/news";

  const filters = [
    { label: t("all"), href: "/news", active: !category },
    { label: t("internationalTitle"), href: "/news/international", active: category === "international" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <NewsFilters label={t("title")} filters={filters} />

      {posts.length > 0 ? (
        <>
          <div className="flex flex-col">
            {posts.map((post) => (
              <NewsCard key={post.slug} post={post} />
            ))}
          </div>
          {pageCount > 1 ? (
            <Pager
              basePath={basePath}
              page={current}
              pageCount={pageCount}
              labels={{ nav: t("pages"), previous: t("previousPage"), next: t("nextPage"), page: (n) => t("page", { n }) }}
            />
          ) : null}
        </>
      ) : (
        <EmptyState icon={NewspaperIcon} title={t("emptyTitle")} description={t("emptyText")}>
          <Button
            nativeButton={false}
            render={<a href={social.instagram.href} target="_blank" rel="noopener noreferrer" />}
            variant="outline"
            className="h-10 px-4"
          >
            <BrandIcon name="instagram" className="size-4" />
            {t("followInstagram")}
          </Button>
        </EmptyState>
      )}
    </div>
  );
}

function NewsFilters({ label, filters }: { label: string; filters: { label: string; href: string; active: boolean }[] }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {filters.map((filter) => (
        <Link
          key={filter.href}
          href={filter.href}
          aria-current={filter.active ? "page" : undefined}
          className={cn(
            "inline-flex h-9 items-center rounded-sm px-4 text-xs font-semibold tracking-wider uppercase transition-colors",
            filter.active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-primary",
          )}
        >
          {filter.label}
        </Link>
      ))}
    </nav>
  );
}

/** Placeholder while the list streams in (the page number comes from the URL). */
export function NewsListSkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-hidden="true">
      <div className="flex gap-2">
        <Skeleton className="h-9 w-28 rounded-sm" />
        <Skeleton className="h-9 w-48 rounded-sm" />
      </div>
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="grid gap-6 border-b py-10 first:pt-0 md:grid-cols-[5rem_minmax(0,1fr)_minmax(0,22rem)] md:gap-8">
          <Skeleton className="h-16 w-16" />
          <div className="flex flex-col gap-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-16 w-full" />
          </div>
          <Skeleton className="aspect-[3/2]" />
        </div>
      ))}
    </div>
  );
}

function Pager({
  basePath,
  page,
  pageCount,
  labels,
}: {
  basePath: string;
  page: number;
  pageCount: number;
  labels: { nav: string; previous: string; next: string; page: (n: number) => string };
}) {
  const href = (n: number) => (n === 1 ? basePath : `${basePath}?page=${n}`);
  // First, last, and the current page with its neighbours; gaps become "…".
  const shown = [...new Set([1, page - 1, page, page + 1, pageCount])].filter((n) => n >= 1 && n <= pageCount).sort((a, b) => a - b);
  const square =
    "inline-flex size-10 items-center justify-center text-sm font-semibold transition-colors hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

  return (
    <nav aria-label={labels.nav} className="flex items-center justify-center gap-1 border-t pt-8">
      {page > 1 ? (
        <Link href={href(page - 1)} className={square} aria-label={labels.previous} rel="prev">
          <ChevronLeftIcon className="size-4" />
        </Link>
      ) : (
        <span className={cn(square, "text-muted-foreground/40")} aria-hidden="true">
          <ChevronLeftIcon className="size-4" />
        </span>
      )}
      {shown.map((n, i) => (
        <span key={n} className="contents">
          {i > 0 && n - shown[i - 1] > 1 ? (
            <span className="inline-flex size-10 items-center justify-center text-muted-foreground" aria-hidden="true">
              …
            </span>
          ) : null}
          <Link
            href={href(n)}
            aria-label={labels.page(n)}
            aria-current={n === page ? "page" : undefined}
            className={cn(square, n === page && "bg-primary text-primary-foreground hover:text-primary-foreground")}
          >
            {n}
          </Link>
        </span>
      ))}
      {page < pageCount ? (
        <Link href={href(page + 1)} className={square} aria-label={labels.next} rel="next">
          <ChevronRightIcon className="size-4" />
        </Link>
      ) : (
        <span className={cn(square, "text-muted-foreground/40")} aria-hidden="true">
          <ChevronRightIcon className="size-4" />
        </span>
      )}
    </nav>
  );
}
