import { getLocale, getTranslations } from "next-intl/server";
import { ArrowUpRightIcon, CheckIcon, FileTextIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/routing";
import type { Fact, ProgramDocument, Source, SpecialtyColumn } from "@/lib/content/admissions";
import { cn } from "@/lib/utils";

export function BlockTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h3 className={cn("font-heading text-base font-extrabold tracking-wide uppercase", className)}>{children}</h3>;
}

export async function DocumentCards({ documents }: { documents: ProgramDocument[] }) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Admissions");
  const tc = await getTranslations("Common");

  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {documents.map((doc) => {
        const isPdfOnSite = doc.href.startsWith("/");
        return (
          <li key={doc.href}>
            <a
              href={doc.href}
              target="_blank"
              rel="noopener noreferrer"
              // Solid green cards, as on the old site.
              className="group flex h-full flex-col gap-3 bg-primary p-5 text-primary-foreground transition-colors hover:bg-[#276f2a]"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-[0.7rem] font-bold tracking-[0.14em] text-white/80 uppercase">
                  {t(`documentKind.${doc.kind}`)}
                </p>
                <span className="inline-flex shrink-0 items-center gap-1 bg-white/15 px-1.5 py-0.5 text-[0.7rem] font-semibold">
                  <FileTextIcon className="size-3" aria-hidden="true" />
                  {tc("pdf")}
                </span>
              </div>
              {doc.title ? <p className="font-heading text-lg leading-snug font-bold">{doc.title[locale]}</p> : null}
              <dl className="flex flex-col gap-1.5 text-sm">
                {doc.rows.map((row) => (
                  <div key={row.label.uk}>
                    <dt className="inline font-bold">{row.label[locale]}: </dt>
                    <dd className="inline text-white/90">{row.value[locale]}</dd>
                  </div>
                ))}
              </dl>
              <span className="mt-auto inline-flex items-center gap-1 pt-1 text-xs font-bold tracking-wider uppercase">
                {isPdfOnSite ? t("openPdf") : "khai.edu"}
                <ArrowUpRightIcon
                  className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
                <span className="sr-only">{tc("opensInNewTab")}</span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export async function FactList({ facts }: { facts: Fact[] }) {
  const locale = (await getLocale()) as Locale;
  return (
    <dl className="divide-y divide-border text-sm">
      {facts.map((fact) => (
        <div key={fact.label.uk} className="grid gap-1 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-4">
          <dt className="font-bold">{fact.label[locale]}</dt>
          <dd className="text-muted-foreground">{fact.value[locale]}</dd>
        </div>
      ))}
    </dl>
  );
}

export async function SpecialtyCards({ columns }: { columns: SpecialtyColumn[] }) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Admissions");

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {columns.map((column) => (
        <article key={column.title.uk} className="flex flex-col gap-4 border-t-4 border-brand pt-6">
          <header>
            <p className="font-heading text-sm font-extrabold tracking-wide uppercase">{t("specialty")}</p>
            <h4 className="mt-1 font-heading text-lg leading-snug font-extrabold uppercase">{column.title[locale]}</h4>
            {column.subtitle ? <p className="mt-1 text-muted-foreground">{column.subtitle[locale]}</p> : null}
          </header>
          <FactList facts={column.facts} />
          {column.about?.length ? (
            <div className="prose-copy bg-muted p-5 text-sm">
              {column.about.map((paragraph) => (
                <p key={paragraph.uk}>{paragraph[locale]}</p>
              ))}
              {column.programHref ? (
                <p>
                  <a href={column.programHref} target="_blank" rel="noopener noreferrer">
                    {t("programPage")}
                  </a>
                </p>
              ) : null}
            </div>
          ) : null}
        </article>
      ))}
    </div>
  );
}

export async function CheckList({ items }: { items: Array<{ uk: string; en: string }> }) {
  const locale = (await getLocale()) as Locale;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.uk} className="flex gap-3 bg-muted p-4 text-sm leading-relaxed">
          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center bg-primary text-primary-foreground">
            <CheckIcon className="size-3" aria-hidden="true" />
          </span>
          {item[locale]}
        </li>
      ))}
    </ul>
  );
}

export async function Sources({ sources }: { sources: Source[] }) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Admissions");
  return (
    <p className="border-t pt-4 text-xs leading-relaxed text-muted-foreground">
      {t("sources")}:{" "}
      {sources.map((source, i) => (
        <span key={source.href}>
          <a
            href={source.href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground"
          >
            {source.label[locale]}
          </a>
          {i < sources.length - 1 ? ", " : "."}
        </span>
      ))}
    </p>
  );
}
