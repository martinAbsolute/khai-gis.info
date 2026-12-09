import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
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
import { RulesBanner } from "@/components/admissions/rules-banner";
import { PhotoGallery } from "@/components/site/photo-gallery";
import { Container, PageHeader, SectionHeading } from "@/components/site/section";
import { PlusIcon } from "lucide-react";
import { bachelor, careers, faqs, master, phd, studentLife } from "@/lib/content/admissions";
import { pageMetadata } from "@/lib/seo";
import { PageStructuredData } from "@/components/site/page-structured-data";
import { contact } from "@/lib/site";

/** The old site's green line illustrations for each tab. */
function tabIcon(n: number) {
  return <Image src={`/images/abit/tabs/${n}.png`} alt="" width={80} height={80} className="size-14 shrink-0" />;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/admissions">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, page: "admissions" });
}

export default async function AdmissionsPage({ params }: PageProps<"/[locale]/admissions">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "Admissions" });

  const bachelorPanel = (
    <div className="flex flex-col gap-10">
      <DocumentCards documents={bachelor.documents} />
      <section className="flex flex-col gap-5">
        <BlockTitle>{t("campaign")}</BlockTitle>
        <p className="border-l-4 border-brand bg-muted px-5 py-4 text-sm leading-relaxed">{bachelor.intro[locale]}</p>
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
        <article className="flex flex-col gap-4 border-t-4 border-brand pt-6">
          <BlockTitle>{phd.column.title[locale]}</BlockTitle>
          <FactList facts={phd.column.facts} />
          <div className="prose-copy bg-muted p-5 text-sm">
            {phd.column.about?.map((p) => (
              <p key={p.uk}>{p[locale]}</p>
            ))}
          </div>
        </article>
        <div className="flex flex-col gap-6">
          <section className="bg-muted p-6 sm:p-8">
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
        <article key={story.title.uk} className="flex flex-col gap-4 border-t-4 border-brand pt-6">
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
            <li key={field.uk} className="bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground">
              {field[locale]}
            </li>
          ))}
        </ul>
      </section>
      <div className="grid gap-6 md:grid-cols-2">
        {careers.positions.map((position, i) => (
          <article key={position.title.uk} className="flex flex-col overflow-hidden border border-border">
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
      <PageStructuredData locale={locale} page="admissions" />
      <PageHeader title={t("title")} description={t("description")}>
        <RulesBanner
          greeting={t("rulesGreeting")}
          body={t("rulesBody")}
          cta={t("rulesCta")}
          newTab={t("newTab")}
          title={t("rulesTitle")}
        />
      </PageHeader>
      <Container className="py-12 sm:py-16">
        <HashTabs
          label={t("title")}
          heading={t("sections")}
          aside={
            <div className="mt-6 flex flex-col gap-3 border-l-4 border-brand bg-muted px-5 py-4 text-sm">
              <p className="font-heading text-xs font-bold tracking-wider uppercase">{t("questionsTitle")}</p>
              <p className="leading-relaxed text-muted-foreground">{t("questionsText")}</p>
              <ul className="flex flex-col gap-1">
                {contact.phones.map((phone) => (
                  <li key={phone.tel}>
                    <a href={`tel:${phone.tel}`} className="font-semibold tabular-nums hover:text-primary">
                      {phone.display}
                    </a>
                  </li>
                ))}
              </ul>
              <Link href="/contact" className="link self-start text-xs font-bold tracking-wider uppercase">
                {t("contactLink")}
              </Link>
            </div>
          }
          tabs={[
            { value: "bachelor", label: t("tabs.bachelor"), icon: tabIcon(1), content: bachelorPanel },
            { value: "master", label: t("tabs.master"), icon: tabIcon(2), content: masterPanel },
            { value: "phd", label: t("tabs.phd"), icon: tabIcon(3), content: phdPanel },
            { value: "life", label: t("tabs.life"), icon: tabIcon(4), content: lifePanel },
            { value: "careers", label: t("tabs.careers"), icon: tabIcon(5), content: careersPanel },
          ]}
        />
      </Container>

      {/* FAQ built from the admissions tables; also published as FAQPage structured data. */}
      <section aria-labelledby="faq-title" className="border-t bg-muted/70 py-16 sm:py-20">
        <Container className="max-w-4xl">
          <SectionHeading id="faq-title" title={t("faqTitle")} />
          <div className="mt-10 divide-y border-y bg-background">
            {faqs.map((faq) => (
              <details key={faq.question.uk} className="group">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 px-5 py-4 font-heading text-sm leading-snug font-bold transition-colors hover:text-primary sm:px-6 [&::-webkit-details-marker]:hidden">
                  {faq.question[locale]}
                  <PlusIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-brand transition-transform duration-200 group-open:rotate-45"
                  />
                </summary>
                <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground sm:px-6">{faq.answer[locale]}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
