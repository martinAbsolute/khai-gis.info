"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * The old site's language toggle: a single link showing both flags, the current
 * language in colour and underlined in green, with its code beside them on the
 * same line. Clicking it opens the same page in the other language.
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
      // Same page, other language: stay where the reader is instead of jumping to the top.
      scroll={false}
      hrefLang={other}
      title={t("switchTo")}
      aria-label={t("switchTo")}
      className={cn(
        "inline-flex h-11 min-w-11 shrink-0 items-center gap-2 rounded-sm px-2 text-xs leading-none font-bold tracking-wider whitespace-nowrap opacity-90 transition-opacity hover:opacity-100",
        className,
      )}
    >
      <Image
        src={flag}
        alt=""
        width={224}
        height={128}
        unoptimized
        className="h-auto w-12 shrink-0"
      />
      <span aria-hidden="true">{label}</span>
    </Link>
  );
}
