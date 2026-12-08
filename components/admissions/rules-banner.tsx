import Image from "next/image";
import { ArrowUpRightIcon } from "lucide-react";
import { rulesHref } from "@/lib/content/admissions";

/**
 * "Dear applicants and parents, the admission rules are on khai.edu": the university's own
 * navy and logo, so it reads as a pointer to KhAI rather than as part of the department's page.
 */
export function RulesBanner({
  title,
  greeting,
  body,
  cta,
  newTab,
}: {
  title: string;
  greeting: string;
  body: string;
  cta: string;
  newTab: string;
}) {
  return (
    <aside
      aria-labelledby="rules-banner-title"
      className="relative isolate overflow-hidden border-l-4 border-brand bg-khai text-white"
    >
      {/* The logo's arrow, large and faint, in the right-hand corner. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 80 80"
        className="pointer-events-none absolute -right-6 -bottom-10 -z-10 size-56 text-white/[0.06] sm:size-64"
      >
        <path d="M0 14 80 0 0 80 31 32Z" fill="currentColor" />
      </svg>
      <div className="flex flex-col gap-5 px-6 py-6 sm:flex-row sm:items-center sm:gap-8 sm:px-8">
        <Image
          src="/images/brand/khai-logo-white.png"
          alt=""
          width={480}
          height={225}
          sizes="8rem"
          className="h-12 w-auto shrink-0 self-start sm:h-14 sm:self-center"
        />
        <span aria-hidden="true" className="hidden h-14 w-px shrink-0 bg-white/20 sm:block" />
        <div className="flex flex-1 flex-col gap-1">
          <h2 id="rules-banner-title" className="sr-only">
            {title}
          </h2>
          <p className="font-heading text-sm font-bold tracking-wide uppercase">{greeting}</p>
          <p className="text-sm leading-relaxed text-white/80">{body}</p>
        </div>
        <a
          href={rulesHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start bg-white px-5 text-xs font-bold tracking-wider text-khai uppercase transition-colors hover:bg-white/90 focus-visible:ring-3 focus-visible:ring-white/50 focus-visible:outline-none sm:self-center"
        >
          {cta}
          <ArrowUpRightIcon className="size-4" aria-hidden="true" />
          <span className="sr-only">({newTab})</span>
        </a>
      </div>
    </aside>
  );
}
