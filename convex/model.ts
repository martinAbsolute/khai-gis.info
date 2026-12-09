import { v, type Infer } from "convex/values";

/*
 * Shared validators for the content tables. Every piece of visitor-facing text
 * is `{ uk, en? }`: Ukrainian is required, English optional. An item is shown
 * on the English site only when its English version exists (`hasEn`).
 */

export const locales = ["uk", "en"] as const;
export type ContentLocale = (typeof locales)[number];

/** A short text in both languages. */
export const localizedText = v.object({ uk: v.string(), en: v.optional(v.string()) });
export type LocalizedText = Infer<typeof localizedText>;

/** A file in Vercel Blob (or, for seeded content, a path under /public). */
export const media = v.object({
  url: v.string(),
  /** Blob pathname, for deleting the file later. Absent for /public files. */
  pathname: v.optional(v.string()),
  width: v.optional(v.number()),
  height: v.optional(v.number()),
});
export type Media = Infer<typeof media>;

export const publicationStatus = v.union(v.literal("draft"), v.literal("scheduled"), v.literal("published"));
export type PublicationStatus = Infer<typeof publicationStatus>;

/** What an editor asks for when saving: publish now, keep as draft, or publish later. */
export const publicationInput = v.union(
  v.object({ status: v.literal("draft") }),
  v.object({ status: v.literal("published") }),
  v.object({ status: v.literal("scheduled"), publishAt: v.number() }),
);
export type PublicationInput = Infer<typeof publicationInput>;

/** Fields every publishable document carries. */
export const publicationFields = {
  status: publicationStatus,
  /** When a scheduled item goes live; for published items, when it went live. */
  publishAt: v.optional(v.number()),
  /** The pending scheduled publish job, so a reschedule can cancel it. */
  publishJobId: v.optional(v.id("_scheduled_functions")),
};

export const newsCategory = v.union(
  v.literal("events"),
  v.literal("international"),
  v.literal("articles"),
  v.literal("studentLife"),
);
export type NewsCategory = Infer<typeof newsCategory>;

/** One language version of a post. `body` is Tiptap JSON, stored as a string. */
export const postTranslation = v.object({
  title: v.string(),
  excerpt: v.string(),
  body: v.string(),
});
export type PostTranslation = Infer<typeof postTranslation>;

export const postImage = v.object({
  ...media.fields,
  caption: v.optional(localizedText),
});

export const postFile = v.object({
  url: v.string(),
  pathname: v.optional(v.string()),
  name: localizedText,
  size: v.optional(v.number()),
  contentType: v.optional(v.string()),
});

export const albumKind = v.union(v.literal("gallery"), v.literal("museum"));
export type AlbumKind = Infer<typeof albumKind>;

/** Limits that keep the embedded arrays of a post small. */
export const MAX_POST_IMAGES = 60;
export const MAX_POST_FILES = 30;
export const MAX_ALBUM_ITEMS = 500;
