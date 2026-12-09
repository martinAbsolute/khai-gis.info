import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { requireEditor } from "./lib/access";
import { resolvePublication, revalidate } from "./lib/publishing";
import { isValidSlug, slugify } from "./lib/slug";
import { albumKind, localizedText, MAX_ALBUM_ITEMS, media, publicationInput, type AlbumKind } from "./model";

/*
 * Photo galleries and museum collections share one shape: a titled album of
 * ordered pictures, each with an optional title and description.
 */

const locale = v.union(v.literal("uk"), v.literal("en"));
const pick = (text: { uk: string; en?: string } | undefined, lang: "uk" | "en") =>
  text ? (lang === "en" ? (text.en ?? "") : text.uk) : "";

export function searchTextOf(album: { title: { uk: string; en?: string }; slug: string }) {
  return [album.title.uk, album.title.en ?? "", album.slug].join(" ").toLowerCase();
}

export async function uniqueSlug(ctx: MutationCtx, kind: AlbumKind, wanted: string, self?: Id<"albums">) {
  const base = wanted || kind;
  for (let n = 1; n < 100; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
    const existing = await ctx.db
      .query("albums")
      .withIndex("by_kind_and_slug", (q) => q.eq("kind", kind).eq("slug", candidate))
      .first();
    if (existing === null || existing._id === self) return candidate;
  }
  throw new ConvexError({ code: "SLUG_TAKEN" as const });
}

async function itemsOf(ctx: QueryCtx, albumId: Id<"albums">) {
  return await ctx.db
    .query("albumItems")
    .withIndex("by_albumId_and_order", (q) => q.eq("albumId", albumId))
    .take(MAX_ALBUM_ITEMS);
}

/** Keep the item count and the automatic cover in step with the items. */
export async function refreshAlbum(ctx: MutationCtx, albumId: Id<"albums">) {
  const album = await ctx.db.get("albums", albumId);
  if (album === null) return;
  const items = await itemsOf(ctx, albumId);
  const patch: Partial<Doc<"albums">> = { itemCount: items.length, updatedAt: Date.now() };
  if (!album.customCover) patch.cover = items[0]?.image;
  await ctx.db.patch("albums", albumId, patch);
  if (album.status === "published") await revalidate(ctx, "albums");
}

// ---------------------------------------------------------------- public

export const listPublished = query({
  args: { kind: albumKind, locale },
  handler: async (ctx, args) => {
    const albums =
      args.locale === "en"
        ? await ctx.db
            .query("albums")
            .withIndex("by_kind_and_status_and_hasEn_and_date", (q) =>
              q.eq("kind", args.kind).eq("status", "published").eq("hasEn", true),
            )
            .order("desc")
            .take(500)
        : await ctx.db
            .query("albums")
            .withIndex("by_kind_and_status_and_date", (q) => q.eq("kind", args.kind).eq("status", "published"))
            .order("desc")
            .take(500);
    const categories = await ctx.db.query("galleryCategories").withIndex("by_order").take(100);
    return {
      categories: categories.map((c) => ({ id: c._id, name: pick(c.name, args.locale) || c.name.uk })),
      albums: albums.map((album) => ({
        slug: album.slug,
        title: pick(album.title, args.locale),
        date: album.date,
        categoryId: album.categoryId ?? null,
        cover: album.cover,
        itemCount: album.itemCount,
      })),
    };
  },
});

export const getPublished = query({
  args: { kind: albumKind, slug: v.string(), locale },
  handler: async (ctx, args) => {
    const album = await ctx.db
      .query("albums")
      .withIndex("by_kind_and_slug", (q) => q.eq("kind", args.kind).eq("slug", args.slug))
      .unique();
    if (album === null || album.status !== "published") return null;
    if (args.locale === "en" && !album.hasEn) return null;
    const items = await itemsOf(ctx, album._id);
    const category = album.categoryId ? await ctx.db.get("galleryCategories", album.categoryId) : null;
    return {
      slug: album.slug,
      title: pick(album.title, args.locale),
      description: pick(album.description, args.locale),
      date: album.date,
      updatedAt: album.updatedAt,
      categoryId: album.categoryId ?? null,
      category: category ? pick(category.name, args.locale) || category.name.uk : null,
      cover: album.cover,
      items: items.map((item) => ({
        id: item._id,
        image: item.image,
        // Captions fall back to Ukrainian: the picture is the content.
        title: pick(item.title, args.locale) || (item.title?.uk ?? ""),
        description: pick(item.description, args.locale) || (item.description?.uk ?? ""),
      })),
    };
  },
});

export const publishedSlugs = query({
  args: { kind: albumKind },
  handler: async (ctx, args) => {
    const albums = await ctx.db
      .query("albums")
      .withIndex("by_kind_and_status_and_date", (q) => q.eq("kind", args.kind).eq("status", "published"))
      .take(1000);
    return albums.map((a) => ({ slug: a.slug, hasEn: a.hasEn, updatedAt: a.updatedAt }));
  },
});

// ---------------------------------------------------------------- admin: albums

export const adminList = query({
  args: { kind: albumKind },
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    const albums = await ctx.db
      .query("albums")
      .withIndex("by_kind_and_date", (q) => q.eq("kind", args.kind))
      .order("desc")
      .take(1000);
    return albums.map((album) => ({
      _id: album._id,
      slug: album.slug,
      title: album.title.uk,
      titleEn: album.title.en,
      date: album.date,
      status: album.status,
      publishAt: album.publishAt,
      hasEn: album.hasEn,
      cover: album.cover,
      itemCount: album.itemCount,
      categoryId: album.categoryId,
      updatedAt: album.updatedAt,
    }));
  },
});

export const get = query({
  args: { id: v.id("albums") },
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    const album = await ctx.db.get("albums", args.id);
    if (album === null) return null;
    return { album, items: await itemsOf(ctx, album._id) };
  },
});

export const save = mutation({
  args: {
    id: v.optional(v.id("albums")),
    kind: albumKind,
    slug: v.optional(v.string()),
    title: localizedText,
    description: v.optional(localizedText),
    categoryId: v.optional(v.id("galleryCategories")),
    date: v.string(),
    publication: publicationInput,
  },
  returns: v.object({ id: v.id("albums"), slug: v.string() }),
  handler: async (ctx, args) => {
    const user = await requireEditor(ctx);
    const title = { uk: args.title.uk.trim(), en: args.title.en?.trim() || undefined };
    if (!title.uk) throw new ConvexError({ code: "TITLE_REQUIRED" as const });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(args.date)) throw new ConvexError({ code: "BAD_DATE" as const });
    const description =
      args.description && (args.description.uk.trim() || args.description.en?.trim())
        ? { uk: args.description.uk.trim(), en: args.description.en?.trim() || undefined }
        : undefined;

    const existing = args.id ? await ctx.db.get("albums", args.id) : null;
    if (args.id && (existing === null || existing.kind !== args.kind))
      throw new ConvexError({ code: "NOT_FOUND" as const });

    const typedSlug = args.slug?.trim();
    if (typedSlug && !isValidSlug(typedSlug)) throw new ConvexError({ code: "BAD_SLUG" as const });
    const slug = await uniqueSlug(ctx, args.kind, typedSlug || existing?.slug || slugify(title.uk), args.id);

    const fields = {
      kind: args.kind,
      slug,
      title,
      description,
      categoryId: args.kind === "gallery" ? args.categoryId : undefined,
      date: args.date,
      hasEn: title.en !== undefined,
      searchText: searchTextOf({ title, slug }),
      updatedAt: Date.now(),
      updatedBy: user._id,
    };

    let id: Id<"albums">;
    if (existing) {
      id = existing._id;
      const publication = await resolvePublication(ctx, "albums", id, existing, args.publication);
      await ctx.db.patch("albums", id, { ...fields, ...publication });
    } else {
      id = await ctx.db.insert("albums", { ...fields, status: "draft", itemCount: 0 });
      const publication = await resolvePublication(ctx, "albums", id, null, args.publication);
      await ctx.db.patch("albums", id, publication);
    }
    await revalidate(ctx, "albums");
    return { id, slug };
  },
});

export const remove = mutation({
  args: { id: v.id("albums") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    const album = await ctx.db.get("albums", args.id);
    if (album === null) return null;
    if (album.publishJobId) await ctx.scheduler.cancel(album.publishJobId);
    for (const item of await itemsOf(ctx, album._id)) await ctx.db.delete("albumItems", item._id);
    await ctx.db.delete("albums", album._id);
    await revalidate(ctx, "albums");
    return null;
  },
});

/** Pick an item's picture as the cover, or pass null to go back to the first item. */
export const setCover = mutation({
  args: { albumId: v.id("albums"), itemId: v.union(v.id("albumItems"), v.null()) },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    if (args.itemId === null) {
      await ctx.db.patch("albums", args.albumId, { customCover: undefined });
    } else {
      const item = await ctx.db.get("albumItems", args.itemId);
      if (item === null || item.albumId !== args.albumId) throw new ConvexError({ code: "NOT_FOUND" as const });
      await ctx.db.patch("albums", args.albumId, { customCover: true, cover: item.image });
    }
    await refreshAlbum(ctx, args.albumId);
    return null;
  },
});

// ---------------------------------------------------------------- admin: items

export const addItems = mutation({
  args: {
    albumId: v.id("albums"),
    items: v.array(
      v.object({ image: media, title: v.optional(localizedText), description: v.optional(localizedText) }),
    ),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    const album = await ctx.db.get("albums", args.albumId);
    if (album === null) throw new ConvexError({ code: "NOT_FOUND" as const });
    const last = await ctx.db
      .query("albumItems")
      .withIndex("by_albumId_and_order", (q) => q.eq("albumId", args.albumId))
      .order("desc")
      .first();
    if (album.itemCount + args.items.length > MAX_ALBUM_ITEMS)
      throw new ConvexError({ code: "TOO_MANY_ITEMS" as const });
    let order = (last?.order ?? 0) + 1;
    for (const item of args.items) {
      await ctx.db.insert("albumItems", { albumId: args.albumId, order: order++, ...item });
    }
    await refreshAlbum(ctx, args.albumId);
    return null;
  },
});

export const updateItem = mutation({
  args: {
    id: v.id("albumItems"),
    title: v.optional(localizedText),
    description: v.optional(localizedText),
    image: v.optional(media),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    const item = await ctx.db.get("albumItems", args.id);
    if (item === null) throw new ConvexError({ code: "NOT_FOUND" as const });
    const clean = (t?: { uk: string; en?: string }) =>
      t && (t.uk.trim() || t.en?.trim()) ? { uk: t.uk.trim(), en: t.en?.trim() || undefined } : undefined;
    await ctx.db.patch("albumItems", item._id, {
      title: clean(args.title),
      description: clean(args.description),
      ...(args.image ? { image: args.image } : {}),
    });
    await refreshAlbum(ctx, item.albumId);
    return null;
  },
});

export const removeItems = mutation({
  args: { albumId: v.id("albums"), ids: v.array(v.id("albumItems")) },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    const album = await ctx.db.get("albums", args.albumId);
    if (album === null) throw new ConvexError({ code: "NOT_FOUND" as const });
    for (const id of args.ids) {
      const item = await ctx.db.get("albumItems", id);
      if (item?.albumId !== args.albumId) continue;
      if (album.customCover && album.cover?.url === item.image.url) {
        await ctx.db.patch("albums", album._id, { customCover: undefined });
      }
      await ctx.db.delete("albumItems", id);
    }
    await refreshAlbum(ctx, args.albumId);
    return null;
  },
});

/** Save a new order: `ids` is the album's items, first to last. */
export const reorderItems = mutation({
  args: { albumId: v.id("albums"), ids: v.array(v.id("albumItems")) },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    let order = 1;
    for (const id of args.ids) {
      const item = await ctx.db.get("albumItems", id);
      if (item?.albumId !== args.albumId) continue;
      if (item.order !== order) await ctx.db.patch("albumItems", id, { order });
      order++;
    }
    await refreshAlbum(ctx, args.albumId);
    return null;
  },
});

// ---------------------------------------------------------------- gallery categories

export const categories = query({
  args: {},
  handler: async (ctx) => {
    await requireEditor(ctx);
    return await ctx.db.query("galleryCategories").withIndex("by_order").take(100);
  },
});

export const saveCategory = mutation({
  args: { id: v.optional(v.id("galleryCategories")), name: localizedText },
  returns: v.id("galleryCategories"),
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    const name = { uk: args.name.uk.trim(), en: args.name.en?.trim() || undefined };
    if (!name.uk) throw new ConvexError({ code: "TITLE_REQUIRED" as const });
    let id = args.id;
    if (id) {
      await ctx.db.patch("galleryCategories", id, { name });
    } else {
      const last = await ctx.db.query("galleryCategories").withIndex("by_order").order("desc").first();
      id = await ctx.db.insert("galleryCategories", { name, order: (last?.order ?? 0) + 1 });
    }
    await revalidate(ctx, "albums");
    return id;
  },
});

export const removeCategory = mutation({
  args: { id: v.id("galleryCategories") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    const albums = await ctx.db
      .query("albums")
      .withIndex("by_categoryId", (q) => q.eq("categoryId", args.id))
      .take(1000);
    for (const album of albums) await ctx.db.patch("albums", album._id, { categoryId: undefined });
    await ctx.db.delete("galleryCategories", args.id);
    await revalidate(ctx, "albums");
    return null;
  },
});

export const reorderCategories = mutation({
  args: { ids: v.array(v.id("galleryCategories")) },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    for (const [index, id] of args.ids.entries()) await ctx.db.patch("galleryCategories", id, { order: index + 1 });
    await revalidate(ctx, "albums");
    return null;
  },
});
