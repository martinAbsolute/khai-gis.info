"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type Photo = {
  src: string;
  alt: string;
  /** Pixel size, when known: lets the justified layout and the lightbox keep the photo's shape. */
  width?: number;
  height?: number;
  /** Shown under the thumbnail (with `captions`) and in the lightbox. */
  title?: string;
  description?: string;
};

/** Width over height, kept within sane bounds so a panorama or a sliver doesn't break a row. */
function ratioOf(photo: Photo) {
  if (!photo.width || !photo.height) return 4 / 3;
  return Math.min(Math.max(photo.width / photo.height, 0.6), 2.4);
}

/**
 * Photos that open a full-screen, keyboard- and swipe-navigable lightbox.
 *
 * `layout="justified"` lays photos out in rows of equal height at their own
 * shape (nothing cropped beyond the clamp in `ratioOf`); `"grid"` is a plain
 * grid of 4:3 thumbnails sized by `className`.
 */
export function PhotoGallery({
  photos,
  className,
  captions = false,
  layout = "grid",
  title,
}: {
  photos: Photo[];
  className?: string;
  /** Show each photo's title under its thumbnail (museum exhibits). */
  captions?: boolean;
  layout?: "grid" | "justified";
  /** Shown at the top of the lightbox, e.g. the album's name. */
  title?: string;
}) {
  const t = useTranslations("Common");
  const [index, setIndex] = useState<number | null>(null);

  const thumbnail = (photo: Photo, i: number, style?: CSSProperties) => (
    <button
      type="button"
      onClick={() => setIndex(i)}
      style={style}
      className="group relative block w-full overflow-hidden bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      aria-label={`${t("openPhoto")}: ${photo.alt}`}
    >
      <Image
        src={photo.src}
        alt=""
        fill
        sizes={
          layout === "justified"
            ? "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 70vw"
            : "(min-width: 1024px) 18rem, (min-width: 640px) 25vw, 33vw"
        }
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-ink/0 transition-colors duration-300 group-hover:bg-ink/15"
      />
    </button>
  );

  const caption = (photo: Photo) =>
    captions && photo.title ? (
      <p className="mt-2 text-sm leading-snug font-semibold text-foreground">{photo.title}</p>
    ) : null;

  return (
    <>
      {layout === "justified" ? (
        <ul
          className={cn(
            // Each item grows in proportion to its shape, so a row ends up one height;
            // the trailing spacer soaks up the last row instead of blowing it up.
            "flex flex-wrap gap-1.5 [--row:6rem] after:grow-[999] after:content-[''] sm:gap-2 sm:[--row:11rem] lg:[--row:15rem]",
            className,
          )}
        >
          {photos.map((photo, i) => {
            const ratio = ratioOf(photo);
            return (
              <li
                key={`${photo.src}-${i}`}
                className="min-w-0"
                style={{ flexGrow: ratio, flexBasis: `calc(var(--row) * ${ratio})` }}
              >
                {thumbnail(photo, i, { aspectRatio: ratio })}
                {caption(photo)}
              </li>
            );
          })}
        </ul>
      ) : (
        <ul className={cn("grid grid-cols-3 gap-2", className)}>
          {photos.map((photo, i) => (
            <li key={`${photo.src}-${i}`}>
              {thumbnail(photo, i, { aspectRatio: 4 / 3 })}
              {caption(photo)}
            </li>
          ))}
        </ul>
      )}

      <Lightbox photos={photos} index={index} onIndexChange={setIndex} title={title} />
    </>
  );
}

function Lightbox({
  photos,
  index,
  onIndexChange,
  title,
}: {
  photos: Photo[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
  title?: string;
}) {
  const t = useTranslations("Common");
  const count = photos.length;
  const current = index === null ? null : photos[index];
  const step = useCallback(
    (delta: number) => onIndexChange(index === null ? null : (index + delta + count) % count),
    [index, count, onIndexChange],
  );

  // Keep the active thumbnail in view in the filmstrip.
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (index === null) return;
    strip.current
      ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index]);

  // Horizontal swipe on touch screens.
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const neighbours =
    index === null || count < 2 ? [] : [...new Set([(index + 1) % count, (index - 1 + count) % count])];

  return (
    <Dialog open={index !== null} onOpenChange={(next) => !next && onIndexChange(null)}>
      <DialogContent
        showCloseButton={false}
        className="top-0 left-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-ink p-0 text-white ring-0 sm:max-w-none"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          else if (event.key === "ArrowLeft") step(-1);
          else if (event.key === "Home") onIndexChange(0);
          else if (event.key === "End") onIndexChange(count - 1);
        }}
      >
        <DialogTitle className="sr-only">{current?.title || current?.alt}</DialogTitle>

        <div className="flex h-14 shrink-0 items-center gap-4 pr-2 pl-4 sm:pl-6">
          <p className="text-sm font-semibold tabular-nums" aria-live="polite">
            {index !== null ? `${index + 1} / ${count}` : null}
          </p>
          {title ? (
            <p className="min-w-0 flex-1 truncate font-heading text-xs font-extrabold tracking-wider text-white/60 uppercase">
              {title}
            </p>
          ) : (
            <span className="flex-1" />
          )}
          <DialogClose
            render={<Button variant="ghost" size="icon-lg" className="text-white hover:bg-white/10 hover:text-white" />}
            aria-label={t("close")}
          >
            <XIcon />
          </DialogClose>
        </div>

        <div
          className="relative min-h-0 flex-1"
          onTouchStart={(event) => {
            const touch = event.touches[0];
            touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
          }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            const touch = event.changedTouches[0];
            touchStart.current = null;
            if (!start || !touch) return;
            const dx = touch.clientX - start.x;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(touch.clientY - start.y)) step(dx < 0 ? 1 : -1);
          }}
        >
          {current ? (
            <div className="absolute inset-y-0 right-2 left-2 sm:right-20 sm:left-20">
              <LightboxImage key={current.src} photo={current} />
            </div>
          ) : null}
          {/* Load the neighbours ahead so stepping through is instant. */}
          {neighbours.map((i) => (
            <LightboxImage key={`preload-${photos[i].src}`} photo={photos[i]} hidden />
          ))}
          {count > 1 ? (
            <>
              <LightboxArrow side="left" label={t("previous")} onClick={() => step(-1)} />
              <LightboxArrow side="right" label={t("next")} onClick={() => step(1)} />
            </>
          ) : null}
        </div>

        {current?.title || current?.description ? (
          <div className="mx-auto flex max-h-32 w-full max-w-3xl shrink-0 flex-col gap-1 overflow-y-auto px-4 pt-3 text-center">
            {current.title ? <p className="font-semibold">{current.title}</p> : null}
            {current.description ? (
              <p className="text-sm leading-relaxed whitespace-pre-line text-white/70">{current.description}</p>
            ) : null}
          </div>
        ) : null}

        {count > 1 ? (
          <div
            ref={strip}
            className="flex shrink-0 [scrollbar-width:none] gap-1.5 overflow-x-auto px-4 py-3 sm:justify-center-safe"
          >
            {photos.map((photo, i) => (
              <button
                key={`${photo.src}-${i}`}
                type="button"
                data-index={i}
                onClick={() => onIndexChange(i)}
                aria-label={`${t("openPhoto")}: ${photo.alt}`}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "relative h-12 shrink-0 overflow-hidden bg-white/5 transition-opacity sm:h-14",
                  i === index ? "opacity-100 ring-2 ring-primary ring-inset" : "opacity-45 hover:opacity-90",
                )}
                style={{ aspectRatio: ratioOf(photo) }}
              >
                <Image
                  src={photo.src}
                  alt=""
                  fill
                  sizes="6rem"
                  className={cn("object-cover", i === index && "p-0.5")}
                />
              </button>
            ))}
          </div>
        ) : (
          <div className="h-4 shrink-0" />
        )}
      </DialogContent>
    </Dialog>
  );
}

/**
 * The original file, scaled to fit the stage (small originals scale up too). It bypasses the
 * image optimizer on purpose: thumbnails are optimized, but an opened photo is shown at full
 * quality and resolution. `hidden` only preloads it.
 */
function LightboxImage({ photo, hidden = false }: { photo: Photo; hidden?: boolean }) {
  return (
    <Image
      src={photo.src}
      alt={hidden ? "" : photo.alt}
      fill
      unoptimized
      loading="eager"
      draggable={false}
      aria-hidden={hidden || undefined}
      className={hidden ? "hidden" : "animate-in object-contain duration-300 fade-in-0 select-none"}
    />
  );
}

function LightboxArrow({ side, label, onClick }: { side: "left" | "right"; label: string; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeftIcon : ChevronRightIcon;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "absolute top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center bg-white/5 text-white transition-colors hover:bg-primary focus-visible:ring-3 focus-visible:ring-white/40 focus-visible:outline-none sm:flex",
        side === "left" ? "left-4" : "right-4",
      )}
    >
      <Icon className="size-6" />
    </button>
  );
}
