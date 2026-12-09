"use server";

import { revalidateTag } from "next/cache";
import { isAuthenticatedNextjs } from "@/lib/auth/nextjs";
import { contentTags, type ContentTag } from "@/lib/content-source";

/**
 * Refresh the public site's cached pages after an editor saves. Convex also
 * does this through /api/revalidate once SITE_URL is set on the deployment;
 * this covers local development and makes changes show up immediately.
 */
export async function refreshSite(tags: ContentTag[]) {
  if (!(await isAuthenticatedNextjs())) return;
  for (const tag of tags) if (contentTags.includes(tag)) revalidateTag(tag, { expire: 0 });
}
