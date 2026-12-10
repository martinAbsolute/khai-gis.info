"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { FolderTreeIcon, ImageIcon, ImagesIcon, PlusIcon, SearchIcon } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { AlbumKind, PublicationStatus } from "@/convex/model";
import { AdminPage } from "@/components/admin/page";
import { formatDay } from "@/components/admin/format";
import { StatusBadge } from "@/components/admin/publication";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoriesSheet } from "./categories-sheet";
import { albumLabels, countLabel } from "./labels";

export function AlbumList({ kind }: { kind: AlbumKind }) {
  const labels = albumLabels[kind];
  const albums = useQuery(api.albums.adminList, { kind });
  const categories = useQuery(api.albums.categories, kind === "gallery" ? {} : "skip");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | PublicationStatus>("all");
  const [category, setCategory] = useState<string>("all");
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return albums?.filter(
      (a) =>
        (status === "all" || a.status === status) &&
        (category === "all" || (category === "none" ? !a.categoryId : a.categoryId === category)) &&
        (!q || a.title.toLowerCase().includes(q) || a.titleEn?.toLowerCase().includes(q)),
    );
  }, [albums, search, status, category]);

  const categoryName = (id?: string) => categories?.find((c) => c._id === id)?.name.uk;

  return (
    <AdminPage
      wide
      title={labels.list}
      description={labels.listDescription}
      actions={
        <>
          {kind === "gallery" ? (
            <Button variant="outline" className="h-10" onClick={() => setCategoriesOpen(true)}>
              <FolderTreeIcon />
              Категорії
            </Button>
          ) : null}
          <Button className="h-10 px-4" nativeButton={false} render={<Link href={`${labels.basePath}/new`} />}>
            <PlusIcon />
            {labels.newTitle}
          </Button>
        </>
      }
    >
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <InputGroup className="h-10">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Пошук за назвою"
            aria-label="Пошук"
          />
        </InputGroup>
        <NativeSelect
          className="w-full sm:w-44 [&_select]:h-10"
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
          aria-label="Статус"
        >
          <NativeSelectOption value="all">Усі статуси</NativeSelectOption>
          <NativeSelectOption value="published">Опубліковані</NativeSelectOption>
          <NativeSelectOption value="scheduled">Заплановані</NativeSelectOption>
          <NativeSelectOption value="draft">Чернетки</NativeSelectOption>
        </NativeSelect>
        {kind === "gallery" ? (
          <NativeSelect
            className="w-full sm:w-52 [&_select]:h-10"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Категорія"
          >
            <NativeSelectOption value="all">Усі категорії</NativeSelectOption>
            {categories?.map((c) => (
              <NativeSelectOption key={c._id} value={c._id}>
                {c.name.uk}
              </NativeSelectOption>
            ))}
            <NativeSelectOption value="none">Без категорії</NativeSelectOption>
          </NativeSelect>
        ) : null}
      </div>

      {visible === undefined ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="aspect-[4/3]" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <Empty className="border bg-background">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ImagesIcon />
            </EmptyMedia>
            <EmptyTitle>{albums?.length ? "Нічого не знайдено" : labels.empty}</EmptyTitle>
            <EmptyDescription>
              {albums?.length ? "Змініть пошук або фільтри." : labels.listDescription}
            </EmptyDescription>
          </EmptyHeader>
          {!albums?.length ? (
            <EmptyContent>
              <Button className="h-10" nativeButton={false} render={<Link href={`${labels.basePath}/new`} />}>
                <PlusIcon />
                {labels.newTitle}
              </Button>
            </EmptyContent>
          ) : null}
        </Empty>
      ) : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {visible.map((album) => (
            <li key={album._id}>
              <Link
                href={`${labels.basePath}/${album._id}`}
                className="group flex h-full flex-col border bg-background transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  {album.cover ? (
                    <Image
                      src={album.cover.url}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 18rem, (min-width: 768px) 30vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <ImageIcon className="absolute inset-0 m-auto size-8 text-muted-foreground/40" />
                  )}
                  <span className="absolute top-2 left-2">
                    <StatusBadge status={album.status} publishAt={album.publishAt} />
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-1 p-3">
                  <span className="line-clamp-2 text-sm leading-snug font-semibold">{album.title}</span>
                  <span className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-muted-foreground">
                    <span>{countLabel(kind, album.itemCount)}</span>
                    <time dateTime={album.date}>{formatDay(album.date)}</time>
                    {album.hasEn ? (
                      <Badge variant="outline" className="h-4 px-1.5 text-[0.65rem]">
                        EN
                      </Badge>
                    ) : null}
                  </span>
                  {kind === "gallery" && album.categoryId ? (
                    <span className="truncate text-xs text-primary">{categoryName(album.categoryId)}</span>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {kind === "gallery" ? <CategoriesSheet open={categoriesOpen} onOpenChange={setCategoriesOpen} /> : null}
    </AdminPage>
  );
}
