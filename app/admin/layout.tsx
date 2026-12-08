import type { Metadata } from "next";
import { Onest, Unbounded } from "next/font/google";
import { cn } from "@/lib/utils";
import "../globals.css";

const onest = Onest({ subsets: ["latin", "cyrillic"], variable: "--font-onest", display: "swap" });
const unbounded = Unbounded({ subsets: ["latin", "cyrillic"], variable: "--font-unbounded", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Редакторам · ХАІ ГІС", template: "%s · Редакторам · ХАІ ГІС" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

/** Editors' area. Not localized, never indexed (see also the X-Robots-Tag header in next.config.ts). */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="uk" className={cn(onest.variable, unbounded.variable)}>
      <body className="min-h-dvh bg-muted">{children}</body>
    </html>
  );
}
