"use client";

import Image from "next/image";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { usePaginatedQuery, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { ImageIcon, NewspaperIcon, PlusIcon, SearchIcon } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { PublicationStatus } from "@/convex/model";
import { AdminPage } from "@/components/admin/page";
import { formatDay } from "@/components/admin/format";
import { StatusBadge } from "@/components/admin/publication";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { categoryLabels } from "./post-editor";

type Row = FunctionReturnType<typeof api.posts.adminSearch>[number];
type Filter = "all" | PublicationStatus;

export function NewsList() {
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const text = useDeferredValue(search.trim());
  const status = filter === "all" ? undefined : filter;
  const counts = useQuery(api.posts.counts);
  const list = usePaginatedQuery(api.posts.adminList, text ? "skip" : { status }, { initialNumItems: 30 });
  const found = useQuery(api.posts.adminSearch, text ? { text, status } : "skip");
  const rows: Row[] | undefined = text ? found : list.status === "LoadingFirstPage" ? undefined : list.results;
  const total = counts ? counts.draft + counts.scheduled + counts.published : undefined;

  return (
    <AdminPage
      wide
      title="Новини"
      actions={
        <Button className="h-10 px-4" nativeButton={false} render={<Link href="/admin/news/new" />}>
          <PlusIcon />
          Нова новина
        </Button>
      }
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <TabsList className="h-10 w-full overflow-x-auto overflow-y-hidden group-data-horizontal/tabs:h-10 md:w-fit">
            <FilterTab value="all" label="Усі" count={total} />
            <FilterTab value="published" label="Опубліковані" count={counts?.published} />
            <FilterTab value="scheduled" label="Заплановані" count={counts?.scheduled} />
            <FilterTab value="draft" label="Чернетки" count={counts?.draft} />
          </TabsList>
        </Tabs>
        <InputGroup className="h-10 md:w-80">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Пошук за заголовком"
            aria-label="Пошук новин"
          />
        </InputGroup>
      </div>

      {rows === undefined ? (
        <div className="flex flex-col gap-2 border bg-background p-4">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <Empty className="border bg-background">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <NewspaperIcon />
            </EmptyMedia>
            <EmptyTitle>{text ? "Нічого не знайдено" : "Тут поки порожньо"}</EmptyTitle>
            <EmptyDescription>
              {text ? "Спробуйте інше слово із заголовка." : "Створіть першу новину, і вона зʼявиться в цьому списку."}
            </EmptyDescription>
          </EmptyHeader>
          {!text ? (
            <EmptyContent>
              <Button className="h-10" nativeButton={false} render={<Link href="/admin/news/new" />}>
                <PlusIcon />
                Нова новина
              </Button>
            </EmptyContent>
          ) : null}
        </Empty>
      ) : (
        <ul className="flex flex-col divide-y border bg-background">
          {rows.map((row) => (
            <li key={row._id}>
              <PostRow row={row} />
            </li>
          ))}
        </ul>
      )}

      {!text && list.status === "CanLoadMore" ? (
        <Button variant="outline" className="h-10 self-center px-6" onClick={() => list.loadMore(30)}>
          Показати ще
        </Button>
      ) : null}
      {!text && list.status === "LoadingMore" ? <Spinner className="self-center" /> : null}
    </AdminPage>
  );
}

function FilterTab({ value, label, count }: { value: Filter; label: string; count: number | undefined }) {
  return (
    <TabsTrigger value={value} className="h-8 px-3">
      {label}
      {count !== undefined ? <span className="text-xs text-muted-foreground tabular-nums">{count}</span> : null}
    </TabsTrigger>
  );
}

function PostRow({ row }: { row: Row }) {
  return (
    <Link
      href={`/admin/news/${row._id}`}
      className="flex items-center gap-3 px-3 py-3 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none sm:gap-4 sm:px-4"
    >
      <div className="relative aspect-[3/2] w-20 shrink-0 overflow-hidden bg-muted sm:w-24">
        {row.cover ? (
          <Image src={row.cover.url} alt="" fill sizes="6rem" className="object-cover" />
        ) : (
          <ImageIcon className="absolute inset-0 m-auto size-5 text-muted-foreground/50" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="line-clamp-2 text-sm font-semibold sm:text-base">{row.title || "Без назви"}</span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <time dateTime={row.date}>{formatDay(row.date)}</time>
          <span>{categoryLabels[row.category]}</span>
          {row.hasEn ? (
            <Badge variant="outline" className="h-4 px-1.5 text-[0.65rem]">
              EN
            </Badge>
          ) : null}
        </span>
      </div>
      <div className="hidden shrink-0 sm:block">
        <StatusBadge status={row.status} publishAt={row.publishAt} />
      </div>
      <div className="shrink-0 sm:hidden">
        <StatusDot status={row.status} />
      </div>
    </Link>
  );
}

function StatusDot({ status }: { status: PublicationStatus }) {
  const label = status === "published" ? "Опубліковано" : status === "scheduled" ? "Заплановано" : "Чернетка";
  const color =
    status === "published" ? "bg-brand" : status === "scheduled" ? "bg-brand-blue" : "bg-muted-foreground/40";
  return <span role="img" aria-label={label} title={label} className={`block size-2.5 rounded-full ${color}`} />;
}
