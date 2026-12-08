"use client";

import { useId } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

function FlagUA({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 3 2" aria-hidden="true" className={className}>
      <rect width="3" height="1" fill="#0057B7" />
      <rect y="1" width="3" height="1" fill="#FFD700" />
    </svg>
  );
}

function FlagGB({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      <clipPath id={`${id}s`}>
        <path d="M0,0 v30 h60 v-30 z" />
      </clipPath>
      <clipPath id={`${id}t`}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <g clipPath={`url(#${id}s)`}>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${id}t)`} stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
}

const languages = [
  { code: "uk", label: "УКР", Flag: FlagUA },
  { code: "en", label: "EN", Flag: FlagGB },
] as const;

/** Both flags, as on the old site: the current language is marked, the other links to the same page. */
export function LanguageSwitch({ className }: { className?: string }) {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();

  const item = "inline-flex h-8 items-center gap-1.5 rounded-sm px-1.5 text-[0.7rem] font-bold tracking-wider";
  const flag = "h-3.5 w-[21px] shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgb(0_0_0/0.15)]";

  return (
    <nav aria-label={t("language")} className={cn("flex items-center gap-0.5", className)}>
      {languages.map(({ code, label, Flag }) =>
        code === locale ? (
          <span key={code} aria-current="true" className={cn(item, "ring-1 ring-current/30")}>
            <Flag className={flag} />
            {label}
          </span>
        ) : (
          <Link
            key={code}
            href={pathname}
            locale={code}
            hrefLang={code}
            lang={code}
            title={t("switchTo")}
            className={cn(item, "opacity-75 transition-opacity hover:opacity-100 [&_svg]:grayscale-[0.4] hover:[&_svg]:grayscale-0")}
          >
            <Flag className={flag} />
            {label}
          </Link>
        ),
      )}
    </nav>
  );
}
