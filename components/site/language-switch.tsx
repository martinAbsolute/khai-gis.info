"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * The old site's language toggle: a single link showing both flags, the current
 * language in colour and underlined in green, with its code below. Clicking it
 * opens the same page in the other language.
 */
const languages = {
  uk: { label: "УКР", flag: "/images/flags/ukr.svg", other: "en" },
  en: { label: "EN", flag: "/images/flags/en.svg", other: "uk" },
} as const;

export function LanguageSwitch({ className }: { className?: string }) {
  const t = useTranslations("Nav");
  const locale = useLocale() as keyof typeof languages;
  const pathname = usePathname();
  const { label, flag, other } = languages[locale];

  return (
    <Link
      href={pathname}
      locale={other}
      hrefLang={other}
      title={t("switchTo")}
      aria-label={t("switchTo")}
      className={cn(
        "inline-flex w-14 shrink-0 flex-col items-center gap-1 rounded-sm py-1 text-[0.65rem] leading-none font-bold tracking-wider opacity-90 transition-opacity hover:opacity-100",
        className,
      )}
    >
      <Image src={flag} alt="" width={224} height={128} unoptimized className="h-auto w-full" />
      <span aria-hidden="true">{label}</span>
    </Link>
  );
}
