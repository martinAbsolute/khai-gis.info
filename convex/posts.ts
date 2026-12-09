import { paginationOptsValidator } from "convex/server";
import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { mutation, query, type MutationCtx } from "./_generated/server";
import { requireEditor } from "./lib/access";
import { bodyPreview } from "./lib/preview";
import { resolvePublication, revalidate } from "./lib/publishing";
import { isValidSlug, slugify } from "./lib/slug";
import {
  MAX_POST_FILES,
  MAX_POST_IMAGES,
  media,
  newsCategory,
  postFile,
  postImage,
  postTranslation,
  publicationInput,
  publicationStatus,
} from "./model";

const locale = v.union(v.literal("uk"), v.literal("en"));

/** What a public list needs per post. */
function toCard(post: Doc<"posts">, lang: "uk" | "en") {
  const t = lang === "en" && post.en ? post.en : post.uk;
  const preview = bodyPreview(t.body);
  return {
    slug: post.slug,
    title: t.title,
    excerpt: t.excerpt,
    /** The opening of the body, for the news list (the excerpt is a one-line teaser). */
    preview,
    /** The list shows all of it: its text, and its one photo if it has one; nothing more on its page. */
    complete: preview.complete && post.images.length <= 1 && post.files.length === 0,
    date: post.date,
    category: post.category,
    cover: post.cover,
    /** The post's own first photo; the old blog list showed it rather than the homepage banner. */
    photo: post.images[0] ? { url: post.images[0].url } : undefined,
  };
}

export function searchTextOf(post: { uk: { title: string }; en?: { title: string }; slug: string }) {
  return [post.uk.title, post.en?.title ?? "", post.slug].join(" ").toLowerCase();
}

/** Slugs taken by static routes under /news. */
const reservedPostSlugs = new Set(["international"]);

export async function uniquePostSlug(ctx: MutationCtx, wanted: string, self?: Id<"posts">) {
  const base = wanted || "post";
  for (let n = 1; n < 100; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
    if (reservedPostSlugs.has(candidate)) continue;
    const existing = await ctx.db
      .query("posts")
      .withIndex("by_slug", (q) => q.eq("slug", candidate))
      .first();
    if (existing === null || existing._id === self) return candidate;
  }
  throw new ConvexError({ code: "SLUG_TAKEN" as const });
}

// ---------------------------------------------------------------- public

/**
 * Published posts for a list page, newest first. Bounded: the site has a few
 * hundred posts at most, and the page paginates them.
 */
export const listPublished = query({
  args: { locale, category: v.optional(newsCategory), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(args.limit ?? 1000, 1000);
    const posts =
      args.locale === "en"
        ? args.category
          ? await ctx.db
              .query("posts")
              .withIndex("by_status_and_hasEn_and_category_and_date", (q) =>
                q.eq("status", "published").eq("hasEn", true).eq("category", args.category!),
              )
              .order("desc")
              .take(limit)
          : await ctx.db
              .query("posts")
              .withIndex("by_status_and_hasEn_and_date", (q) => q.eq("status", "published").eq("hasEn", true))
              .order("desc")
              .take(limit)
        : args.category
          ? await ctx.db
              .query("posts")
              .withIndex("by_status_and_category_and_date", (q) =>
                q.eq("status", "published").eq("category", args.category!),
              )
              .order("desc")
              .take(limit)
          : await ctx.db
              .query("posts")
              .withIndex("by_status_and_date", (q) => q.eq("status", "published"))
              .order("desc")
              .take(limit);
    return posts.map((post) => toCard(post, args.locale));
  },
});

/** One published post in one language, or null (missing, unpublished, or no English version). */
export const getPublished = query({
  args: { slug: v.string(), locale },
  handler: async (ctx, args) => {
    const post = await ctx.db
      .query("posts")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (post === null || post.status !== "published") return null;
    if (args.locale === "en" && !post.en) return null;
    const t = args.locale === "en" && post.en ? post.en : post.uk;
    const caption = (c?: { uk: string; en?: string }) => (args.locale === "en" ? (c?.en ?? "") : (c?.uk ?? ""));
    return {
      slug: post.slug,
      category: post.category,
      date: post.date,
      updatedAt: post.updatedAt,
      title: t.title,
      excerpt: t.excerpt,
      body: t.body,
      cover: post.cover,
      hasEn: post.hasEn,
      images: post.images.map((image) => ({ ...image, caption: caption(image.caption) })),
      files: post.files.map((file) => ({
        url: file.url,
        size: file.size,
        contentType: file.contentType,
        name: args.locale === "en" ? (file.name.en ?? file.name.uk) : file.name.uk,
      })),
    };
  },
});

/** Every published slug, for the sitemap and static params. */
export const publishedSlugs = query({
  args: {},
  handler: async (ctx) => {
    const posts = await ctx.db
      .query("posts")
      .withIndex("by_status_and_date", (q) => q.eq("status", "published"))
      .order("desc")
      .take(2000);
    return posts.map((p) => ({ slug: p.slug, hasEn: p.hasEn, updatedAt: p.updatedAt }));
  },
});

// ---------------------------------------------------------------- admin

const adminRow = (post: Doc<"posts">) => ({
  _id: post._id,
  slug: post.slug,
  title: post.uk.title,
  titleEn: post.en?.title,
  date: post.date,
  category: post.category,
  status: post.status,
  publishAt: post.publishAt,
  hasEn: post.hasEn,
  cover: post.cover,
  updatedAt: post.updatedAt,
});

export const adminList = query({
  args: { paginationOpts: paginationOptsValidator, status: v.optional(publicationStatus) },
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    const page = args.status
      ? await ctx.db
          .query("posts")
          .withIndex("by_status_and_date", (q) => q.eq("status", args.status!))
          .order("desc")
          .paginate(args.paginationOpts)
      : await ctx.db.query("posts").withIndex("by_date").order("desc").paginate(args.paginationOpts);
    return { ...page, page: page.page.map(adminRow) };
  },
});

export const adminSearch = query({
  args: { text: v.string(), status: v.optional(publicationStatus) },
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    const results = await ctx.db
      .query("posts")
      .withSearchIndex("search_text", (q) => {
        const search = q.search("searchText", args.text.toLowerCase());
        return args.status ? search.eq("status", args.status) : search;
      })
      .take(50);
    return results.map(adminRow);
  },
});

export const counts = query({
  args: {},
  handler: async (ctx) => {
    await requireEditor(ctx);
    const count = async (status: "draft" | "scheduled" | "published") =>
      (
        await ctx.db
          .query("posts")
          .withIndex("by_status_and_date", (q) => q.eq("status", status))
          .take(1000)
      ).length;
    return { draft: await count("draft"), scheduled: await count("scheduled"), published: await count("published") };
  },
});

export const get = query({
  args: { id: v.id("posts") },
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    return await ctx.db.get("posts", args.id);
  },
});

export const save = mutation({
  args: {
    id: v.optional(v.id("posts")),
    slug: v.optional(v.string()),
    category: newsCategory,
    date: v.string(),
    uk: postTranslation,
    en: v.optional(postTranslation),
    cover: v.optional(media),
    images: v.array(postImage),
    files: v.array(postFile),
    publication: publicationInput,
  },
  returns: v.object({ id: v.id("posts"), slug: v.string() }),
  handler: async (ctx, args) => {
    const user = await requireEditor(ctx);
    const uk = { ...args.uk, title: args.uk.title.trim(), excerpt: args.uk.excerpt.trim() };
    if (!uk.title) throw new ConvexError({ code: "TITLE_REQUIRED" as const });
    const en =
      args.en && args.en.title.trim()
        ? { ...args.en, title: args.en.title.trim(), excerpt: args.en.excerpt.trim() }
        : undefined;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(args.date)) throw new ConvexError({ code: "BAD_DATE" as const });
    if (args.images.length > MAX_POST_IMAGES || args.files.length > MAX_POST_FILES) {
      throw new ConvexError({ code: "TOO_MANY_ATTACHMENTS" as const });
    }

    const existing = args.id ? await ctx.db.get("posts", args.id) : null;
    if (args.id && existing === null) throw new ConvexError({ code: "NOT_FOUND" as const });

    const typedSlug = args.slug?.trim();
    if (typedSlug && !isValidSlug(typedSlug)) throw new ConvexError({ code: "BAD_SLUG" as const });
    const slug = await uniquePostSlug(ctx, typedSlug || existing?.slug || slugify(uk.title), args.id);

    const fields = {
      slug,
      category: args.category,
      date: args.date,
      uk,
      en,
      hasEn: en !== undefined,
      cover: args.cover,
      images: args.images,
      files: args.files,
      searchText: searchTextOf({ uk, en, slug }),
      updatedAt: Date.now(),
      updatedBy: user._id,
    };

    let id: Id<"posts">;
    if (existing) {
      id = existing._id;
      const publication = await resolvePublication(ctx, "posts", id, existing, args.publication);
      await ctx.db.patch("posts", id, { ...fields, ...publication });
    } else {
      id = await ctx.db.insert("posts", { ...fields, status: "draft" });
      const publication = await resolvePublication(ctx, "posts", id, null, args.publication);
      await ctx.db.patch("posts", id, publication);
    }
    await revalidate(ctx, "posts");
    return { id, slug };
  },
});

export const remove = mutation({
  args: { id: v.id("posts") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireEditor(ctx);
    const post = await ctx.db.get("posts", args.id);
    if (post === null) return null;
    if (post.publishJobId) await ctx.scheduler.cancel(post.publishJobId);
    await ctx.db.delete("posts", post._id);
    await revalidate(ctx, "posts");
    return null;
  },
});
