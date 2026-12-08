import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  BriefcaseIcon,
  GraduationCapIcon,
  LibraryIcon,
  PartyPopperIcon,
  SchoolIcon,
} from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import {
  BlockTitle,
  CheckList,
  DocumentCards,
  FactList,
  Sources,
  SpecialtyCards,
} from "@/components/admissions/blocks";
import { HashTabs } from "@/components/admissions/hash-tabs";
import { PhotoGallery } from "@/components/site/photo-gallery";
import { Container, PageHeader } from "@/components/site/section";
import { bachelor, careers, master, phd, rulesHref, studentLife } from "@/lib/content/admissions";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/admissions">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "Admissions" });
  return pageMetadata({ locale, href: "/admissions", title: t("title"), description: t("description") });
}

export default async function AdmissionsPage({ params }: PageProps<"/[locale]/admissions">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "Admissions" });

  const bachelorPanel = (
    <div className="flex flex-col gap-10">
      <DocumentCards documents={bachelor.documents} />
      <section className="flex flex-col gap-5">
        <BlockTitle>{t("campaign")}</BlockTitle>
        <p className="rounded-2xl border-l-4 border-brand bg-secondary/50 px-5 py-4 text-sm leading-relaxed">
          {bachelor.intro[locale]}
        </p>
        <SpecialtyCards columns={bachelor.columns} />
      </section>
      <section className="flex flex-col gap-5">
        <BlockTitle>{t("features")}</BlockTitle>
        <CheckList items={bachelor.features} />
      </section>
      <Sources sources={bachelor.sources} />
    </div>
  );

  const masterPanel = (
    <div className="flex flex-col gap-10">
      <DocumentCards documents={master.documents} />
      <section className="flex flex-col gap-5">
        <BlockTitle>{t("campaign")}</BlockTitle>
        <SpecialtyCards columns={master.columns} />
      </section>
      <Sources sources={master.sources} />
    </div>
  );

  const phdPanel = (
    <div className="flex flex-col gap-10">
      <DocumentCards documents={phd.documents} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <article className="flex flex-col gap-4 rounded-3xl bg-card p-6 ring-1 ring-border sm:p-8">
          <BlockTitle>{phd.column.title[locale]}</BlockTitle>
          <FactList facts={phd.column.facts} />
          <div className="prose-copy rounded-2xl bg-muted/60 p-5 text-sm">
            {phd.column.about?.map((p) => <p key={p.uk}>{p[locale]}</p>)}
          </div>
        </article>
        <div className="flex flex-col gap-6">
          <section className="rounded-3xl bg-secondary/50 p-6 sm:p-8">
            <BlockTitle className="text-lg">{t("usefulLinks")}</BlockTitle>
            <ul className="prose-copy mt-4 text-sm">
              {phd.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label[locale]}
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <Image
            src="/images/abit/phd.png"
            alt={t("phdImageAlt")}
            width={384}
            height={480}
            sizes="20rem"
            className="mx-auto h-auto w-full max-w-64"
          />
        </div>
      </div>
      <Sources sources={phd.sources} />
    </div>
  );

  const lifePanel = (
    <div className="grid gap-6 xl:grid-cols-2">
      {studentLife.map((story) => (
        <article key={story.title.uk} className="flex flex-col gap-4 rounded-3xl bg-card p-6 ring-1 ring-border sm:p-8">
          <BlockTitle>{story.title[locale]}</BlockTitle>
          <p className="leading-relaxed text-muted-foreground">{story.body[locale]}</p>
          {story.link ? (
            story.link.internal ? (
              <Link href={story.link.href} className="link self-start text-sm">
                {story.link.label[locale]}
              </Link>
            ) : (
              <a href={story.link.href} target="_blank" rel="noopener noreferrer" className="link self-start text-sm">
                {story.link.label[locale]}
              </a>
            )
          ) : null}
          {story.photos.length ? (
            <PhotoGallery
              className="mt-auto pt-2"
              photos={story.photos.map((src, i) => ({
                src,
                alt: t("photoAlt", { title: story.title[locale], n: i + 1 }),
              }))}
            />
          ) : null}
        </article>
      ))}
    </div>
  );

  const careersPanel = (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-5">
        <BlockTitle>{t("careersTitle")}</BlockTitle>
        <p className="text-muted-foreground">{t("careersIntro")}</p>
        <ul className="flex flex-wrap gap-2">
          {careers.fields.map((field) => (
            <li key={field.uk} className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground">
              {field[locale]}
            </li>
          ))}
        </ul>
      </section>
      <div className="grid gap-6 md:grid-cols-2">
        {careers.positions.map((position, i) => (
          <article key={position.title.uk} className="flex flex-col overflow-hidden rounded-3xl bg-card ring-1 ring-border">
            <div className="relative aspect-[16/9] bg-muted">
              <Image
                src={i === 0 ? "/images/abit/careers-1.png" : "/images/abit/careers-2.png"}
                alt=""
                fill
                sizes="(min-width: 768px) 30rem, 100vw"
                className="object-contain p-4"
              />
            </div>
            <div className="flex flex-col gap-2 p-6">
              <BlockTitle className="text-lg">{position.title[locale]}</BlockTitle>
              <p className="text-sm leading-relaxed text-muted-foreground">{position.body[locale]}</p>
            </div>
          </article>
        ))}
      </div>
      <Sources sources={careers.sources} />
    </div>
  );

  return (
    <>
      <PageHeader title={t("title")} description={t("description")}>
        <p className="text-sm text-muted-foreground">
          {t("rulesText")}{" "}
          <a href={rulesHref} target="_blank" rel="noopener noreferrer" className="link">
            {t("rulesLink")}
          </a>
          .
        </p>
      </PageHeader>
      <Container className="py-12 sm:py-16">
        <HashTabs
          label={t("title")}
          tabs={[
            { value: "bachelor", label: t("tabs.bachelor"), icon: <SchoolIcon aria-hidden="true" />, content: bachelorPanel },
            { value: "master", label: t("tabs.master"), icon: <GraduationCapIcon aria-hidden="true" />, content: masterPanel },
            { value: "phd", label: t("tabs.phd"), icon: <LibraryIcon aria-hidden="true" />, content: phdPanel },
            { value: "life", label: t("tabs.life"), icon: <PartyPopperIcon aria-hidden="true" />, content: lifePanel },
            { value: "careers", label: t("tabs.careers"), icon: <BriefcaseIcon aria-hidden="true" />, content: careersPanel },
          ]}
        />
      </Container>
    </>
  );
}
