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

/** Old-site footer: a dark call-back band, then centred links, socials and credits. */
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
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-4 py-10 text-center sm:px-6 lg:flex-row lg:justify-between lg:gap-10 lg:px-8 lg:text-left">
          <h2 id="footer-cta" className="font-heading text-sm font-bold tracking-wide text-white uppercase lg:shrink-0">
            {t("ctaTitle")}
          </h2>
          <CallbackForm />
          <p className="font-heading text-sm font-bold tracking-wide text-white uppercase lg:shrink-0">{t("ctaNote")}</p>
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
          <span className="flex gap-3">
            {contact.phones.map((phone) => (
              <a key={phone.tel} href={`tel:${phone.tel}`} className="tabular-nums transition-colors hover:text-brand">
                {phone.display}
              </a>
            ))}
          </span>
        </address>

        <div className="flex flex-col items-center gap-1.5 text-xs text-white/50">
          <p>
            © 2016–{year} {tc("departmentShort")}. {t("rights")} #KHAIGIS
          </p>
          <Link href="/contact#developers" className="text-[#ff4d74] transition-colors hover:text-white">
            {t("developers")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
