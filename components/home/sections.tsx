import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import {
  ArrowRightIcon,
  BuildingIcon,
  CodeIcon,
  LandmarkIcon,
  MapIcon,
  RulerIcon,
  SproutIcon,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Container, SectionHeading } from "@/components/site/section";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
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
    <section id="programs" aria-labelledby="programs-title" className="py-20 sm:py-28">
      <Container>
        <SectionHeading
          id="programs-title"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
        />
        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          {programs.map((program) => (
            <article
              key={program.code}
              className="group flex flex-col overflow-hidden rounded-3xl bg-card ring-1 ring-border transition-shadow hover:shadow-xl hover:shadow-ink/5"
            >
              <div className="relative aspect-[1650/650] overflow-hidden">
                <Image
                  src={program.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 40rem, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <span className="absolute top-4 left-4 rounded-full bg-ink/80 px-3 py-1 font-heading text-sm font-semibold text-white backdrop-blur">
                  {program.code}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-6 sm:p-8">
                <h3 className="font-heading text-2xl font-semibold tracking-tight">{program.title}</h3>
                <p className="text-sm font-medium text-primary">{program.specialty}</p>
                <p className="leading-relaxed text-muted-foreground">{program.text}</p>
                <Link
                  href="/admissions"
                  className="mt-auto inline-flex items-center gap-1.5 self-start pt-3 font-semibold text-primary"
                >
                  {t("learnMore")}
                  <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </div>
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
    <section id="team" aria-labelledby="team-title" className="overflow-hidden bg-muted/60 py-20 sm:py-28">
      <Container>
        <SectionHeading id="team-title" eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
        <Carousel opts={{ align: "start", dragFree: true }} aria-label={t("title")} className="mt-14">
          <CarouselContent className="-ml-5">
            {staff.map((person) => (
              <CarouselItem key={person.photo} className="basis-[70%] pl-5 sm:basis-1/3 lg:basis-1/4">
                <figure className="flex h-full flex-col">
                  <div className="relative aspect-[250/320] overflow-hidden rounded-2xl bg-muted ring-1 ring-border">
                    <Image
                      src={person.photo}
                      alt={person.name[locale]}
                      fill
                      sizes="(min-width: 1024px) 18rem, (min-width: 640px) 33vw, 70vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="flex flex-col gap-1 pt-4">
                    <span className="font-semibold leading-snug">{person.name[locale]}</span>
                    {person.degree ? <span className="text-sm text-primary">{person.degree[locale]}</span> : null}
                    <span className="text-sm text-muted-foreground">{person.role[locale]}</span>
                  </figcaption>
                </figure>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="mt-8 flex justify-end gap-2">
            <CarouselPrevious
              aria-label={t("previous")}
              className="static size-11 translate-none bg-background"
            />
            <CarouselNext aria-label={t("next")} className="static size-11 translate-none bg-background" />
          </div>
        </Carousel>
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
        <ol className="relative flex flex-col gap-6 border-l-2 border-brand/30 pl-6">
          {history.map((paragraph, index) => (
            <li
              key={index}
              className="relative leading-relaxed text-muted-foreground before:absolute before:top-2 before:-left-[31px] before:size-3 before:rounded-full before:bg-brand before:ring-4 before:ring-background"
            >
              {paragraph[locale]}
            </li>
          ))}
        </ol>
      ),
    },
    {
      value: "study",
      label: t("tabStudy"),
      image: { src: "/images/home/about-2.png", alt: t("imageAlt3") },
      content: (
        <ul className="grid gap-x-6 gap-y-2.5 text-muted-foreground sm:grid-cols-2">
          {studyTopics.map((topic) => (
            <li key={topic.uk} className="relative pl-5 text-sm leading-relaxed before:absolute before:top-2 before:left-0 before:size-1.5 before:rounded-full before:bg-brand">
              {topic[locale]}
            </li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <section id="about" aria-labelledby="about-title" className="py-20 sm:py-28">
      <Container>
        <SectionHeading id="about-title" eyebrow={t("eyebrow")} title={t("title")} />
        <Tabs defaultValue="department" className="mt-12 gap-10">
          <TabsList className="mx-auto h-auto! flex-wrap rounded-full p-1">
            {panels.map((panel) => (
              <TabsTrigger
                key={panel.value}
                value={panel.value}
                className="h-10 rounded-full px-5 text-sm data-active:bg-primary data-active:text-primary-foreground"
              >
                {panel.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {panels.map((panel) => (
            <TabsContent
              key={panel.value}
              value={panel.value}
              keepMounted
              className="grid items-center gap-10 text-base data-hidden:hidden lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16"
            >
              <div className="relative mx-auto w-full max-w-sm">
                <div aria-hidden="true" className="absolute inset-8 -z-10 rounded-full bg-brand/15 blur-3xl" />
                <Image
                  src={panel.image.src}
                  alt={panel.image.alt}
                  width={432}
                  height={685}
                  sizes="(min-width: 1024px) 24rem, 80vw"
                  className="mx-auto h-auto max-h-[32rem] w-auto"
                />
              </div>
              <div>{panel.content}</div>
            </TabsContent>
          ))}
        </Tabs>
      </Container>
    </section>
  );
}

export async function PartnersSection() {
  const t = await getTranslations("Home.partners");

  return (
    <section id="partners" aria-labelledby="partners-title" className="border-y bg-muted/40 py-20 sm:py-24">
      <Container>
        <SectionHeading id="partners-title" eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
        <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {partners.map((partner) => (
            <li key={partner.name}>
              <a
                href={partner.href}
                target="_blank"
                rel="noopener noreferrer"
                title={partner.name}
                className="group flex aspect-[3/2] items-center justify-center rounded-2xl bg-background p-6 ring-1 ring-border transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-brand/40"
              >
                <Image
                  src={partner.logo}
                  alt={partner.name}
                  width={250}
                  height={250}
                  sizes="10rem"
                  className="max-h-20 w-auto object-contain opacity-70 grayscale transition-all group-hover:opacity-100 group-hover:grayscale-0"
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
    { icon: RulerIcon, title: t("geodeticTitle"), text: t("geodeticText") },
    { icon: LandmarkIcon, title: t("cadastreTitle"), text: t("cadastreText") },
    { icon: CodeIcon, title: t("itTitle"), text: t("itText") },
    { icon: MapIcon, title: t("cartographyTitle"), text: t("cartographyText") },
    { icon: BuildingIcon, title: t("governmentTitle"), text: t("governmentText") },
    { icon: SproutIcon, title: t("agroTitle"), text: t("agroText") },
  ];

  return (
    <section aria-labelledby="employment-title" className="py-20 sm:py-28">
      <Container>
        <SectionHeading id="employment-title" eyebrow={t("eyebrow")} title={t("title")} />
        <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4 rounded-2xl p-6 ring-1 ring-border transition-colors hover:bg-muted/50">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold leading-snug">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
