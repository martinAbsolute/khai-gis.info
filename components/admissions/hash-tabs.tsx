"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type HashTab = { value: string; label: string; icon: ReactNode; content: ReactNode };

/**
 * A stack of icon tabs (beside the content on desktop, above it on mobile). The active tab is
 * mirrored in the URL hash (/admissions#master) so tabs can be linked to.
 * All panels stay in the HTML for search engines.
 */
export function HashTabs({ tabs, label }: { tabs: HashTab[]; label: string }) {
  const [value, setValue] = useState(tabs[0]?.value);

  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash.slice(1);
      if (tabs.some((tab) => tab.value === hash)) setValue(hash);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [tabs]);

  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        setValue(next as string);
        history.replaceState(null, "", `#${next}`);
      }}
      orientation="vertical"
      className="flex-col gap-8 lg:flex-row lg:gap-12"
    >
      <div className="lg:sticky lg:top-28 lg:w-64 lg:shrink-0 lg:self-start">
        <TabsList
          aria-label={label}
          className="h-auto! w-full flex-col gap-0 rounded-none bg-transparent p-0"
        >
          {tabs.map(({ value: v, label: l, icon }) => (
            <TabsTrigger
              key={v}
              value={v}
              className="h-auto justify-start gap-4 rounded-none border border-border bg-background px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-normal text-foreground/70 uppercase not-first:border-t-0 hover:text-primary data-active:bg-secondary data-active:text-primary data-active:shadow-none w-full max-lg:py-2 max-lg:[&_img]:size-10"
            >
              {icon}
              {l}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} keepMounted className="min-w-0 text-base data-hidden:hidden">
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
