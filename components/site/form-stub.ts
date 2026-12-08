"use client";

import type { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";

/**
 * Forms are UI-only until the Convex backend is built.
 * Every submit handler calls this so they are easy to find and wire up later.
 */
export function notifyFormNotConnected(t: ReturnType<typeof useTranslations<"Forms">>) {
  toast.add({
    title: t("notConnectedTitle"),
    description: t("notConnectedText"),
    type: "info",
  });
}
