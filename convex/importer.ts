import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { internalMutation, type MutationCtx } from "./_generated/server";
import { refreshAlbum, searchTextOf as albumSearchText, uniqueSlug as uniqueAlbumSlug } from "./albums";
import { revalidate } from "./lib/publishing";
import { searchTextOf as postSearchText, uniquePostSlug } from "./posts";

/*
 * One-off import from the old Django site. scripts/import-django.mts reads the
 * SQL dump and the media backup, uploads the media to Vercel Blob and writes
 * .import/rows.jsonl; `npx convex import --table importRows` loads that here,
 * and `npx convex run importer:start` applies it. Re-running updates the same
 * documents (matched by legacyId), so the import is safe to repeat.
 */

const kinds = ["category", "post", "gallery", "museum", "staff"] as const;
type Kind = (typeof kinds)[number];
const BATCH = 10;

type Localized = { uk: string; en?: string };
type Media = Doc<"posts">["images"][number] extends infer T ? Omit<T, "caption"> : never;

type CategoryRow = { name: Localized; order: number };
type PostRow = Pick<Doc<"posts">, "slug" | "category" | "date" | "uk" | "en" | "cover" | "images" | "files">;
type AlbumRow = {
  slug: string;
  title: Localized;
  date: string;
  categoryLegacyId?: number;
  items: { legacyId: number; image: Media; title?: Localized; description?: Localized }[];
};
type StaffRow = { name: Localized; degree?: Localized; role: Localized; photo?: Media; order: number };

/** Apply every staged row, one kind after another, in small scheduled batches. */
export const start = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    await ctx.scheduler.runAfter(0, internal.importer.apply, { kind: "category", after: null });
    return null;
  },
});

export const apply = internalMutation({
  args: {
    kind: v.union(...kinds.map((k) => v.literal(k))),
    after: v.union(v.number(), v.null()),
  },
  returns: v.null(),
  handler: async (ctx, { kind, after }) => {
    // The team is seeded once; after that it is edited in /admin/staff.
    const skip =
      kind === "staff" && after === null && (await ctx.db.query("staff").withIndex("by_order").first()) !== null;
    const rows = skip
      ? []
      : await ctx.db
          .query("importRows")
          .withIndex("by_kind_and_legacyId", (q) =>
            after === null ? q.eq("kind", kind) : q.eq("kind", kind).gt("legacyId", after),
          )
          .take(BATCH);

    for (const row of rows) {
      if (kind === "staff")
        await ctx.db.insert("staff", { ...(row.data as StaffRow), visible: true, updatedAt: Date.now() });
      else await applyRow(ctx, kind, row.legacyId, row.data);
    }

    if (rows.length === BATCH) {
      await ctx.scheduler.runAfter(0, internal.importer.apply, { kind, after: rows[rows.length - 1].legacyId });
      return null;
    }
    const next = kinds[kinds.indexOf(kind) + 1] as Kind | undefined;
    if (next) {
      await ctx.scheduler.runAfter(0, internal.importer.apply, { kind: next, after: null });
    } else {
      await revalidate(ctx, "posts", "albums", "staff");
      console.log("Import finished");
    }
    return null;
  },
});

/** Empty the staging table once the import looks right. */
export const clear = internalMutation({
  args: {},
  returns: v.number(),
  handler: async (ctx) => {
    const rows = await ctx.db.query("importRows").take(500);
    for (const row of rows) await ctx.db.delete("importRows", row._id);
    if (rows.length === 500) await ctx.scheduler.runAfter(0, internal.importer.clear, {});
    return rows.length;
  },
});

async function applyRow(ctx: MutationCtx, kind: Exclude<Kind, "staff">, legacyId: number, data: unknown) {
  if (kind === "category") {
    const row = data as CategoryRow;
    const existing = await ctx.db
      .query("galleryCategories")
      .withIndex("by_legacyId", (q) => q.eq("legacyId", legacyId))
      .unique();
    if (existing) await ctx.db.patch("galleryCategories", existing._id, { name: row.name, order: row.order });
    else await ctx.db.insert("galleryCategories", { name: row.name, order: row.order, legacyId });
    return;
  }

  if (kind === "post") {
    const row = data as PostRow;
    const existing = await ctx.db
      .query("posts")
      .withIndex("by_legacyId", (q) => q.eq("legacyId", legacyId))
      .unique();
    const slug = await uniquePostSlug(ctx, row.slug, existing?._id);
    const fields = {
      ...row,
      slug,
      hasEn: row.en !== undefined,
      searchText: postSearchText({ uk: row.uk, en: row.en, slug }),
      status: "published" as const,
      publishAt: Date.parse(`${row.date}T09:00:00Z`),
      legacyId,
      updatedAt: Date.now(),
    };
    if (existing) await ctx.db.replace("posts", existing._id, fields);
    else await ctx.db.insert("posts", fields);
    return;
  }

  const row = data as AlbumRow;
  const existing = await ctx.db
    .query("albums")
    .withIndex("by_kind_and_legacyId", (q) => q.eq("kind", kind).eq("legacyId", legacyId))
    .unique();
  let categoryId: Id<"galleryCategories"> | undefined;
  if (row.categoryLegacyId !== undefined) {
    const category = await ctx.db
      .query("galleryCategories")
      .withIndex("by_legacyId", (q) => q.eq("legacyId", row.categoryLegacyId))
      .unique();
    categoryId = category?._id;
  }
  const slug = await uniqueAlbumSlug(ctx, kind, row.slug, existing?._id);
  const fields = {
    kind,
    slug,
    title: row.title,
    categoryId,
    date: row.date,
    status: "published" as const,
    publishAt: Date.parse(`${row.date}T09:00:00Z`),
    hasEn: !!row.title.en,
    itemCount: 0,
    searchText: albumSearchText({ title: row.title, slug }),
    legacyId,
    updatedAt: Date.now(),
  };

  let albumId: Id<"albums">;
  if (existing) {
    albumId = existing._id;
    await ctx.db.replace("albums", albumId, fields);
    const old = await ctx.db
      .query("albumItems")
      .withIndex("by_albumId_and_order", (q) => q.eq("albumId", albumId))
      .take(1000);
    for (const item of old) await ctx.db.delete("albumItems", item._id);
  } else {
    albumId = await ctx.db.insert("albums", fields);
  }
  for (const [order, item] of row.items.entries()) {
    await ctx.db.insert("albumItems", {
      albumId,
      order,
      image: item.image,
      title: item.title,
      description: item.description,
      legacyId: item.legacyId,
    });
  }
  await refreshAlbum(ctx, albumId);
}
