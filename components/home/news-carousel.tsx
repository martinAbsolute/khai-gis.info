"use client";

import { Children, useEffect, useState, type ReactNode } from "react";
import Autoplay from "embla-carousel-autoplay";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

/**
 * The hero's latest news: three tiles on wide screens, two on
 * tablets, one on phones, sliding on by itself every few seconds and draggable with the mouse
 * or a finger. It pauses while hovered or focused, so a link can be read and clicked.
 */
export function NewsCarousel({ children, label }: { children: ReactNode; label: string }) {
  const slides = Children.toArray(children);
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [snapCount, setSnapCount] = useState(0);

  useEffect(() => {
    if (!api) return;
    const update = () => {
      setCurrent(api.selectedScrollSnap());
      setSnapCount(api.scrollSnapList().length);
    };
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);

  return (
    <Carousel
      setApi={setApi}
      aria-label={label}
      opts={{ loop: true, align: "start", skipSnaps: true, duration: 30 }}
      plugins={[Autoplay({ delay: 3500, stopOnInteraction: false, stopOnMouseEnter: true, stopOnFocusIn: true })]}
      className="w-full"
    >
      {/* Links and images inside a slide must not start the browser's own drag-and-drop. */}
      <CarouselContent className="-ml-5 cursor-grab select-none active:cursor-grabbing [&_a]:[-webkit-user-drag:none] [&_img]:[-webkit-user-drag:none]">
        {slides.map((slide, i) => (
          <CarouselItem key={i} className="basis-full pl-5 sm:basis-1/2 lg:basis-1/3">
            {slide}
          </CarouselItem>
        ))}
      </CarouselContent>

      {/*
        The dots are only known once Embla has measured the slides, after hydration. Their row
        is always there, so it doesn't push the centred hero content (the title above all) up on load.
      */}
      <div className="mt-4 flex h-5 justify-center gap-2">
        {snapCount > 1
          ? Array.from({ length: snapCount }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => api?.scrollTo(i)}
                aria-label={`${i + 1} / ${snapCount}`}
                aria-current={i === current ? "true" : undefined}
                className="group flex h-5 items-center outline-none"
              >
                <span
                  className={cn(
                    "block h-1 w-6 transition-colors duration-300 group-focus-visible:ring-2 group-focus-visible:ring-white",
                    i === current ? "bg-brand" : "bg-white/35 group-hover:bg-white/60",
                  )}
                />
              </button>
            ))
          : null}
      </div>
    </Carousel>
  );
}
