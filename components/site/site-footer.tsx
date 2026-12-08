import { cacheLife } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";
import { MapPinIcon, PhoneIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { CallbackForm } from "@/components/site/callback-form";
import { Logo } from "@/components/site/logo";
import { primaryLinks, sectionLinks } from "@/components/site/navigation";
import { SocialLinks } from "@/components/site/social-links";
import { contact } from "@/lib/site";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Footer");
  const tn = await getTranslations("Nav");
  const tc = await getTranslations("Common");
  const year = await currentYear();

  const links = [
    ...primaryLinks,
    ...sectionLinks.filter((l) => ["museum", "gisDay", "educationQuality", "international"].includes(l.key)),
    { key: "contacts" as const, href: "/contact" },
  ];

  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="max-w-xl">
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {t("ctaTitle")}
            </h2>
            <p className="mt-2 text-white/70">{t("ctaText")}</p>
          </div>
          <CallbackForm />
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div className="flex flex-col gap-4">
          <Logo inverted alt={tc("department")} className="h-12 self-start" />
          <p className="max-w-sm text-sm leading-relaxed text-white/65">
            {tc("department")}
            <br />
            {tc("university")}
          </p>
          <SocialLinks className="-ml-2 text-white/80" />
        </div>

        <nav aria-label={t("navigate")}>
          <h2 className="text-xs font-semibold tracking-wider text-white/50 uppercase">{t("navigate")}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm md:grid-cols-1">
            {links.map((link) => (
              <li key={link.key}>
                <Link href={link.href} className="text-white/80 transition-colors hover:text-brand">
                  {tn(link.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-xs font-semibold tracking-wider text-white/50 uppercase">{t("contacts")}</h2>
          <address className="mt-4 flex flex-col gap-3 text-sm text-white/80 not-italic">
            <p className="flex gap-2.5">
              <MapPinIcon className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
              <span>
                {contact.street[locale]}, {contact.city[locale]}
              </span>
            </p>
            {contact.phones.map((phone) => (
              <a
                key={phone.tel}
                href={`tel:${phone.tel}`}
                className="flex gap-2.5 transition-colors hover:text-brand"
              >
                <PhoneIcon className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                {phone.display}
              </a>
            ))}
          </address>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © 2016–{year} {tc("departmentShort")} · {t("rights")} #KHAIGIS
          </p>
          <Link href="/contact#developers" className="transition-colors hover:text-white">
            {t("developers")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
