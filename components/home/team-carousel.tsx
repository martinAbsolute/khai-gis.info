"use client";

import { useMemo, type ReactNode } from "react";
import Autoplay from "embla-carousel-autoplay";
import { Carousel, CarouselContent, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

/**
 * Endless, self-advancing staff carousel. Pauses while hovered or focused and
 * stays still for people who prefer reduced motion.
 */
export function TeamCarousel({
  children,
  label,
  previousLabel,
  nextLabel,
}: {
  children: ReactNode;
  label: string;
  previousLabel: string;
  nextLabel: string;
}) {
  const plugins = useMemo(
    () => [
      Autoplay({
        delay: 3500,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
        stopOnFocusIn: true,
        active:
          typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      }),
    ],
    [],
  );

  const control =
    "static size-11 translate-none rounded-sm border-0 bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground";

  return (
    <Carousel opts={{ align: "start", loop: true }} plugins={plugins} aria-label={label} className="mt-14">
      <CarouselContent className="-ml-6">{children}</CarouselContent>
      <div className="mt-10 flex justify-center gap-2">
        <CarouselPrevious aria-label={previousLabel} className={control} />
        <CarouselNext aria-label={nextLabel} className={control} />
      </div>
    </Carousel>
  );
}
