"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type Photo = {
  src: string;
  alt: string;
  /** Shown under the thumbnail (with `captions`) and in the lightbox. */
  title?: string;
  description?: string;
};

/** Thumbnail grid that opens a keyboard-navigable lightbox. */
export function PhotoGallery({
  photos,
  className,
  captions = false,
}: {
  photos: Photo[];
  className?: string;
  /** Show each photo's title under its thumbnail (museum exhibits). */
  captions?: boolean;
}) {
  const t = useTranslations("Common");
  const [index, setIndex] = useState<number | null>(null);
  const open = index !== null;

  const step = useCallback(
    (delta: number) => setIndex((i) => (i === null ? i : (i + delta + photos.length) % photos.length)),
    [photos.length],
  );

  const current = index === null ? null : photos[index];

  return (
    <>
      <ul className={cn("grid grid-cols-3 gap-2", className)}>
        {photos.map((photo, i) => (
          <li key={photo.src}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block aspect-[4/3] w-full overflow-hidden bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              aria-label={`${t("openPhoto")}: ${photo.alt}`}
            >
              <Image
                src={photo.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 18rem, (min-width: 640px) 25vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </button>
            {captions && photo.title ? (
              <p className="mt-2 text-sm leading-snug font-semibold text-foreground">{photo.title}</p>
            ) : null}
          </li>
        ))}
      </ul>

      <Dialog open={open} onOpenChange={(next) => !next && setIndex(null)}>
        <DialogContent
          showCloseButton={false}
          className="max-w-[min(64rem,calc(100%-2rem))] gap-3 border-0 bg-ink p-2 text-white ring-white/10 sm:max-w-[min(64rem,calc(100%-2rem))]"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") step(1);
            if (event.key === "ArrowLeft") step(-1);
          }}
        >
          <DialogTitle className="sr-only">{current?.alt}</DialogTitle>
          {current ? (
            <div className="relative aspect-[3/2] w-full overflow-hidden">
              <Image src={current.src} alt={current.alt} fill sizes="64rem" className="object-contain" />
            </div>
          ) : null}
          {current?.title || current?.description ? (
            <div className="flex max-h-40 flex-col gap-1 overflow-y-auto px-1">
              {current.title ? <p className="font-semibold">{current.title}</p> : null}
              {current.description ? (
                <p className="text-sm leading-relaxed whitespace-pre-line text-white/75">{current.description}</p>
              ) : null}
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-2 px-1 pb-1">
            <p className="text-sm text-white/70" aria-live="polite">
              {index !== null ? `${index + 1} / ${photos.length}` : null}
            </p>
            <div className="flex gap-1">
              {photos.length > 1 ? (
                <>
                  <Button variant="ghost" size="icon-lg" className="text-white hover:bg-white/10 hover:text-white" onClick={() => step(-1)} aria-label={t("previous")}>
                    <ChevronLeftIcon />
                  </Button>
                  <Button variant="ghost" size="icon-lg" className="text-white hover:bg-white/10 hover:text-white" onClick={() => step(1)} aria-label={t("next")}>
                    <ChevronRightIcon />
                  </Button>
                </>
              ) : null}
              <DialogClose
                render={<Button variant="ghost" size="icon-lg" className="text-white hover:bg-white/10 hover:text-white" />}
                aria-label={t("close")}
              >
                <XIcon />
              </DialogClose>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
