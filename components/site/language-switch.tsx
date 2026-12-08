"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Links to the same page in the other language. */
export function LanguageSwitch({ className }: { className?: string }) {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();
  const target = locale === "uk" ? "en" : "uk";

  return (
    <Link
      href={pathname}
      locale={target}
      hrefLang={target}
      aria-label={t("switchTo")}
      title={t("switchTo")}
      className={cn(
        "inline-flex h-9 min-w-11 items-center justify-center rounded-full border border-current/25 px-3 text-xs font-semibold tracking-wider uppercase transition-colors hover:border-current/60",
        className,
      )}
    >
      {target === "en" ? "EN" : "УКР"}
    </Link>
  );
}
