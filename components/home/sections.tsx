import Image from "next/image";
import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Container, SectionHeading } from "@/components/site/section";
import { CarouselItem } from "@/components/ui/carousel";
import { AboutCarousel } from "./about-carousel";
import { TeamCarousel } from "./team-carousel";
import { history, partners, studyTopics } from "@/lib/content/home";
import { getVisibleStaff } from "@/lib/content-source";
import { studentServicesFull } from "@/lib/site";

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
    <section id="programs" aria-labelledby="programs-title" className="bg-muted/70 py-16 sm:py-20">
      <Container>
        <SectionHeading id="programs-title" title={t("title")} description={t("description")} />
        <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-10">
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
                <ArrowRightIcon
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

/**
 * Quick links for current students: the KhAI timetable and learning platform, which live on
 * university sites. Each tile opens in a new tab and fills green on hover, like the header.
 */
export async function StudentServicesSection() {
  const t = await getTranslations("Home.services");
  const tc = await getTranslations("Common");
  const locale = (await getLocale()) as Locale;

  return (
    <section id="students" aria-labelledby="students-title" className="border-b py-12 sm:py-14">
      <Container className="grid gap-8 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:items-center lg:gap-12">
        <SectionHeading id="students-title" title={t("title")} description={t("description")} align="start" />
        <ul className="grid gap-px border bg-border sm:grid-cols-2 xl:grid-cols-4">
          {studentServicesFull.map((service) => (
            <li key={service.href} className="bg-background">
              <a
                href={service.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col gap-2 p-5 transition-colors outline-none hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground"
              >
                <span className="flex items-start justify-between gap-3 font-heading text-sm leading-snug font-bold uppercase">
                  {service.title[locale]}
                  <ArrowUpRightIcon
                    className="size-4 shrink-0 text-primary transition-[color,translate] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-current group-focus-visible:text-current"
                    aria-hidden="true"
                  />
                </span>
                <span className="text-sm leading-relaxed text-muted-foreground transition-colors group-hover:text-primary-foreground/85 group-focus-visible:text-primary-foreground/85">
                  {service.description[locale]}
                </span>
                <span className="sr-only">{tc("opensInNewTab")}</span>
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export async function TeamSection() {
  const t = await getTranslations("Home.team");
  const locale = (await getLocale()) as Locale;
  const staff = await getVisibleStaff(locale);
  if (staff.length === 0) return null;

  return (
    <section id="team" aria-labelledby="team-title" className="overflow-hidden py-16 sm:py-20">
      <Container>
        {/* The description runs on one line from tablet width up. */}
        <SectionHeading
          id="team-title"
          title={t("title")}
          description={t("description")}
          className="max-w-none"
          descriptionClassName="max-w-none md:text-[clamp(0.8rem,1.55vw,1rem)] md:whitespace-nowrap"
        />
      </Container>
      {/* Full-bleed row (capped on very wide screens) so cards peek in at both faded edges. */}
      <div className="mx-auto max-w-[100rem]">
        <TeamCarousel label={t("title")} previousLabel={t("previous")} nextLabel={t("next")}>
          {staff.map((person) => (
            <CarouselItem
              key={person.id}
              className="basis-[66.666%] px-4 sm:basis-[28.57%] sm:px-5 lg:basis-[22.22%] lg:px-6 xl:basis-[18.18%] xl:px-7"
            >
              <figure className="flex h-full flex-col items-center text-center">
                <div className="relative aspect-[250/320] w-full overflow-hidden bg-muted">
                  {person.photo ? (
                    <Image
                      src={person.photo.url}
                      alt={person.name}
                      fill
                      sizes="(min-width: 1600px) 18rem, (min-width: 1280px) 18vw, (min-width: 1024px) 22vw, (min-width: 640px) 28vw, 66vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <figcaption className="flex flex-col items-center gap-1.5 pt-5">
                  <span className="font-heading text-sm leading-snug font-bold uppercase">{person.name}</span>
                  {person.degree ? <span className="text-sm text-primary">{person.degree}</span> : null}
                  <span className="text-sm text-muted-foreground">{person.role}</span>
                </figcaption>
              </figure>
            </CarouselItem>
          ))}
        </TeamCarousel>
      </div>
    </section>
  );
}

export async function AboutSection() {
  const t = await getTranslations("Home.about");
  const locale = (await getLocale()) as Locale;

  const panels = [
    {
      value: "history",
      label: t("tabHistory"),
      image: { src: "/images/home/about-history.png", height: 556, alt: t("imageAlt2") },
      content: (
        <div className="prose-copy">
          {/* The founder's portrait, next to the paragraph about him. */}
          <Image
            src="/images/staff/krasovski.jpg"
            alt={t("founderAlt")}
            width={250}
            height={320}
            sizes="10rem"
            className="float-left mr-5 mb-2 h-auto w-28 border sm:w-40"
          />
          {history.map((paragraph, index) => (
            <p key={index}>{paragraph[locale]}</p>
          ))}
        </div>
      ),
    },
    {
      value: "study",
      label: t("tabStudy"),
      image: { src: "/images/home/about-2.png", height: 685, alt: t("imageAlt3") },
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
    {
      value: "department",
      label: t("tabDepartment"),
      image: { src: "/images/home/about-1.png", height: 685, alt: t("imageAlt1") },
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
  ];

  return (
    <section id="about" aria-labelledby="about-title" className="pt-4 pb-16 sm:pt-6 sm:pb-20">
      <Container>
        <SectionHeading id="about-title" title={t("title")} />
        <AboutCarousel
          label={t("title")}
          slideTitles={panels.map((panel) => panel.label)}
          previousLabel={t("previous")}
          nextLabel={t("next")}
        >
          {panels.map((panel) => (
            <CarouselItem
              key={panel.value}
              className="grid basis-full items-start gap-10 pl-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16"
            >
              <div className="relative mx-auto w-full max-w-[22rem] sm:max-w-[26rem]">
                <span
                  aria-hidden="true"
                  className="absolute -top-3 -left-3 h-24 w-24 border-t-4 border-l-4 border-brand"
                />
                <Image
                  src={panel.image.src}
                  alt={panel.image.alt}
                  width={432}
                  height={panel.image.height}
                  sizes="(min-width: 640px) 26rem, 85vw"
                  className="relative h-auto w-full"
                />
              </div>
              <div className="flex flex-col gap-6 lg:pt-6">
                <h3 className="font-heading text-2xl font-black text-brand-blue uppercase sm:text-3xl">
                  {panel.label}
                </h3>
                {panel.content}
              </div>
            </CarouselItem>
          ))}
        </AboutCarousel>
      </Container>
    </section>
  );
}

export async function PartnersSection() {
  const t = await getTranslations("Home.partners");
  const locale = (await getLocale()) as Locale;

  return (
    <section id="partners" aria-labelledby="partners-title" className="bg-muted/70 py-16 sm:py-20">
      <Container>
        <SectionHeading id="partners-title" title={t("title")} description={t("description")} />
        {/* A logo wall: hairline grid, logos in grey until hovered or focused. */}
        <ul className="mt-10 grid grid-cols-2 gap-px border bg-border md:grid-cols-5">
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
    <section aria-labelledby="employment-title" className="py-16 sm:py-20">
      <Container>
        <SectionHeading id="employment-title" title={t("title")} />
        <ul className="mt-10 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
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
