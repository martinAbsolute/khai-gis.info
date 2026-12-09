import { internal } from "../_generated/api";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import type { PublicationInput, PublicationStatus } from "../model";
import type { ContentTag } from "../revalidate";

type Publishable = "posts" | "albums";

/**
 * Turn what the editor asked for into stored publication fields, scheduling
 * (or cancelling) the job that publishes a scheduled item on time.
 */
export async function resolvePublication(
  ctx: MutationCtx,
  table: Publishable,
  id: Id<Publishable>,
  existing: Pick<Doc<Publishable>, "status" | "publishAt" | "publishJobId"> | null,
  input: PublicationInput,
): Promise<{
  status: PublicationStatus;
  publishAt: number | undefined;
  publishJobId: Id<"_scheduled_functions"> | undefined;
}> {
  if (existing?.publishJobId) await ctx.scheduler.cancel(existing.publishJobId);
  const now = Date.now();

  if (input.status === "scheduled" && input.publishAt > now) {
    const publishJobId = await ctx.scheduler.runAt(input.publishAt, internal.publishing.publishDue, {
      table,
      id,
    });
    return { status: "scheduled", publishAt: input.publishAt, publishJobId };
  }
  if (input.status === "draft") return { status: "draft", publishAt: undefined, publishJobId: undefined };

  // Published now (or scheduled for a time that has passed). Keep the original
  // publish time when an already published item is re-saved.
  const publishAt = existing?.status === "published" && existing.publishAt ? existing.publishAt : now;
  return { status: "published", publishAt, publishJobId: undefined };
}

export async function revalidate(ctx: MutationCtx, ...tags: ContentTag[]) {
  await ctx.scheduler.runAfter(0, internal.revalidate.notify, { tags });
}
