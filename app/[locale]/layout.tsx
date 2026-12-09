import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { routing } from "@/i18n/routing";
import { ConvexClientProvider } from "@/components/convex-client-provider";
import { Toaster } from "@/components/ui/toast";
import { siteUrl } from "@/lib/site";
import { ogImageUrl } from "@/lib/seo";
import { fontVariables } from "@/lib/fonts";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#222222",
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const ts = await getTranslations({ locale, namespace: "Seo" });

  return {
    metadataBase: new URL(siteUrl),
    // Pages set their own title, description, canonical and Open Graph (lib/seo.ts);
    // these are the defaults for anything that doesn't, such as the 404 page.
    title: { default: ts("home.title"), template: t("titleTemplate") },
    description: t("description"),
    applicationName: t("siteName"),
    authors: [{ name: t("siteName"), url: siteUrl }],
    publisher: t("siteName"),
    category: "education",
    appleWebApp: { title: "ХАІ ГІС" },
    formatDetection: { telephone: false },
    openGraph: {
      type: "website",
      siteName: t("siteName"),
      locale: locale === "uk" ? "uk_UA" : "en_US",
      alternateLocale: locale === "uk" ? ["en_US"] : ["uk_UA"],
      images: [{ url: ogImageUrl(locale, "home"), width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", images: [ogImageUrl(locale, "home")] },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  return (
    <html lang={locale} className={fontVariables} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider>
          <ConvexClientProvider>
            <Toaster>{children}</Toaster>
          </ConvexClientProvider>
        </NextIntlClientProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
