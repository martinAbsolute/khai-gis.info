import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireEditor } from "./lib/access";
import { revalidate } from "./lib/publishing";
import { localizedText, media } from "./model";

const locale = v.union(v.literal("uk"), v.literal("en"));

/** The team shown on the home page, in order. */
export const listVisible = query({
  args: { locale },
  handler: async (ctx, args) => {
    const staff = await ctx.db
      .query("staff")
      .withIndex("by_visible_and_order", (q) => q.eq("visible", true))
      .take(200);
    return staff
      .filter((member) => args.locale === "uk" || member.name.en)
      .map((member) => {
        const pick = (t: { uk: string; en?: string }) => (args.locale === "en" ? (t.en ?? t.uk) : t.uk);
        return {
          id: member._id,
          name: pick(member.name),
          degree: member.degree ? pick(member.degree) : undefined,
          role: pick(member.role),
          photo: member.photo,
        };
      });
  },
});

export const adminList = query({
  args: {},
  handler: async (ctx) => {
    await requireEditor(ctx);
    return await ctx.db.query("staff").withIndex("by_order").take(200);
  },
});

export const save = mutation({
  args: {
    id: v.optional(v.id("staff")),
    name: localizedText,
    degree: v.optional(localizedText),
    role: localizedText,
    photo: v.optional(media),
    visible: v.boolean(),
  },
  returns: v.id("staff"),
  handler: async (ctx, args) => {
    const user = await requireEditor(ctx);
    const clean = (t: { uk: string; en?: string }) => ({ uk: t.uk.trim(), en: t.en?.trim() || undefined });
    const name = clean(args.name);
    const role = clean(args.role);
    if (!name.uk || !role.uk) throw new ConvexError({ code: "TITLE_REQUIRED" as const });
    const degree = args.degree && (args.degree.uk.trim() || args.degree.en?.trim()) ? clean(args.degree) : undefined;
    const fields = {
      name,
      role,
      degree,
      photo: args.photo,
      visible: args.visible,
      updatedAt: Date.now(),
      updatedBy: user._id,
    };
    let id = args.id;
    if (id) {
      await ctx.db.patch("staff", id, fields);
    } else {
      const last = await ctx.db.query("staff").withIndex("by_order").order("desc").first();
      id = await ctx.db.insert("staff", { ...fields, order: (last?.order ?? 0) + 1 });
    }
    await revalidate(ctx, "staff");
    return id;
  },
});

export const setVisible = mutation({
  args: { id: v.id("staff"), visible: v.boolean() },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    await ctx.db.patch("staff", args.id, { visible: args.visible });
    await revalidate(ctx, "staff");
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("staff") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    await ctx.db.delete("staff", args.id);
    await revalidate(ctx, "staff");
    return null;
  },
});

export const reorder = mutation({
  args: { ids: v.array(v.id("staff")) },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    for (const [index, id] of args.ids.entries()) await ctx.db.patch("staff", id, { order: index + 1 });
    await revalidate(ctx, "staff");
    return null;
  },
});
