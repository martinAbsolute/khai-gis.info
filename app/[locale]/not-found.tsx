import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export default async function NotFound() {
  const t = await getTranslations("NotFound");

  return (
    <main className="grid min-h-dvh place-items-center bg-ink px-6 text-center text-ink-foreground">
      <div className="flex max-w-lg flex-col items-center gap-6">
        <p className="font-heading text-7xl font-black text-brand">404</p>
        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-black uppercase">{t("title")}</h1>
          <p className="text-white/60">{t("text")}</p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/" />}
          className="h-11 px-6 text-sm font-bold tracking-wider uppercase"
        >
          {t("home")}
        </Button>
      </div>
    </main>
  );
}
