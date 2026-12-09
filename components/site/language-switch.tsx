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

export function LanguageSwitch({
  className,
  layout = "stacked",
}: {
  className?: string;
  /** "stacked": code under the flags, as in the old header. "inline": one line, for menus and footers. */
  layout?: "stacked" | "inline";
}) {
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
        "inline-flex shrink-0 items-center rounded-sm leading-none font-bold tracking-wider opacity-90 transition-opacity hover:opacity-100",
        layout === "stacked" ? "w-14 flex-col gap-1 py-1 text-[0.65rem]" : "h-9 gap-2 px-1 text-xs",
        className,
      )}
    >
      <Image
        src={flag}
        alt=""
        width={224}
        height={128}
        unoptimized
        className={layout === "stacked" ? "h-auto w-full" : "h-auto w-12"}
      />
      <span aria-hidden="true">{label}</span>
    </Link>
  );
}
