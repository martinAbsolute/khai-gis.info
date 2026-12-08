import Image from "next/image";
import { Fragment, type ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Container, SectionHeading } from "@/components/site/section";
import { CarouselItem } from "@/components/ui/carousel";
import { TeamCarousel } from "./team-carousel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { history, partners, staff, studyTopics } from "@/lib/content/home";

function external(href: string) {
  return function ExternalLink(chunks: ReactNode) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {chunks}
      </a>
    );
  };
}

export async function ProgramsSection() {
  const t = await getTranslations("Home.programs");

  const programs = [
    {
      title: t("geodesyTitle"),
      specialty: t("geodesySpecialty"),
      text: t("geodesyText"),
      image: "/images/home/program-geodesy.jpg",
      code: "G18",
    },
    {
      title: t("spaceTitle"),
      specialty: t("spaceSpecialty"),
      text: t("spaceText"),
      image: "/images/home/program-space.jpg",
      code: "E4",
    },
  ];

  return (
    <section id="programs" aria-labelledby="programs-title" className="bg-muted/70 py-20 sm:py-24">
      <Container>
        <SectionHeading id="programs-title" title={t("title")} description={t("description")} />
        <div className="mt-14 grid gap-12 lg:grid-cols-2 lg:gap-10">
          {programs.map((program) => (
            <article key={program.code} className="group flex flex-col gap-5 border-l-4 border-brand pl-5 sm:pl-6">
              <div className="relative aspect-[1650/650] overflow-hidden bg-muted">
                <Image
                  src={program.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 38rem, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <h3 className="font-heading text-xl leading-tight font-black text-brand-blue uppercase sm:text-2xl">
                {program.title}
              </h3>
              <p className="text-2xl leading-snug font-light text-foreground sm:text-[1.7rem]">{program.specialty}</p>
              <p className="leading-relaxed text-muted-foreground">{program.text}</p>
              <Link
                href="/admissions"
                className="mt-auto inline-flex items-center gap-1.5 self-start text-xs font-bold tracking-wider text-primary uppercase"
              >
                {t("learnMore")}
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export async function TeamSection() {
  const t = await getTranslations("Home.team");
  const locale = (await getLocale()) as Locale;

  return (
    <section id="team" aria-labelledby="team-title" className="overflow-hidden py-20 sm:py-24">
      <Container>
        <SectionHeading id="team-title" title={t("title")} description={t("description")} />
        <TeamCarousel label={t("title")} previousLabel={t("previous")} nextLabel={t("next")}>
          {staff.map((person) => (
            <CarouselItem key={person.photo} className="basis-[70%] pl-6 sm:basis-1/3 lg:basis-1/4 xl:basis-1/5">
              <figure className="flex h-full flex-col items-center text-center">
                <div className="relative aspect-[250/320] w-full overflow-hidden bg-muted">
                  <Image
                    src={person.photo}
                    alt={person.name[locale]}
                    fill
                    sizes="(min-width: 1280px) 15rem, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 70vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="flex flex-col items-center gap-1.5 pt-5">
                  <span className="font-heading text-sm leading-snug font-bold uppercase">{person.name[locale]}</span>
                  {person.degree ? <span className="text-sm text-primary">{person.degree[locale]}</span> : null}
                  <span className="text-sm text-muted-foreground">{person.role[locale]}</span>
                </figcaption>
              </figure>
            </CarouselItem>
          ))}
        </TeamCarousel>
      </Container>
    </section>
  );
}

export async function AboutSection() {
  const t = await getTranslations("Home.about");
  const locale = (await getLocale()) as Locale;

  const panels = [
    {
      value: "department",
      label: t("tabDepartment"),
      image: { src: "/images/home/about-1.png", alt: t("imageAlt1") },
      content: (
        <div className="prose-copy">
          <p>{t("p1")}</p>
          <p>{t.rich("p2", { noaa: external("https://www.noaa.gov/") })}</p>
          <p>
            {t.rich("p3", {
              arcgis: external("https://www.esri.com/en-us/arcgis/products/arcgis-pro/overview"),
              esri: external("https://www.esri.com/"),
            })}
          </p>
          <p>{t.rich("p4", { viu: external("https://www.viu.ca/") })}</p>
        </div>
      ),
    },
    {
      value: "history",
      label: t("tabHistory"),
      image: { src: "/images/home/about-3.png", alt: t("imageAlt2") },
      content: (
        <div className="prose-copy">
          {history.map((paragraph, index) => (
            <p key={index}>{paragraph[locale]}</p>
          ))}
        </div>
      ),
    },
    {
      value: "study",
      label: t("tabStudy"),
      image: { src: "/images/home/about-2.png", alt: t("imageAlt3") },
      content: (
        <ul className="grid gap-x-6 gap-y-2 text-muted-foreground sm:grid-cols-2">
          {studyTopics.map((topic) => (
            <li
              key={topic.uk}
              className="relative pl-4 text-sm leading-relaxed before:absolute before:top-[0.6em] before:left-0 before:size-1.5 before:bg-brand"
            >
              {topic[locale]}
            </li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <section id="about" aria-labelledby="about-title" className="py-20 sm:py-24">
      <Container>
        <SectionHeading id="about-title" title={t("title")} />
        <Tabs defaultValue="department" className="mt-10 gap-12">
          {/* The old site's "Dept 407 ▸ History ▸ What we study" strip. */}
          <div className="border-y bg-muted/70">
            <TabsList
              variant="line"
              className="mx-auto h-auto! w-full flex-wrap justify-center gap-x-1 gap-y-0 bg-transparent p-0"
            >
              {panels.map((panel, i) => (
                <Fragment key={panel.value}>
                  {i > 0 ? (
                    <span aria-hidden="true" className="text-xs text-brand">
                      ▸
                    </span>
                  ) : null}
                  <TabsTrigger
                    value={panel.value}
                    className="h-12 flex-none rounded-none px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase after:hidden hover:text-primary data-active:text-brand-blue data-active:shadow-none sm:text-sm"
                  >
                    {panel.label}
                  </TabsTrigger>
                </Fragment>
              ))}
            </TabsList>
          </div>
          {panels.map((panel) => (
            <TabsContent
              key={panel.value}
              value={panel.value}
              keepMounted
              className="grid items-center gap-10 text-base data-hidden:hidden lg:grid-cols-2 lg:gap-16"
            >
              <Image
                src={panel.image.src}
                alt={panel.image.alt}
                width={432}
                height={685}
                sizes="(min-width: 640px) 27rem, 85vw"
                className="mx-auto h-auto w-full max-w-[22rem] sm:max-w-[27rem]"
              />
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-heading text-xl font-black text-brand-blue uppercase">{panel.label}</h3>
                  <span aria-hidden="true" className="h-6 w-1 shrink-0 bg-brand" />
                </div>
                {panel.content}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </Container>
    </section>
  );
}

export async function PartnersSection() {
  const t = await getTranslations("Home.partners");
  const locale = (await getLocale()) as Locale;

  return (
    <section id="partners" aria-labelledby="partners-title" className="bg-muted/70 py-20 sm:py-24">
      <Container>
        <SectionHeading id="partners-title" title={t("title")} description={t("description")} />
        {/* A logo wall: hairline grid, logos in grey until hovered or focused. */}
        <ul className="mt-14 grid grid-cols-2 gap-px border bg-border md:grid-cols-5">
          {partners.map((partner) => (
            <li key={partner.name} className="bg-background">
              <a
                href={partner.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex h-full flex-col items-center gap-5 px-4 pt-8 pb-6 text-center outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ArrowUpRightIcon
                  aria-hidden="true"
                  className="absolute top-3 right-3 size-4 text-brand opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                />
                <span className="relative block h-20 w-full max-w-40">
                  <Image
                    src={partner.logo}
                    alt=""
                    fill
                    sizes="10rem"
                    className="object-contain opacity-70 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0 group-focus-visible:opacity-100 group-focus-visible:grayscale-0"
                  />
                </span>
                <span className="mt-auto flex flex-col gap-1">
                  <span className="font-heading text-xs leading-snug font-bold text-foreground uppercase">
                    {partner.name}
                  </span>
                  <span className="text-xs text-muted-foreground">{partner.field[locale]}</span>
                  <span className="sr-only">({t("newTab")})</span>
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-brand transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                />
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export async function EmploymentSection() {
  const t = await getTranslations("Home.employment");

  const items = [
    { title: t("geodeticTitle"), text: t("geodeticText") },
    { title: t("cadastreTitle"), text: t("cadastreText") },
    { title: t("itTitle"), text: t("itText") },
    { title: t("cartographyTitle"), text: t("cartographyText") },
    { title: t("governmentTitle"), text: t("governmentText") },
    { title: t("agroTitle"), text: t("agroText") },
  ];

  return (
    <section aria-labelledby="employment-title" className="py-20 sm:py-24">
      <Container>
        <SectionHeading id="employment-title" title={t("title")} />
        <ul className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ title, text }, i) => (
            <li key={title} className="flex gap-5">
              <Image
                src={`/images/home/employment/0${i + 1}.png`}
                alt=""
                width={80}
                height={80}
                className="size-16 shrink-0"
              />
              <div className="flex flex-col gap-2">
                <h3 className="font-heading text-sm leading-snug font-bold uppercase">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
