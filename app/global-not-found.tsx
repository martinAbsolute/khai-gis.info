import type { Metadata } from "next";
import Link from "next/link";
import { Onest, Unbounded } from "next/font/google";
import { cn } from "@/lib/utils";
import "./globals.css";

const onest = Onest({ subsets: ["latin", "cyrillic"], variable: "--font-onest" });
const unbounded = Unbounded({ subsets: ["latin", "cyrillic"], variable: "--font-unbounded" });

export const metadata: Metadata = {
  title: "404 · Сторінку не знайдено / Page not found | ХАІ ГІС",
  robots: { index: false },
};

/** Shown for URLs that match no route. Bilingual, since the locale is unknown here. */
export default function GlobalNotFound() {
  return (
    <html lang="uk" className={cn(onest.variable, unbounded.variable)}>
      <body className="grid min-h-dvh place-items-center bg-ink px-6 text-center text-ink-foreground">
        <main className="flex max-w-lg flex-col items-center gap-6">
          <p className="font-heading text-7xl font-bold text-brand">404</p>
          <div className="space-y-2">
            <h1 className="font-heading text-2xl font-semibold">Сторінку не знайдено</h1>
            <p className="text-white/60" lang="en">
              Page not found
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="inline-flex h-11 items-center rounded-xl bg-brand px-5 font-semibold text-ink transition-colors hover:bg-brand/90"
            >
              На головну
            </Link>
            <Link
              href="/en"
              lang="en"
              className="inline-flex h-11 items-center rounded-xl border border-white/20 px-5 font-semibold transition-colors hover:bg-white/10"
            >
              Home page
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
