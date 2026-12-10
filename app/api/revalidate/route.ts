import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { contentTags, type ContentTag } from "@/lib/content-source";

/**
 * Called by Convex (convex/revalidate.ts) after content changes, including
 * scheduled publishing, so cached public pages refresh. Stale-while-revalidate
 * ("max"): the next visitor gets the cached page at once while a fresh one renders,
 * so no request waits on Convex, and a failed refresh leaves the old page up.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as { tags?: unknown } | null;
  const tags = Array.isArray(body?.tags)
    ? body.tags.filter((tag): tag is ContentTag => contentTags.includes(tag as ContentTag))
    : [];
  for (const tag of tags) revalidateTag(tag, "max");
  return NextResponse.json({ revalidated: tags });
}
