"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * A single toggle to the other language: its flag and code. Clicking it opens the same page in
 * that language.
 */
const target = {
  uk: { locale: "en", code: "EN", flag: "/images/flags/gb.svg" },
  en: { locale: "uk", code: "UA", flag: "/images/flags/ua.svg" },
} as const;

export function LanguageSwitch({ className }: { className?: string }) {
  const t = useTranslations("Nav");
  const locale = useLocale() as keyof typeof target;
  const pathname = usePathname();
  const { locale: other, code, flag } = target[locale];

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
        "inline-flex h-9 shrink-0 items-center gap-1.5 px-1.5 text-[0.8125rem] leading-none font-bold tracking-wider whitespace-nowrap transition-colors",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVG flag */}
      <img
        src={flag}
        alt=""
        width={21}
        height={14}
        className="h-3.5 w-[21px] shrink-0 object-cover shadow-[0_0_0_1px_rgb(0_0_0/0.12)]"
      />
      <span aria-hidden="true">{code}</span>
    </Link>
  );
}
