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
    <Carousel opts={{ align: "center", loop: true }} plugins={plugins} aria-label={label} className="mt-10">
      {/*
        Scroll shadows: the row is centred with part of a card showing at each edge, and the
        edges fade out, so cards slide in and out of view rather than being cut off.
      */}
      <div className="[--fade:14%] [mask-image:linear-gradient(to_right,transparent,black_var(--fade),black_calc(100%-var(--fade)),transparent)] sm:[--fade:8%] lg:[--fade:10%] xl:[--fade:6%]">
        {/* Drag to scroll with the mouse too: the hand cursor says so. */}
        <CarouselContent className="ml-0 cursor-grab select-none active:cursor-grabbing">{children}</CarouselContent>
      </div>
      <div className="mt-10 flex justify-center gap-2">
        <CarouselPrevious aria-label={previousLabel} className={control} />
        <CarouselNext aria-label={nextLabel} className={control} />
      </div>
    </Carousel>
  );
}
