import type { Metadata } from "next";
import Link from "next/link";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "404: Сторінку не знайдено / Page not found | ХАІ ГІС",
  robots: { index: false },
};

/** Shown for URLs that match no route. Bilingual, since the locale is unknown here. */
export default function GlobalNotFound() {
  return (
    <html lang="uk" className={fontVariables} data-scroll-behavior="smooth">
      <body className="grid min-h-dvh place-items-center bg-ink px-6 text-center text-ink-foreground">
        <main className="flex max-w-lg flex-col items-center gap-6">
          <p className="font-heading text-7xl font-black text-brand">404</p>
          <div className="space-y-2">
            <h1 className="font-heading text-2xl font-black uppercase">Сторінку не знайдено</h1>
            <p className="text-white/60" lang="en">
              Page not found
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="inline-flex h-11 items-center rounded-sm bg-primary px-5 text-sm font-bold tracking-wider text-white uppercase transition-colors hover:bg-primary/90"
            >
              На головну
            </Link>
            <Link
              href="/en"
              lang="en"
              className="inline-flex h-11 items-center rounded-sm border border-white/20 px-5 text-sm font-bold tracking-wider uppercase transition-colors hover:bg-white/10"
            >
              Home page
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
