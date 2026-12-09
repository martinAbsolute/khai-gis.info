import { cacheLife } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { CallbackForm } from "@/components/site/callback-form";
import { primaryLinks, sectionLinks } from "@/components/site/navigation";
import { SocialLinks } from "@/components/site/social-links";
import { contact } from "@/lib/site";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/** Old-site footer: a dark call-back band, then centred links, socials and copyright. */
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
      <section aria-labelledby="footer-cta" className="border-b border-white/10">
        {/* The question and what happens next sit together, right beside the phone field they explain. */}
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 px-4 py-10 text-center sm:px-6 md:flex-row md:gap-8 md:text-left lg:px-8">
          <div className="flex flex-col gap-1.5 md:shrink-0">
            <h2 id="footer-cta" className="font-heading text-sm font-bold tracking-wide text-white uppercase">
              {t("ctaTitle")}
            </h2>
            <p className="max-w-xs text-sm text-white/60">{t("ctaNote")}</p>
          </div>
          <CallbackForm />
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-10 text-center sm:px-6 lg:px-8">
        <nav aria-label={t("navigate")}>
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-medium tracking-wider uppercase">
            {links.map((link) => (
              <li key={link.key}>
                <Link href={link.href} className="text-white transition-colors hover:text-brand">
                  {tn(link.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <SocialLinks itemClassName="text-brand hover:bg-white/10 hover:text-white" />

        <address className="flex flex-col items-center gap-1 text-sm text-white/60 not-italic sm:flex-row sm:gap-3">
          <span>
            {tc("departmentShort")} · {contact.street[locale]}, {contact.city[locale]}
          </span>
          <span aria-hidden="true" className="hidden sm:inline">
            ·
          </span>
          <span className="flex gap-4">
            {contact.phones.map((phone) => (
              <a key={phone.tel} href={`tel:${phone.tel}`} className="whitespace-nowrap tracking-normal transition-colors hover:text-brand">
                {phone.display}
              </a>
            ))}
          </span>
        </address>

        <p className="text-xs text-white/50">
          © 2016–{year} {tc("departmentShort")}. {t("rights")} #KHAIGIS
        </p>
      </div>
    </footer>
  );
}
