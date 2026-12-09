import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import {
  albumKind,
  localizedText,
  media,
  newsCategory,
  postFile,
  postImage,
  postTranslation,
  publicationFields,
} from "./model";

export default defineSchema({
  /**
   * Everyone who can sign in to /admin. Usernames and password hashes live in
   * the Convex Auth components; this table holds only the app's own fields.
   */
  users: defineTable({
    role: v.union(v.literal("admin"), v.literal("editor")),
    /** Who this account belongs to, written by an admin. Never shown publicly. */
    notes: v.optional(v.string()),
    createdBy: v.optional(v.id("users")),
    lastSignInAt: v.optional(v.number()),
  }),

  posts: defineTable({
    slug: v.string(),
    category: newsCategory,
    /** Date shown on the post (YYYY-MM-DD); also the sort key. */
    date: v.string(),
    ...publicationFields,
    uk: postTranslation,
    en: v.optional(postTranslation),
    hasEn: v.boolean(),
    cover: v.optional(media),
    images: v.array(postImage),
    files: v.array(postFile),
    /** Lower-cased titles in both languages, for the admin search box. */
    searchText: v.string(),
    legacyId: v.optional(v.number()),
    updatedAt: v.number(),
    updatedBy: v.optional(v.id("users")),
  })
    .index("by_slug", ["slug"])
    .index("by_date", ["date"])
    .index("by_legacyId", ["legacyId"])
    .index("by_status_and_date", ["status", "date"])
    .index("by_status_and_category_and_date", ["status", "category", "date"])
    .index("by_status_and_hasEn_and_date", ["status", "hasEn", "date"])
    .index("by_status_and_hasEn_and_category_and_date", ["status", "hasEn", "category", "date"])
    .searchIndex("search_text", { searchField: "searchText", filterFields: ["status", "category"] }),

  galleryCategories: defineTable({
    name: localizedText,
    order: v.number(),
    legacyId: v.optional(v.number()),
  })
    .index("by_order", ["order"])
    .index("by_legacyId", ["legacyId"]),

  /** Photo galleries and museum collections: a titled, ordered set of pictures. */
  albums: defineTable({
    kind: albumKind,
    slug: v.string(),
    title: localizedText,
    description: v.optional(localizedText),
    /** Galleries only. */
    categoryId: v.optional(v.id("galleryCategories")),
    /** Date the album is filed under (YYYY-MM-DD); also the sort key. */
    date: v.string(),
    ...publicationFields,
    hasEn: v.boolean(),
    /** The chosen cover, or the first item's picture when none was chosen. */
    cover: v.optional(media),
    /** True when an editor picked the cover; otherwise it follows the first item. */
    customCover: v.optional(v.boolean()),
    itemCount: v.number(),
    searchText: v.string(),
    legacyId: v.optional(v.number()),
    updatedAt: v.number(),
    updatedBy: v.optional(v.id("users")),
  })
    .index("by_kind_and_slug", ["kind", "slug"])
    .index("by_kind_and_date", ["kind", "date"])
    .index("by_kind_and_legacyId", ["kind", "legacyId"])
    .index("by_kind_and_status_and_date", ["kind", "status", "date"])
    .index("by_kind_and_status_and_hasEn_and_date", ["kind", "status", "hasEn", "date"])
    .index("by_categoryId", ["categoryId"])
    .searchIndex("search_text", { searchField: "searchText", filterFields: ["kind", "status"] }),

  /** A photo in a gallery, or an exhibit in a museum. */
  albumItems: defineTable({
    albumId: v.id("albums"),
    order: v.number(),
    image: media,
    title: v.optional(localizedText),
    description: v.optional(localizedText),
    legacyId: v.optional(v.number()),
  }).index("by_albumId_and_order", ["albumId", "order"]),

  staff: defineTable({
    name: localizedText,
    degree: v.optional(localizedText),
    role: localizedText,
    photo: v.optional(media),
    order: v.number(),
    visible: v.boolean(),
    updatedAt: v.number(),
    updatedBy: v.optional(v.id("users")),
  })
    .index("by_order", ["order"])
    .index("by_visible_and_order", ["visible", "order"]),

  /**
   * Staging for the one-off import from the old Django site: rows land here
   * with `npx convex import --table importRows` and `importer:start` turns
   * them into posts, albums and staff (see scripts/import-django.mts).
   */
  importRows: defineTable({
    kind: v.union(
      v.literal("category"),
      v.literal("post"),
      v.literal("gallery"),
      v.literal("museum"),
      v.literal("staff"),
    ),
    legacyId: v.number(),
    data: v.any(),
  }).index("by_kind_and_legacyId", ["kind", "legacyId"]),
});
