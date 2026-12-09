"use client";

import type { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import type { SendResult } from "@/lib/mail/actions";

type FormsT = ReturnType<typeof useTranslations<"Forms">>;

/** Toasts for a send that did not go through (bad input is shown on the fields instead). */
export function notifySendProblem(t: FormsT, result: SendResult | null) {
  if (result && !result.ok && result.error === "rateLimited") {
    toast.add({ title: t("rateLimitedTitle"), description: t("rateLimitedText"), type: "error" });
  } else {
    toast.add({ title: t("failedTitle"), description: t("failedText"), type: "error" });
  }
}

/** Hidden from people and screen readers; bots that fill every field give themselves away. */
export const honeypotProps = {
  name: "website",
  type: "text",
  tabIndex: -1,
  autoComplete: "off",
  "aria-hidden": true,
  className: "absolute -left-[9999px] h-px w-px opacity-0",
} as const;
