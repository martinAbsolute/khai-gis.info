"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type HashTab = { value: string; label: string; icon: ReactNode; content: ReactNode };

/**
 * Vertical tabs on desktop, scrollable pills on mobile. The active tab is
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
      <div className="-mx-4 overflow-x-auto px-4 lg:sticky lg:top-24 lg:mx-0 lg:w-64 lg:shrink-0 lg:self-start lg:overflow-visible lg:px-0">
        <TabsList
          aria-label={label}
          className="h-auto! w-max flex-row gap-1 rounded-2xl bg-muted p-1.5 lg:w-full lg:flex-col"
        >
          {tabs.map(({ value: v, label: l, icon }) => (
            <TabsTrigger
              key={v}
              value={v}
              className="h-11 justify-start gap-3 rounded-xl px-4 text-sm data-active:bg-background data-active:text-primary data-active:shadow-sm lg:w-full"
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
