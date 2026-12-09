"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Carousel, CarouselContent, type CarouselApi } from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

/**
 * "About the department" slides: one panel at a time, with a numbered counter,
 * a segmented progress bar that doubles as slide navigation, and arrows.
 */
export function AboutCarousel({
  children,
  label,
  slideTitles,
  previousLabel,
  nextLabel,
}: {
  children: ReactNode;
  label: string;
  slideTitles: string[];
  previousLabel: string;
  nextLabel: string;
}) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  const count = slideTitles.length;
  const pad = (n: number) => String(n).padStart(2, "0");
  const arrow =
    "inline-flex size-11 items-center justify-center bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none";

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true, duration: 28 }}
      aria-label={label}
      className="mt-10"
    >
      {/* Slides can be dragged with the mouse; the hand cursor shows it. Text stays selectable. */}
      <CarouselContent className="-ml-10 cursor-grab active:cursor-grabbing">{children}</CarouselContent>

      <div className="mt-12 flex flex-col items-center gap-6 border-t pt-8 sm:flex-row sm:justify-between">
        <p className="flex items-baseline gap-3 font-heading font-black text-brand-blue uppercase" aria-live="polite">
          <span className="text-3xl tabular-nums">{pad(current + 1)}</span>
          <span className="text-sm text-muted-foreground tabular-nums">/ {pad(count)}</span>
          <span className="ml-2 text-xs tracking-wider text-muted-foreground">{slideTitles[current]}</span>
        </p>

        <div className="flex items-center gap-6">
          <ol className="flex gap-2" aria-label={label}>
            {slideTitles.map((title, i) => (
              <li key={title}>
                <button
                  type="button"
                  onClick={() => api?.scrollTo(i)}
                  aria-label={title}
                  aria-current={i === current ? "true" : undefined}
                  className="group flex h-8 items-center outline-none"
                >
                  <span
                    className={cn(
                      "block h-1 w-10 transition-colors duration-300 group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 sm:w-14",
                      i === current ? "bg-brand" : "bg-border group-hover:bg-brand/50",
                    )}
                  />
                </button>
              </li>
            ))}
          </ol>
          <div className="flex gap-2">
            <button type="button" onClick={() => api?.scrollPrev()} aria-label={previousLabel} className={arrow}>
              <ChevronLeftIcon className="size-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => api?.scrollNext()} aria-label={nextLabel} className={arrow}>
              <ChevronRightIcon className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </Carousel>
  );
}
