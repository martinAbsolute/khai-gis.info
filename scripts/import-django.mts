/**
 * Import the old Django site (khai-gis.info-old) into Convex.
 *
 *   node scripts/import-django.mts <dump.sql> <public_html dir> [--dry]
 *   npx convex import --table importRows --replace .import/rows.jsonl   (add --prod for production)
 *   npx convex run importer:start                                       (add --prod)
 *
 * Reads posts, gallery and museum rows from the MySQL dump, uploads the media
 * they use to Vercel Blob (originals rather than Django's -thumb/-banner
 * copies, scaled down to 2560 px), converts post bodies from HTML to Tiptap
 * JSON, and writes one staging row per item to .import/rows.jsonl. Uploads are
 * remembered in .import/uploads.json, so a re-run uploads nothing twice.
 * --dry parses and reports without uploading or writing rows.
 *
 * Needs BLOB_READ_WRITE_TOKEN (read from .env.local).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { put } from "@vercel/blob";
import { generateJSON } from "@tiptap/html/server";
import { richTextExtensions } from "../lib/rich-text.ts";
import { staff } from "../lib/content/home.ts";

const [dumpPath, publicHtml] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const dry = process.argv.includes("--dry");
if (!dumpPath || !publicHtml) {
  console.error("Usage: node scripts/import-django.mts <dump.sql> <public_html dir> [--dry]");
  process.exit(1);
}

const outDir = path.resolve(".import");
mkdirSync(outDir, { recursive: true });
const uploadsPath = path.join(outDir, "uploads.json");

// ------------------------------------------------------------------ env

for (const line of existsSync(".env.local") ? readFileSync(".env.local", "utf8").split(/\r?\n/) : []) {
  const m = /^([A-Z0-9_]+)=(.*)$/.exec(line);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
}
const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!dry && !token) throw new Error("BLOB_READ_WRITE_TOKEN is not set");

// sharp ships with Next.js; borrow it from there.
const require = createRequire(require_resolve_next());
function require_resolve_next() {
  return createRequire(import.meta.url).resolve("next/package.json");
}
type SharpImage = {
  rotate(): SharpImage;
  metadata(): Promise<{ width?: number; height?: number; autoOrient?: { width: number; height: number } }>;
  resize(options: { width: number; height: number; fit: "inside" }): SharpImage;
  png(): SharpImage;
  jpeg(options: { quality: number; mozjpeg: boolean }): SharpImage;
  toBuffer(options: { resolveWithObject: true }): Promise<{ data: Buffer; info: { width: number; height: number } }>;
};
const sharp = require("sharp") as (input: Buffer, options?: { failOn?: "none" }) => SharpImage;

// ------------------------------------------------------------------ SQL

type Value = string | number | null;
type Row = Record<string, Value>;

/** Every row of `INSERT INTO \`table\` (...) VALUES (...), (...);` statements in a MySQL dump. */
function parseInserts(sql: string, table: string): Row[] {
  const rows: Row[] = [];
  const marker = `INSERT INTO \`${table}\` (`;
  let at = sql.indexOf(marker);
  while (at !== -1) {
    let i = at + marker.length;
    const colsEnd = sql.indexOf(")", i);
    const cols = sql
      .slice(i, colsEnd)
      .split(",")
      .map((c) => c.trim().replace(/`/g, ""));
    i = sql.indexOf("VALUES", colsEnd) + "VALUES".length;
    // Tuples until the terminating semicolon.
    for (;;) {
      while (/\s|,/.test(sql[i])) i++;
      if (sql[i] === ";") break;
      if (sql[i] !== "(") throw new Error(`Unexpected ${sql.slice(i, i + 20)} in ${table}`);
      i++;
      const values: Value[] = [];
      for (;;) {
        while (sql[i] === " ") i++;
        if (sql[i] === "'") {
          let s = "";
          i++;
          for (;;) {
            const ch = sql[i];
            if (ch === "\\") {
              const n = sql[i + 1];
              s += n === "n" ? "\n" : n === "r" ? "\r" : n === "t" ? "\t" : n === "0" ? "\0" : n;
              i += 2;
            } else if (ch === "'" && sql[i + 1] === "'") {
              s += "'";
              i += 2;
            } else if (ch === "'") {
              i++;
              break;
            } else {
              s += ch;
              i++;
            }
          }
          values.push(s);
        } else {
          let j = i;
          while (sql[j] !== "," && sql[j] !== ")") j++;
          const raw = sql.slice(i, j).trim();
          values.push(raw === "NULL" ? null : Number(raw));
          i = j;
        }
        while (sql[i] === " ") i++;
        if (sql[i] === ",") {
          i++;
          continue;
        }
        if (sql[i] === ")") {
          i++;
          break;
        }
        throw new Error(`Bad tuple in ${table} near ${sql.slice(i - 20, i + 20)}`);
      }
      rows.push(Object.fromEntries(cols.map((c, k) => [c, values[k]])));
    }
    at = sql.indexOf(marker, i);
  }
  return rows;
}

const sql = readFileSync(dumpPath, "utf8");
const table = (name: string) => parseInserts(sql, name);
const posts = table("blog_posts");
const postImages = table("blog_postimage");
const postFiles = table("blog_postfile");
const categories = table("blog_gallerycategory");
const galleries = table("blog_gallery");
const galleryImages = table("blog_galleryimage");
const museums = table("blog_museum");
const museumImages = table("blog_museumimage");
console.log(
  `Parsed ${posts.length} posts, ${postImages.length} post images, ${postFiles.length} post files, ` +
    `${categories.length} categories, ${galleries.length} galleries (${galleryImages.length} photos), ` +
    `${museums.length} museums (${museumImages.length} exhibits)`,
);

// ------------------------------------------------------------------ media

type Uploaded = { url: string; pathname: string; width?: number; height?: number; size: number; contentType: string };
const uploads: Record<string, Uploaded> = existsSync(uploadsPath) ? JSON.parse(readFileSync(uploadsPath, "utf8")) : {};
const missing = new Set<string>();
const contentTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".rtf": "application/rtf",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".zip": "application/zip",
};
const MAX_SIDE = 2560;

/** The file on disk for a /media path: the original when Django kept a resized copy's name. */
function localFile(mediaPath: string): string | null {
  const clean = decodeURIComponent(mediaPath.replace(/^\/?media\//, "").replace(/^\//, ""));
  const ext = path.extname(clean);
  const base = clean.slice(0, -ext.length);
  const original = base.replace(/(-(thumb|bigthumb|banner))+$/, "");
  for (const candidate of [`${original}${ext}`, clean]) {
    const file = path.join(publicHtml, "media", candidate);
    if (existsSync(file)) return file;
  }
  return null;
}

let uploadedCount = 0;
async function upload(
  mediaPath: string,
  folder: "posts" | "galleries" | "museums" | "files",
): Promise<Uploaded | null> {
  const file = localFile(mediaPath);
  if (!file) {
    missing.add(mediaPath);
    return null;
  }
  const key = path.relative(publicHtml, file).replace(/\\/g, "/");
  if (uploads[key]) return uploads[key];
  const ext = path.extname(file).toLowerCase();
  const contentType = contentTypes[ext] ?? "application/octet-stream";
  let body: Buffer = readFileSync(file);
  let width: number | undefined;
  let height: number | undefined;
  if (contentType.startsWith("image/") && ext !== ".gif") {
    // A few old uploads are truncated; read what is there rather than fail.
    const image = sharp(body, { failOn: "none" }).rotate();
    const meta = await image.metadata();
    width = meta.autoOrient?.width ?? meta.width;
    height = meta.autoOrient?.height ?? meta.height;
    if (width && height && Math.max(width, height) > MAX_SIDE) {
      try {
        const resized = image.resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside" });
        const { data, info } = await (
          ext === ".png" ? resized.png() : resized.jpeg({ quality: 82, mozjpeg: true })
        ).toBuffer({
          resolveWithObject: true,
        });
        body = data;
        width = info.width;
        height = info.height;
      } catch (error) {
        console.warn(`  kept ${mediaPath} at full size: ${(error as Error).message}`);
      }
    }
  }
  if (dry) return { url: `dry://${key}`, pathname: key, width, height, size: body.length, contentType };
  const name = path.basename(file).replace(/[^\w.-]+/g, "-");
  const blob = await put(`${folder}/${name}`, body, {
    access: "public",
    addRandomSuffix: true,
    contentType,
    cacheControlMaxAge: 60 * 60 * 24 * 365,
    token,
  });
  const result = { url: blob.url, pathname: blob.pathname, width, height, size: body.length, contentType };
  uploads[key] = result;
  if (++uploadedCount % 25 === 0) {
    writeFileSync(uploadsPath, JSON.stringify(uploads, null, 1));
    console.log(`  uploaded ${uploadedCount}`);
  }
  return result;
}

/** Run tasks a few at a time, keeping order. */
async function pool<T, R>(items: T[], size: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

const toMedia = (u: Uploaded) => ({
  url: u.url,
  pathname: u.pathname,
  ...(u.width ? { width: u.width } : {}),
  ...(u.height ? { height: u.height } : {}),
});

// ------------------------------------------------------------------ HTML → Tiptap

const decodeEntities = (s: string) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&laquo;/g, "«")
    .replace(/&raquo;/g, "»")
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/&rsquo;/g, "’")
    .replace(/&lsquo;/g, "‘")
    .replace(/&ldquo;/g, "“")
    .replace(/&rdquo;/g, "”")
    .replace(/&hellip;/g, "…")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&");

const plainText = (html: string | null | undefined) =>
  decodeEntities((html ?? "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();

const mediaUrl = /(?:https?:\/\/(?:www\.)?khai-gis\.info)?\/media\/([^"'\s)]+)/g;

async function convertBody(html: string | null | undefined): Promise<string> {
  let source = (html ?? "").trim();
  // Point /media links and images at their Blob copies.
  const found = [...new Set([...source.matchAll(mediaUrl)].map((m) => m[1]))];
  const replacements = new Map<string, string>();
  for (const rel of found) {
    const isImage = /\.(jpe?g|png|gif|webp)$/i.test(rel);
    const uploaded = await upload(rel, isImage ? "posts" : "files");
    if (uploaded) replacements.set(rel, uploaded.url);
  }
  source = source.replace(mediaUrl, (whole, rel: string) => replacements.get(rel) ?? whole);
  // YouTube iframes become the editor's YouTube node.
  source = source.replace(/<iframe[^>]+src="([^"]*youtu[^"]*)"[^>]*>\s*<\/iframe>/gi, (_, src: string) => {
    const url = src.startsWith("//") ? `https:${src}` : src;
    return `<div data-youtube-video><iframe src="${url}"></iframe></div>`;
  });
  // Old editors left empty paragraphs for spacing.
  source = source.replace(/<p>(\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "");
  const doc = generateJSON(source || "<p></p>", richTextExtensions);
  return JSON.stringify(doc);
}

// ------------------------------------------------------------------ rows

const categoryOf: Record<string, "events" | "international" | "articles" | "studentLife"> = {
  ПОДІЇ: "events",
  "МІЖНАРОДНІ ЗВ'ЯЗКИ": "international",
  "МІЖНАРОДНІ ЗВʼЯЗКИ": "international",
  СТАТТІ: "articles",
  "СТУДЕНТСЬКЕ ЖИТТЯ": "studentLife",
};
const unknownCategories = new Set<string>();
const dayOf = (value: Value, fallback = "2019-01-01") =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : fallback;
const str = (value: Value) => (typeof value === "string" ? value.trim() : "");
const localized = (uk: string) => (uk ? { uk } : undefined);

type StagingRow = { kind: string; legacyId: number; data: unknown };
const rows: StagingRow[] = [];

/** English titles, tidied Ukrainian ones and corrected dates, by old id (scripts/import-django.overrides.json). */
type Overrides = Record<"category" | "gallery" | "museum", Record<string, { uk?: string; en?: string; date?: string }>>;
const overrides = JSON.parse(
  readFileSync(new URL("./import-django.overrides.json", import.meta.url), "utf8"),
) as Overrides;
const titleOf = (kind: keyof Overrides, id: number, uk: string) => {
  const override = overrides[kind][String(id)];
  return { uk: override?.uk ?? uk, ...(override?.en ? { en: override.en } : {}) };
};

const categoryOrder = [...categories].sort((a, b) => Number(a.id) - Number(b.id));
for (const [order, c] of categoryOrder.entries()) {
  rows.push({
    kind: "category",
    legacyId: Number(c.id),
    data: { name: titleOf("category", Number(c.id), str(c.name)), order },
  });
}

console.log("Posts…");
for (const p of [...posts].sort((a, b) => Number(a.id) - Number(b.id))) {
  const id = Number(p.id);
  const categoryKey = str(p.category).toUpperCase();
  const category = categoryOf[categoryKey] ?? categoryOf[categoryKey.replace(/['’]/g, "ʼ")];
  if (!category) unknownCategories.add(str(p.category));
  const title = plainText(str(p.title)) || str(p.slug);
  const uk = { title, excerpt: plainText(str(p.abstract)), body: await convertBody(str(p.body)) };
  const hasEn = Number(p.en) === 1 && str(p.entitle) !== "";
  const en = hasEn
    ? {
        title: plainText(str(p.entitle)),
        excerpt: plainText(str(p.enabstract)),
        body: await convertBody(str(p.enbody)),
      }
    : undefined;
  const coverUpload = str(p.newsfeed) ? await upload(str(p.newsfeed), "posts") : null;
  const images = (
    await pool(
      postImages.filter((i) => Number(i.posts_id) === id).sort((a, b) => Number(a.id) - Number(b.id)),
      4,
      async (i) => {
        const u = await upload(str(i.image), "posts");
        return u ? { ...toMedia(u), ...(str(i.description) ? { caption: { uk: str(i.description) } } : {}) } : null;
      },
    )
  ).filter((x) => x !== null);
  const files = (
    await pool(
      postFiles.filter((f) => Number(f.posts_id) === id).sort((a, b) => Number(a.id) - Number(b.id)),
      4,
      async (f) => {
        const u = await upload(str(f.filename), "files");
        if (!u) return null;
        const name = str(f.description) || path.basename(str(f.filename));
        return { url: u.url, pathname: u.pathname, name: { uk: name }, size: u.size, contentType: u.contentType };
      },
    )
  ).filter((x) => x !== null);
  rows.push({
    kind: "post",
    legacyId: id,
    data: {
      slug: str(p.slug),
      category: category ?? "events",
      date: dayOf(p.date),
      uk,
      ...(en ? { en } : {}),
      ...(coverUpload ? { cover: toMedia(coverUpload) } : {}),
      images,
      files,
    },
  });
}

async function albumRows(kind: "gallery" | "museum", albums: Row[], items: Row[], foreignKey: string) {
  console.log(kind === "gallery" ? "Galleries…" : "Museum…");
  for (const a of [...albums].sort((x, y) => Number(x.id) - Number(y.id))) {
    const id = Number(a.id);
    const own = items.filter((i) => Number(i[foreignKey]) === id).sort((x, y) => Number(x.id) - Number(y.id));
    const uploaded = await pool(own, 6, async (i) => {
      const u = await upload(str(i.image), kind === "gallery" ? "galleries" : "museums");
      if (!u) return null;
      return {
        legacyId: Number(i.id),
        image: toMedia(u),
        ...(localized(plainText(str(i.title))) ? { title: localized(plainText(str(i.title))) } : {}),
        ...(localized(str(i.description)) ? { description: localized(str(i.description)) } : {}),
      };
    });
    rows.push({
      kind,
      legacyId: id,
      data: {
        slug: str(a.slug),
        title: titleOf(kind, id, plainText(str(a.title))),
        date: overrides[kind][String(id)]?.date ?? dayOf(a.created_at),
        ...(kind === "gallery" && a.category_id !== null ? { categoryLegacyId: Number(a.category_id) } : {}),
        items: uploaded.filter((x) => x !== null),
      },
    });
  }
}
await albumRows("gallery", galleries, galleryImages, "gallery_id");
await albumRows("museum", museums, museumImages, "museum_id");

// The team that was hard-coded on the home page, with its photos in /public.
for (const [order, member] of staff.entries()) {
  rows.push({
    kind: "staff",
    legacyId: order,
    data: {
      name: member.name,
      ...(member.degree ? { degree: member.degree } : {}),
      role: member.role,
      photo: { url: member.photo },
      order,
    },
  });
}

writeFileSync(uploadsPath, JSON.stringify(uploads, null, 1));
if (!dry) writeFileSync(path.join(outDir, "rows.jsonl"), rows.map((r) => JSON.stringify(r)).join("\n") + "\n");

const count = (kind: string) => rows.filter((r) => r.kind === kind).length;
console.log(
  `${dry ? "Dry run: would write" : "Wrote .import/rows.jsonl:"} ${count("category")} categories, ${count("post")} posts ` +
    `(${rows.filter((r) => r.kind === "post" && (r.data as { en?: unknown }).en).length} with English), ` +
    `${count("gallery")} galleries, ${count("museum")} museums, ${count("staff")} staff. Uploaded ${uploadedCount} new files.`,
);
if (unknownCategories.size)
  console.warn(`Unknown categories (imported as events): ${[...unknownCategories].join(", ")}`);
if (missing.size) console.warn(`Missing media (${missing.size}):\n  ${[...missing].slice(0, 40).join("\n  ")}`);
