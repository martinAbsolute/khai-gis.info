import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["uk", "en"],
  defaultLocale: "uk",
  // Ukrainian at clean URLs (/admissions), English under /en (/en/admissions).
  localePrefix: "as-needed",
});

export type Locale = (typeof routing.locales)[number];
