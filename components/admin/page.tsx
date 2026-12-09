import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeftIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Page frame: a title row (with optional back link and actions) over the content. */
export function AdminPage({
  title,
  description,
  back,
  actions,
  children,
  className,
  wide = false,
}: {
  title: ReactNode;
  description?: ReactNode;
  back?: { href: string; label: string };
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  wide?: boolean;
}) {
  return (
    <main
      className={cn(
        "mx-auto flex w-full flex-col gap-6 px-4 py-6 sm:px-6 lg:py-8",
        wide ? "max-w-7xl" : "max-w-5xl",
        className,
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          {back ? (
            <Link
              href={back.href}
              className="-ml-1 inline-flex w-fit items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ChevronLeftIcon className="size-4" />
              {back.label}
            </Link>
          ) : null}
          <span aria-hidden="true" className="title-bar" />
          <h1 className="font-heading text-2xl leading-tight font-black tracking-tight break-words text-brand-blue uppercase sm:text-3xl">
            {title}
          </h1>
          {description ? <p className="max-w-2xl text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {children}
    </main>
  );
}

/** A white panel, the admin's basic surface. */
export function Panel({
  title,
  description,
  actions,
  children,
  className,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("border bg-background", className)}>
      {title ? (
        <div className="flex items-start justify-between gap-3 border-b px-4 py-3 sm:px-5">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-sm font-bold tracking-wide uppercase">{title}</h2>
            {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
          </div>
          {actions}
        </div>
      ) : null}
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}
