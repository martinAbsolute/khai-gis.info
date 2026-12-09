import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { fontVariables } from "@/lib/fonts";
import { ConvexAuthNextjsServerProvider } from "@/lib/auth/nextjs";
import { Toaster } from "@/components/ui/toast";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Редакторам | ХАІ ГІС", template: "%s | Редакторам | ХАІ ГІС" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

/**
 * Behind sign-in and never prefetched from the public site, so navigations into
 * the editors' area may wait on the session read.
 */
export const instant = false;

export const viewport: Viewport = { themeColor: "#fafafa" };

/**
 * Editors' area. Its own root layout: not localized, never indexed (see also
 * the X-Robots-Tag header in next.config.ts), left out of the sitemap.
 * The auth provider reads the session cookie, so it renders at request time.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="uk" className={fontVariables} data-scroll-behavior="smooth">
      <body className="min-h-dvh bg-muted">
        <Suspense>
          <ConvexAuthNextjsServerProvider>
            <Toaster>{children}</Toaster>
          </ConvexAuthNextjsServerProvider>
        </Suspense>
      </body>
    </html>
  );
}
