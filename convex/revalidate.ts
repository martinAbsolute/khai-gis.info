import { v } from "convex/values";
import { env, internalAction } from "./_generated/server";

/** Cache tags the public site uses (see lib/content-source.ts). */
export const contentTag = v.union(v.literal("posts"), v.literal("albums"), v.literal("staff"));
export type ContentTag = "posts" | "albums" | "staff";

/**
 * Tell the Next.js site that content changed, so cached pages refresh.
 * A no-op until SITE_URL and REVALIDATE_SECRET are set on the deployment
 * (a local dev site is not reachable from Convex; the admin UI also
 * revalidates after each save).
 */
export const notify = internalAction({
  args: { tags: v.array(contentTag) },
  returns: v.null(),
  handler: async (_ctx, { tags }) => {
    if (!env.SITE_URL || !env.REVALIDATE_SECRET) return null;
    const response = await fetch(new URL("/api/revalidate", env.SITE_URL), {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${env.REVALIDATE_SECRET}` },
      body: JSON.stringify({ tags }),
    });
    if (!response.ok) console.warn(`Revalidation failed: ${response.status} ${await response.text()}`);
    return null;
  },
});
