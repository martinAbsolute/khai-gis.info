import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Редакторам | ХАІ ГІС", template: "%s | Редакторам | ХАІ ГІС" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

/** Editors' area. Not localized, never indexed (see also the X-Robots-Tag header in next.config.ts). */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="uk" className={fontVariables}>
      <body className="min-h-dvh bg-muted">{children}</body>
    </html>
  );
}
