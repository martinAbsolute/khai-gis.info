import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/username-password";
import { ConvexError } from "convex/values";
import { components } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

/*
 * Account helpers shared by users.ts (the /admin UI) and cli.ts (run by hand).
 *
 * Passwords are set with the password component's `_internal_dangerous_setPassword`,
 * which replaces a user's password without proof. It is called only from
 * here: by an admin for an editor, or from the CLI.
 */

export async function usernameOf(ctx: QueryCtx | MutationCtx, userId: Id<"users">) {
  return await ctx.runQuery(components.authUsername.public.getUsername, { userId });
}

export async function findUserId(ctx: MutationCtx, username: string): Promise<Id<"users"> | null> {
  const id = await ctx.runQuery(components.authUsername.public.getUserIdByUsername, { username });
  return id as Id<"users"> | null;
}

/** Inserts a user with a username and password, or throws a ConvexError with the reason. */
export async function insertAccount(
  ctx: MutationCtx,
  args: { username: string; password: string; notes?: string; role: "admin" | "editor"; createdBy?: Id<"users"> },
): Promise<Id<"users">> {
  const notes = args.notes?.trim() || undefined;
  const userId = await ctx.db.insert("users", { role: args.role, notes, createdBy: args.createdBy });
  const named = await ctx.runMutation(components.authUsername.public.setUsername, {
    userId,
    username: args.username,
  });
  // Throwing rolls back the whole mutation, including the insert above.
  if (!named.success) throw new ConvexError({ code: "USERNAME" as const, ...named.userError });
  await setPasswordOrThrow(ctx, userId, args.password);
  return userId;
}

export async function setPasswordOrThrow(ctx: MutationCtx, userId: Id<"users">, password: string) {
  const result = await ctx.runMutation(components.authPassword.public._internal_dangerous_setPassword, {
    userId,
    password,
    minimumLength: DEFAULT_MIN_PASSWORD_LENGTH,
  });
  if (!result.success) throw new ConvexError({ code: "PASSWORD" as const, ...result.userError });
}

export async function revokeAllSessions(ctx: MutationCtx, userId: Id<"users">) {
  const sessions = await ctx.runQuery(components.auth.public.listSessions, { userId });
  if (sessions.length > 0) {
    await ctx.runMutation(components.auth.public.revokeSessions, {
      sessionIds: sessions.map((s) => s.sessionId),
    });
  }
}

/** Sign the account out everywhere, free its username and delete it. */
export async function deleteAccount(ctx: MutationCtx, userId: Id<"users">) {
  await revokeAllSessions(ctx, userId);
  await ctx.runMutation(components.authUsername.public.deleteUsername, { userId });
  // A random password makes the orphaned hash useless even if the id were reused.
  await setPasswordOrThrow(ctx, userId, crypto.randomUUID() + crypto.randomUUID());
  await ctx.db.delete("users", userId);
}
