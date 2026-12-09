import { query } from "./_generated/server";
import { requireEditor } from "./lib/access";

/** Numbers and to-do lists for the admin overview. */
export const overview = query({
  args: {},
  handler: async (ctx) => {
    await requireEditor(ctx);
    const posts = await ctx.db.query("posts").withIndex("by_date").order("desc").take(1000);
    const galleries = await ctx.db
      .query("albums")
      .withIndex("by_kind_and_date", (q) => q.eq("kind", "gallery"))
      .order("desc")
      .take(1000);
    const museums = await ctx.db
      .query("albums")
      .withIndex("by_kind_and_date", (q) => q.eq("kind", "museum"))
      .take(1000);
    const staff = await ctx.db.query("staff").withIndex("by_order").take(200);

    const scheduled = [
      ...posts
        .filter((p) => p.status === "scheduled")
        .map((p) => ({ kind: "post" as const, id: p._id, title: p.uk.title, publishAt: p.publishAt ?? 0 })),
      ...[...galleries, ...museums]
        .filter((a) => a.status === "scheduled")
        .map((a) => ({ kind: a.kind, id: a._id, title: a.title.uk, publishAt: a.publishAt ?? 0 })),
    ].sort((a, b) => a.publishAt - b.publishAt);

    const recentlyEdited = [...posts]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 6)
      .map((p) => ({
        id: p._id,
        title: p.uk.title,
        status: p.status,
        publishAt: p.publishAt,
        updatedAt: p.updatedAt,
        cover: p.cover,
      }));

    return {
      posts: {
        published: posts.filter((p) => p.status === "published").length,
        drafts: posts.filter((p) => p.status === "draft").length,
        withoutEn: posts.filter((p) => p.status === "published" && !p.hasEn).length,
      },
      galleries: { total: galleries.length, photos: galleries.reduce((n, g) => n + g.itemCount, 0) },
      museums: { total: museums.length, exhibits: museums.reduce((n, m) => n + m.itemCount, 0) },
      staff: { visible: staff.filter((s) => s.visible).length, total: staff.length },
      scheduled: scheduled.slice(0, 10),
      recentlyEdited,
    };
  },
});
