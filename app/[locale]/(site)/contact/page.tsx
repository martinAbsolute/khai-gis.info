import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { MapPinIcon, NavigationIcon, PhoneIcon } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { ContactForm } from "@/components/contact/contact-form";
import { LocationMap } from "@/components/contact/location-map";
import { BrandIcon } from "@/components/site/brand-icon";
import { Container, PageHeader, SectionHeading } from "@/components/site/section";
import { contact, social } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "Contact" });
  return pageMetadata({ locale, href: "/contact", title: t("title"), description: t("description") });
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "Contact" });
  const tc = await getTranslations({ locale, namespace: "Common" });

  const { lat, lng } = contact.coordinates;
  const address = `${contact.street[locale]}, ${contact.city[locale]}, ${contact.postalCode}`;
  const directionsHref = `https://www.openstreetmap.org/directions?to=${lat}%2C${lng}#map=17/${lat}/${lng}`;

  const developers = [
    { name: locale === "uk" ? "Нечаусов Артем" : "Artem Nechausov", role: t("devNechausovRole"), photo: "/images/devs/nechausov.jpg" },
    { name: locale === "uk" ? "Багнюк Мартін" : "Martin Bahniuk", role: t("devBahniukRole"), photo: "/images/devs/bahniuk.jpg" },
  ];

  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />

      <Container className="py-12 sm:py-16">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="flex flex-col gap-4">
            <section aria-labelledby="address-title" className="rounded-3xl bg-card p-6 ring-1 ring-border">
              <h2 id="address-title" className="flex items-center gap-2 font-heading text-lg font-semibold">
                <MapPinIcon className="size-5 text-primary" aria-hidden="true" />
                {t("addressTitle")}
              </h2>
              <address className="mt-3 flex flex-col gap-1 not-italic">
                <span className="font-medium">{tc("departmentShort")} · {t("building")}</span>
                <span className="text-muted-foreground">{address}</span>
              </address>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t("rooms")}</p>
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="link mt-4 inline-flex items-center gap-1.5 text-sm"
              >
                <NavigationIcon className="size-4" aria-hidden="true" />
                {t("directions")}
              </a>
            </section>

            <section aria-labelledby="phones-title" className="rounded-3xl bg-card p-6 ring-1 ring-border">
              <h2 id="phones-title" className="flex items-center gap-2 font-heading text-lg font-semibold">
                <PhoneIcon className="size-5 text-primary" aria-hidden="true" />
                {t("phonesTitle")}
              </h2>
              <ul className="mt-3 flex flex-col gap-3">
                {contact.phones.map((phone) => (
                  <li key={phone.tel}>
                    <a href={`tel:${phone.tel}`} className="text-lg font-semibold tabular-nums hover:text-primary">
                      {phone.display}
                    </a>
                    {phone.messengers ? (
                      <span className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                        <BrandIcon name="telegram" className="size-4 text-[#26A5E4]" />
                        <BrandIcon name="viber" className="size-4 text-[#7360F2]" />
                        <BrandIcon name="whatsapp" className="size-4 text-[#25D366]" />
                        {t("messengers")}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>

            <a
              href={social.instagram.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-3xl bg-[linear-gradient(135deg,#833AB4,#E1306C_55%,#F77737)] p-6 text-white transition-transform hover:-translate-y-0.5"
            >
              <span className="flex items-center gap-2 font-heading text-lg font-semibold">
                <BrandIcon name="instagram" className="size-5" />
                {t("instagramTitle")} {social.instagram.handle}
              </span>
              <span className="mt-2 block text-sm leading-relaxed text-white/90">{t("instagramText")}</span>
            </a>
          </div>

          <div className="overflow-hidden rounded-3xl ring-1 ring-border">
            <LocationMap
              lat={lat}
              lng={lng}
              label={t("mapLabel")}
              popup={`${tc("departmentShort")} · ${contact.street[locale]}`}
            />
          </div>
        </div>
      </Container>

      <section aria-labelledby="form-title" className="bg-muted/60 py-16 sm:py-20">
        <Container className="max-w-3xl">
          <SectionHeading id="form-title" title={t("formTitle")} description={t("formDescription")} />
          <div className="mt-10 rounded-3xl bg-background p-6 ring-1 ring-border sm:p-10">
            <ContactForm />
          </div>
        </Container>
      </section>

      <section id="developers" aria-labelledby="developers-title" className="py-16 sm:py-20">
        <Container>
          <SectionHeading id="developers-title" title={t("developersTitle")} />
          <ul className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-2">
            {developers.map((dev) => (
              <li key={dev.photo} className="flex items-center gap-4 rounded-2xl p-5 ring-1 ring-border">
                <Image src={dev.photo} alt="" width={64} height={64} className="size-16 rounded-full object-cover" />
                <div>
                  <p className="font-semibold">{dev.name}</p>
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
