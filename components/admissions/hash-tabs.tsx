"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export type HashTab = { value: string; label: string; icon: ReactNode; content: ReactNode };

const DESKTOP = "(min-width: 1024px)";

/** Height of the scrolled (compact) site header, --header-h-compact. */
function headerHeight() {
  const rem = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h-compact")) || 4;
  return rem * parseFloat(getComputedStyle(document.documentElement).fontSize);
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia(DESKTOP);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** lg and up; the server renders the desktop layout. */
function useIsDesktop() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESKTOP).matches,
    () => true,
  );
}

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

/**
 * Section navigation for long pages: a sticky sidebar beside the content on desktop, a sticky
 * strip that scrolls sideways under the header on phones and tablets. The active section is
 * mirrored in the URL hash (/admissions#master) so it can be linked to. All panels stay in the
 * HTML for search engines.
 */
export function HashTabs({
  tabs,
  label,
  heading,
  aside,
}: {
  tabs: HashTab[];
  label: string;
  /** Shown above the list in the desktop sidebar. */
  heading?: ReactNode;
  /** Shown under the list in the desktop sidebar. */
  aside?: ReactNode;
}) {
  const [value, setValue] = useState(tabs[0]?.value);
  const isDesktop = useIsDesktop();
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash.slice(1);
      if (tabs.some((tab) => tab.value === hash)) setValue(hash);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [tabs]);

  // Keep the active item visible in the sideways strip.
  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>("[data-active]");
    if (!list || !active || isDesktop) return;
    const left = active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2;
    list.scrollTo({ left, behavior: scrollBehavior() });
  }, [value, isDesktop]);

  function select(next: string) {
    setValue(next);
    history.replaceState(null, "", `#${next}`);
    // Deep in a long section? Start the new one from its top.
    const root = rootRef.current;
    const header = headerHeight();
    if (root && root.getBoundingClientRect().top < header) {
      const top = root.getBoundingClientRect().top + window.scrollY - header - (isDesktop ? 32 : 0);
      window.scrollTo({ top, behavior: scrollBehavior() });
    }
  }

  return (
    <div ref={rootRef}>
      <Tabs
        value={value}
        onValueChange={(next) => select(next as string)}
        orientation={isDesktop ? "vertical" : "horizontal"}
        className="flex-col gap-8 lg:flex-row lg:items-start lg:gap-12"
      >
        <div
          className={cn(
            // Phones and tablets: a full-bleed strip pinned under the header.
            "sticky top-(--header-h-compact) z-20 -mx-4 border-y bg-background/95 backdrop-blur-sm sm:-mx-6",
            // Desktop: a card in the left column that follows the reader down the page.
            "lg:top-28 lg:mx-0 lg:w-72 lg:shrink-0 lg:border-0 lg:bg-transparent lg:backdrop-blur-none",
          )}
        >
          {heading ? (
            <div className="hidden bg-primary px-5 py-3 font-heading text-xs font-bold tracking-wider text-primary-foreground uppercase lg:block">
              {heading}
            </div>
          ) : null}
          <TabsList
            ref={listRef}
            aria-label={label}
            className={cn(
              "h-auto! w-full [scrollbar-width:none] flex-row justify-start gap-0 overflow-x-auto rounded-none bg-transparent p-0 px-2 sm:px-4 [&::-webkit-scrollbar]:hidden",
              "lg:flex-col lg:overflow-visible lg:border lg:border-t-0 lg:px-0",
              // The server can't know the viewport and renders the vertical (desktop) orientation.
              // Lay out by breakpoint instead, so phones don't get a column that snaps to a row
              // after hydration and shoves the page.
              "group-data-vertical/tabs:flex-row lg:group-data-vertical/tabs:flex-col",
            )}
          >
            {tabs.map(({ value: v, label: l, icon }) => (
              <TabsTrigger
                key={v}
                value={v}
                className={cn(
                  "relative h-12 flex-none gap-2 rounded-none border-0 px-3 py-0 text-xs font-semibold tracking-wider whitespace-nowrap text-foreground/65 uppercase after:hidden hover:text-primary focus-visible:ring-inset data-active:bg-transparent data-active:text-primary data-active:shadow-none [&_img]:size-7",
                  // Green marker: under the item on the strip, at its left edge in the sidebar.
                  "before:absolute before:inset-x-3 before:bottom-0 before:h-[3px] before:origin-center before:scale-x-0 before:bg-brand before:transition-transform data-active:before:scale-x-100",
                  "lg:h-auto lg:w-full lg:justify-start lg:gap-4 lg:px-5 lg:py-3 lg:text-left lg:whitespace-normal lg:not-last:border-b lg:data-active:bg-secondary lg:[&_img]:size-11",
                  "lg:before:inset-x-auto lg:before:inset-y-0 lg:before:left-0 lg:before:h-auto lg:before:w-[3px] lg:before:scale-x-100 lg:before:scale-y-0 lg:data-active:before:scale-y-100",
                  // Same as the list: sized by breakpoint, not by orientation.
                  "group-data-vertical/tabs:w-auto group-data-vertical/tabs:justify-center lg:group-data-vertical/tabs:w-full lg:group-data-vertical/tabs:justify-start",
                )}
              >
                {icon}
                {l}
              </TabsTrigger>
            ))}
          </TabsList>
          {aside ? <div className="hidden lg:block">{aside}</div> : null}
        </div>
        {tabs.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} keepMounted className="min-w-0 text-base data-hidden:hidden">
            {tab.content}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
