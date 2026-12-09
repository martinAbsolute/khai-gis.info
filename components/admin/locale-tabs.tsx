"use client";

/* eslint-disable @next/next/no-img-element -- tiny local SVG flags */
import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export type EditLocale = "uk" | "en";

/**
 * Ukrainian / English tabs for an item's texts. Ukrainian is required; the
 * English tab shows whether a translation exists, since only translated items
 * appear on the English site.
 */
export function LocaleTabs({
  value,
  onValueChange,
  hasEn,
  uk,
  en,
  className,
}: {
  value: EditLocale;
  onValueChange: (value: EditLocale) => void;
  hasEn: boolean;
  uk: ReactNode;
  en: ReactNode;
  className?: string;
}) {
  return (
    <Tabs value={value} onValueChange={(v) => onValueChange(v as EditLocale)} className={cn("gap-4", className)}>
      <TabsList className="h-10 w-full sm:w-fit">
        <TabsTrigger value="uk" className="h-8 flex-1 px-4 sm:flex-none">
          <img src="/images/flags/ukr.svg" alt="" className="h-3 w-auto" />
          Українська
        </TabsTrigger>
        <TabsTrigger value="en" className="h-8 flex-1 px-4 sm:flex-none">
          <img src="/images/flags/en.svg" alt="" className="h-3 w-auto" />
          English
          <span
            aria-label={hasEn ? "переклад є" : "перекладу немає"}
            className={cn("size-1.5 rounded-full", hasEn ? "bg-brand" : "bg-muted-foreground/40")}
          />
        </TabsTrigger>
      </TabsList>
      <TabsContent value="uk" keepMounted className="data-[hidden]:hidden">
        {uk}
      </TabsContent>
      <TabsContent value="en" keepMounted className="data-[hidden]:hidden">
        {en}
      </TabsContent>
    </Tabs>
  );
}
