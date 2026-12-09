import { Montserrat, Onest } from "next/font/google";

/**
 * Montserrat for the heavy uppercase headings; Onest keeps body copy compact.
 * Both cover Cyrillic.
 */
const onest = Onest({
  subsets: ["latin", "cyrillic"],
  variable: "--font-onest",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin", "cyrillic"],
  variable: "--font-montserrat",
  display: "swap",
});

export const fontVariables = `${onest.variable} ${montserrat.variable}`;
