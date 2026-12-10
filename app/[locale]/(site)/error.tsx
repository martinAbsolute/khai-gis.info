"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/site/section";

/**
 * A public page failed to render, usually because Convex couldn't be reached for content
 * that isn't cached yet. The header and footer stay; the visitor can try again or go home.
 */
export default function SiteError({ retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("Error");

  return (
    <div className="pb-20">
      <PageHeader title={t("title")} description={t("text")}>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => retry()} className="h-11 px-6 text-sm font-bold tracking-wider uppercase">
            {t("retry")}
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/" />}
            className="h-11 px-6 text-sm font-bold tracking-wider uppercase"
          >
            {t("home")}
          </Button>
        </div>
      </PageHeader>
    </div>
  );
}
