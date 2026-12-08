import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArrowUpRightIcon, FileTextIcon } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { Container, PageHeader } from "@/components/site/section";
import { qualityYears } from "@/lib/content/education-quality";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/education-quality">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "EducationQuality" });
  return pageMetadata({ locale, href: "/education-quality", title: t("title"), description: t("description") });
}

export default async function EducationQualityPage({ params }: PageProps<"/[locale]/education-quality">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "EducationQuality" });
  const tc = await getTranslations({ locale, namespace: "Common" });

  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[12rem_minmax(0,1fr)]">
          <nav aria-label={t("title")} className="hidden lg:block">
            <ul className="sticky top-24 flex flex-col gap-1 border-l text-sm">
              {qualityYears.map((y) => (
                <li key={y.year}>
                  <a
                    href={`#y${y.year.slice(0, 4)}`}
                    className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
                  >
                    {y.year}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-col gap-12">
            {qualityYears.map((y) => (
              <section key={y.year} id={`y${y.year.slice(0, 4)}`} aria-labelledby={`y${y.year.slice(0, 4)}-title`}>
                <h2 id={`y${y.year.slice(0, 4)}-title`} className="font-heading text-2xl font-semibold tracking-tight">
                  {t("year", { year: y.year })}
                </h2>
                <ul className="mt-5 grid gap-3">
                  {y.documents.map((doc) => (
                    <li key={doc.href}>
                      <a
                        href={doc.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start gap-4 rounded-2xl p-4 ring-1 ring-border transition-colors hover:bg-muted/60 hover:ring-primary/30"
                      >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                          <FileTextIcon className="size-5" aria-hidden="true" />
                        </span>
                        <span className="flex-1 pt-0.5 text-sm leading-relaxed sm:text-base">{doc.title[locale]}</span>
                        <span className="flex shrink-0 items-center gap-1 pt-1 text-xs font-semibold text-muted-foreground group-hover:text-primary">
                          {tc("pdf")}
                          <ArrowUpRightIcon className="size-4" aria-hidden="true" />
                          <span className="sr-only">{tc("opensInNewTab")}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </Container>
    </>
  );
}
