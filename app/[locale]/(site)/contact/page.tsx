import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { MapPinIcon, NavigationIcon, PhoneIcon } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { ContactForm } from "@/components/contact/contact-form";
import { LocationMap } from "@/components/contact/location-map";
import { BrandIcon } from "@/components/site/brand-icon";
import { Container, PageHeader, SectionHeading } from "@/components/site/section";
import { contact, messengerLinks, social } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { PageStructuredData } from "@/components/site/page-structured-data";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, page: "contact" });
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "Contact" });
  const tc = await getTranslations({ locale, namespace: "Common" });

  const { lat, lng } = contact.coordinates;
  const address = `${contact.street[locale]}, ${contact.city[locale]}, ${contact.postalCode}`;
  // Google Maps driving directions from the visitor's location to the building.
  const directionsHref = `https://www.google.com/maps/dir/?${new URLSearchParams({
    api: "1",
    destination: `${contact.street.uk}, ${contact.city.uk}, ${contact.postalCode}`,
    travelmode: "driving",
  })}`;

  const developers = [
    {
      name: locale === "uk" ? "Нечаусов Артем" : "Artem Nechausov",
      role: t("devNechausovRole"),
      photo: "/images/devs/nechausov.jpg",
    },
    {
      name: locale === "uk" ? "Багнюк Мартін" : "Martin Bahniuk",
      role: t("devBahniukRole"),
      photo: "/images/devs/bahniuk.jpg",
    },
  ];

  const iconBadge = "flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground";

  return (
    <>
      <PageStructuredData locale={locale} page="contact" />
      {/* Full-width map first, as on the old contact page. */}
      <div className="h-[22rem] border-b sm:h-[26rem]">
        <LocationMap
          lat={lat}
          lng={lng}
          label={t("mapLabel")}
          popup={`${tc("departmentShort")}, ${contact.street[locale]}`}
        />
      </div>

      <PageHeader title={t("title")} description={t("formDescription")} />

      <Container className="pt-10 pb-20">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
          <div className="flex flex-col gap-10">
            <section aria-labelledby="address-title" className="flex flex-col items-start gap-3">
              <span className={iconBadge}>
                <MapPinIcon className="size-6" aria-hidden="true" />
              </span>
              <h2 id="address-title" className="font-heading text-sm font-extrabold tracking-wide uppercase">
                {t("addressTitle")}
              </h2>
              <address className="flex flex-col gap-1 text-sm text-muted-foreground not-italic">
                <span className="font-medium text-foreground">{tc("departmentShort")}</span>
                <span>{t("building")}</span>
                <span>{address}</span>
              </address>
              {/* Rooms inside the building: the number in a green box, what is there beside it. */}
              <div className="mt-1 flex w-full max-w-xs flex-col gap-2">
                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  {t("roomsTitle")}
                </p>
                <ul className="flex flex-col divide-y border-y">
                  {contact.rooms.map((room) => (
                    <li key={room.number} className="flex items-center gap-3 py-2">
                      <span className="inline-flex h-7 min-w-11 items-center justify-center bg-primary/10 px-2 font-heading text-xs font-bold text-primary tabular-nums">
                        {room.number}
                      </span>
                      <span className="text-sm text-foreground">{room.label[locale]}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-brand-red hover:underline"
              >
                <NavigationIcon className="size-4" aria-hidden="true" />
                {t("directions")}
              </a>
            </section>

            <section aria-labelledby="phones-title" className="flex flex-col items-start gap-3">
              <span className={iconBadge}>
                <PhoneIcon className="size-6" aria-hidden="true" />
              </span>
              <h2 id="phones-title" className="font-heading text-sm font-extrabold tracking-wide uppercase">
                {t("phonesTitle")}
              </h2>
              <ul className="flex flex-col items-start gap-2">
                {contact.phones.map((phone) => (
                  <li key={phone.tel} className="flex flex-col items-start">
                    <a href={`tel:${phone.tel}`} className="font-semibold tabular-nums hover:text-primary">
                      {phone.display}
                    </a>
                    {phone.messengers ? (
                      <div className="mt-2 flex flex-col gap-2">
                        <span className="text-xs text-muted-foreground">{t("messengers")}</span>
                        <ul className="flex flex-wrap gap-2">
                          {messengerLinks(phone.tel).map((m) => (
                            <li key={m.name}>
                              <a
                                href={m.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 items-center gap-2 border px-3 text-xs font-semibold transition-colors hover:border-current"
                                style={{ color: m.color }}
                              >
                                <BrandIcon name={m.name} className="size-4" />
                                <span className="text-foreground">{m.label}</span>
                                <span className="sr-only">({tc("opensInNewTab")})</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="instagram-title" className="flex flex-col items-start gap-3">
              <span className="flex size-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#833AB4,#E1306C_55%,#F77737)] text-white">
                <BrandIcon name="instagram" className="size-6" />
              </span>
              <h2 id="instagram-title" className="font-heading text-sm font-extrabold tracking-wide uppercase">
                {t("instagramTitle")}
              </h2>
              <p className="max-w-xs text-sm text-muted-foreground">{t("instagramText")}</p>
              <a
                href={social.instagram.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-brand-red hover:underline"
              >
                {social.instagram.handle}
              </a>
            </section>
          </div>

          <section aria-labelledby="form-title" className="flex flex-col gap-6">
            <h2 id="form-title" className="font-heading text-lg font-extrabold tracking-wide uppercase">
              {t("formTitle")}
            </h2>
            <ContactForm />
          </section>
        </div>
      </Container>

      <section id="developers" aria-labelledby="developers-title" className="border-t bg-muted/70 py-16 sm:py-20">
        <Container>
          <SectionHeading id="developers-title" align="start" title={t("developersTitle")} />
          <ul className="mt-10 grid max-w-3xl gap-4 sm:grid-cols-2">
            {developers.map((dev) => (
              <li key={dev.photo} className="flex items-center gap-4 bg-background p-5">
                <Image src={dev.photo} alt="" width={64} height={64} className="size-16 rounded-full object-cover" />
                <div>
                  <p className="font-heading text-sm font-bold uppercase">{dev.name}</p>
                  <p className="text-sm text-muted-foreground">{dev.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
