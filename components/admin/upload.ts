"use client";

import { upload } from "@vercel/blob/client";
import { slugify } from "@/convex/lib/slug";
import { uploadKinds, type UploadFolder, type UploadKind } from "@/lib/uploads";

export type UploadedFile = {
  url: string;
  pathname: string;
  width?: number;
  height?: number;
  size: number;
  contentType: string;
  originalName: string;
};

/** Photos larger than this on the long side are scaled down before upload. */
const MAX_IMAGE_SIDE = 2560;

async function prepareImage(file: File): Promise<{ file: File; width?: number; height?: number }> {
  if (file.type === "image/gif" || typeof createImageBitmap !== "function") return { file };
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return { file };
  }
  const { width, height } = bitmap;
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(width, height));
  if (scale === 1) {
    bitmap.close();
    return { file, width, height };
  }
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const type = file.type === "image/png" ? "image/png" : "image/jpeg";
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.88));
  if (!blob) return { file, width, height };
  const name = file.name.replace(/\.[^.]+$/, type === "image/png" ? ".png" : ".jpg");
  return { file: new File([blob], name, { type }), width: w, height: h };
}

export class UploadError extends Error {}

/** Upload one file straight to Vercel Blob (the route only authorises it). */
export async function uploadFile(
  input: File,
  { folder, kind, onProgress }: { folder: UploadFolder; kind: UploadKind; onProgress?: (percent: number) => void },
): Promise<UploadedFile> {
  const rules = uploadKinds[kind];
  if (!(rules.contentTypes as readonly string[]).includes(input.type)) {
    throw new UploadError(`Файл «${input.name}» має непідтримуваний формат.`);
  }
  const prepared = kind === "image" ? await prepareImage(input) : { file: input };
  if (prepared.file.size > rules.maxBytes) {
    throw new UploadError(`Файл «${input.name}» завеликий (до ${Math.round(rules.maxBytes / 1024 / 1024)} МБ).`);
  }
  const ext = prepared.file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const base = slugify(prepared.file.name.replace(/\.[^.]+$/, "")).slice(0, 60) || "file";
  const blob = await upload(`${folder}/${base}.${ext}`, prepared.file, {
    access: "public",
    handleUploadUrl: "/api/upload",
    clientPayload: kind,
    multipart: prepared.file.size > 8 * 1024 * 1024,
    onUploadProgress: ({ percentage }) => onProgress?.(percentage),
  });
  return {
    url: blob.url,
    pathname: blob.pathname,
    width: "width" in prepared ? prepared.width : undefined,
    height: "height" in prepared ? prepared.height : undefined,
    size: prepared.file.size,
    contentType: prepared.file.type,
    originalName: input.name,
  };
}

/** Pick only the fields stored as `media` in Convex. */
export function toMedia(file: UploadedFile) {
  return { url: file.url, pathname: file.pathname, width: file.width, height: file.height };
}
