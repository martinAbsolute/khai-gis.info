import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation } from "./_generated/server";

/** Temporary: removes `legacyId` from every document, then this file goes away. */
const table = v.union(v.literal("posts"), v.literal("galleryCategories"), v.literal("albums"), v.literal("albumItems"));
const order = ["posts", "galleryCategories", "albums", "albumItems"] as const;

export const dropLegacyIds = internalMutation({
  args: { table, cursor: v.union(v.string(), v.null()) },
  returns: v.null(),
  handler: async (ctx, { table, cursor }) => {
    const { page, isDone, continueCursor } = await ctx.db.query(table).paginate({ cursor, numItems: 200 });
    for (const doc of page) {
      if (doc.legacyId !== undefined) await ctx.db.patch(table, doc._id, { legacyId: undefined });
    }
    if (!isDone) {
      await ctx.scheduler.runAfter(0, internal.cleanup.dropLegacyIds, { table, cursor: continueCursor });
    } else {
      const next = order[order.indexOf(table) + 1];
      if (next) await ctx.scheduler.runAfter(0, internal.cleanup.dropLegacyIds, { table: next, cursor: null });
      else console.log("dropLegacyIds: done");
    }
    return null;
  },
});
