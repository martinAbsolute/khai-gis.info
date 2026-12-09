"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useQuery } from "convex/react";
import {
  CalendarClockIcon,
  ImageIcon,
  ImagesIcon,
  LandmarkIcon,
  NewspaperIcon,
  PlusIcon,
  UsersRoundIcon,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { AdminPage, Panel } from "@/components/admin/page";
import { formatDateTime, formatRelative } from "@/components/admin/format";
import { StatusBadge } from "@/components/admin/publication";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function Overview() {
  const me = useQuery(api.users.me);
  const data = useQuery(api.dashboard.overview);

  return (
    <AdminPage
      wide
      title={me ? `Вітаємо, ${me.username}` : "Огляд"}
      description="Короткий огляд вмісту сайту та швидкі дії."
      actions={
        <>
          <Button className="h-10 px-4" nativeButton={false} render={<Link href="/admin/news/new" />}>
            <PlusIcon />
            Новина
          </Button>
          <Button
            variant="outline"
            className="h-10 px-4"
            nativeButton={false}
            render={<Link href="/admin/galleries/new" />}
          >
            <PlusIcon />
            Галерея
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          href="/admin/news"
          icon={<NewspaperIcon />}
          label="Новини на сайті"
          value={data?.posts.published}
          note={data ? `${data.posts.drafts} чернеток` : undefined}
        />
        <Stat
          href="/admin/galleries"
          icon={<ImagesIcon />}
          label="Галереї"
          value={data?.galleries.total}
          note={data ? `${data.galleries.photos} фото` : undefined}
        />
        <Stat
          href="/admin/museum"
          icon={<LandmarkIcon />}
          label="Колекції музею"
          value={data?.museums.total}
          note={data ? `${data.museums.exhibits} експонатів` : undefined}
        />
        <Stat
          href="/admin/staff"
          icon={<UsersRoundIcon />}
          label="Викладачі на сайті"
          value={data?.staff.visible}
          note={
            data && data.staff.total !== data.staff.visible
              ? `ще ${data.staff.total - data.staff.visible} приховано`
              : undefined
          }
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel
          title="Нещодавно змінені новини"
          actions={
            <Link href="/admin/news" className="link text-xs">
              Усі новини
            </Link>
          }
        >
          {data === undefined ? (
            <Skeleton className="h-64" />
          ) : data.recentlyEdited.length === 0 ? (
            <p className="text-sm text-muted-foreground">Новин ще немає.</p>
          ) : (
            <ul className="-my-2 flex flex-col divide-y">
              {data.recentlyEdited.map((post) => (
                <li key={post.id}>
                  <Link href={`/admin/news/${post.id}`} className="flex items-center gap-3 py-2.5 hover:text-primary">
                    <span className="relative aspect-[3/2] w-16 shrink-0 overflow-hidden bg-muted">
                      {post.cover ? (
                        <Image src={post.cover.url} alt="" fill sizes="4rem" className="object-cover" />
                      ) : (
                        <ImageIcon className="absolute inset-0 m-auto size-4 text-muted-foreground/40" />
                      )}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-semibold">{post.title || "Без назви"}</span>
                      <span className="text-xs text-muted-foreground">Змінено {formatRelative(post.updatedAt)}</span>
                    </span>
                    <span className="hidden sm:block">
                      <StatusBadge status={post.status} publishAt={post.publishAt} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel title="Заплановано">
            {data === undefined ? (
              <Skeleton className="h-24" />
            ) : data.scheduled.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Нічого не заплановано. Новину чи галерею можна опублікувати пізніше: оберіть «Запланувати».
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {data.scheduled.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={
                        item.kind === "post"
                          ? `/admin/news/${item.id}`
                          : item.kind === "gallery"
                            ? `/admin/galleries/${item.id}`
                            : `/admin/museum/${item.id}`
                      }
                      className="flex items-start gap-3 hover:text-primary"
                    >
                      <CalendarClockIcon className="mt-0.5 size-4 shrink-0 text-brand-blue" />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-semibold">{item.title}</span>
                        <span className="text-xs text-muted-foreground">{formatDateTime(item.publishAt)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          {data && data.posts.withoutEn > 0 ? (
            <Panel title="Без перекладу">
              <p className="text-sm text-muted-foreground">
                {data.posts.withoutEn} опублікованих новин не мають англійської версії, тому їх не видно на /en.
              </p>
            </Panel>
          ) : null}
        </div>
      </div>
    </AdminPage>
  );
}

function Stat({
  href,
  icon,
  label,
  value,
  note,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  value: number | undefined;
  note?: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-3 border border-t-4 border-t-brand bg-background p-4 transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <span className="flex items-center justify-between text-xs font-semibold tracking-wide text-muted-foreground uppercase [&_svg]:size-4 [&_svg]:text-primary">
        {label}
        {icon}
      </span>
      {value === undefined ? (
        <Skeleton className="h-9 w-16" />
      ) : (
        <span className="font-heading text-3xl font-black text-foreground tabular-nums">{value}</span>
      )}
      <span className="min-h-4 text-xs text-muted-foreground">{note}</span>
    </Link>
  );
}
