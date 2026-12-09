import { v } from "convex/values";
import { internalMutation } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { revalidate } from "./lib/publishing";

/** Runs at a scheduled item's publish time. */
export const publishDue = internalMutation({
  args: { table: v.union(v.literal("posts"), v.literal("albums")), id: v.union(v.id("posts"), v.id("albums")) },
  returns: v.null(),
  handler: async (ctx, { table, id }) => {
    const doc =
      table === "posts" ? await ctx.db.get("posts", id as Id<"posts">) : await ctx.db.get("albums", id as Id<"albums">);
    if (doc === null || doc.status !== "scheduled") return null;
    if (doc.publishAt !== undefined && doc.publishAt > Date.now()) return null;
    await ctx.db.patch(table, doc._id, { status: "published", publishJobId: undefined });
    await revalidate(ctx, table === "posts" ? "posts" : "albums");
    return null;
  },
});
