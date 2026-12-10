import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import { components } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { internalMutation, mutation, query, type MutationCtx } from "./_generated/server";
import { requireAdmin } from "./lib/access";
import { deleteAccount, insertAccount, revokeAllSessions, setPasswordOrThrow, usernameOf } from "./lib/accounts";

/*
 * Accounts. Every account is an editor; admins also manage accounts.
 *
 * - In /admin, admins create, annotate, reset and remove *editors* (below).
 * - Admins are created, deleted and promoted only by hand: see cli.ts.
 */

const role = v.union(v.literal("admin"), v.literal("editor"));

const userRow = v.object({
  _id: v.id("users"),
  _creationTime: v.number(),
  username: v.string(),
  role,
  notes: v.optional(v.string()),
  lastSignInAt: v.optional(v.number()),
  createdByUsername: v.optional(v.string()),
  isMe: v.boolean(),
});

// ---------------------------------------------------------------- auth callbacks

/** Called by the sign-up flow, which this app does not expose. */
export const createUser = internalMutation({
  args: { method: v.object({ name: v.literal("usernamePassword"), profile: v.object({}) }) },
  returns: v.id("users"),
  handler: async () => {
    throw new ConvexError({ code: "SIGN_UP_DISABLED" as const });
  },
});

export const onSignIn = internalMutation({
  args: {
    method: v.object({ name: v.literal("usernamePassword"), profile: v.object({}) }),
    userId: v.id("users"),
  },
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    const user = await ctx.db.get("users", userId);
    if (user === null) throw new ConvexError({ code: "ACCOUNT_REMOVED" as const });
    await ctx.db.patch("users", userId, { lastSignInAt: Date.now() });
    return null;
  },
});

// ---------------------------------------------------------------- helpers

/** The editor an admin acts on: must exist, must not be an admin, must not be the caller. */
async function editorTarget(ctx: MutationCtx, adminId: Id<"users">, userId: Id<"users">) {
  const target = await ctx.db.get("users", userId);
  if (target === null) throw new ConvexError({ code: "NOT_FOUND" as const });
  if (target._id === adminId) throw new ConvexError({ code: "NOT_SELF" as const });
  if (target.role === "admin") throw new ConvexError({ code: "ADMIN_TARGET" as const });
  return target;
}

// ---------------------------------------------------------------- queries

/** The signed-in account, or null. */
export const me = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({ _id: v.id("users"), username: v.string(), role, notes: v.optional(v.string()) }),
  ),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const user = await ctx.db.get("users", userId);
    if (user === null) return null;
    const username = (await usernameOf(ctx, userId)) ?? "";
    return { _id: user._id, username, role: user.role, notes: user.notes };
  },
});

/** All accounts, for the admin's Users screen. */
export const list = query({
  args: {},
  returns: v.array(userRow),
  handler: async (ctx) => {
    const admin = await requireAdmin(ctx);
    const users = await ctx.db.query("users").order("desc").take(500);
    const names = new Map<Id<"users">, string>();
    for (const user of users) names.set(user._id, (await usernameOf(ctx, user._id)) ?? "");
    const rows = [];
    for (const user of users) {
      let createdByUsername: string | undefined;
      if (user.createdBy)
        createdByUsername = names.get(user.createdBy) ?? (await usernameOf(ctx, user.createdBy)) ?? undefined;
      rows.push({
        _id: user._id,
        _creationTime: user._creationTime,
        username: names.get(user._id) ?? "",
        role: user.role,
        notes: user.notes,
        lastSignInAt: user.lastSignInAt,
        createdByUsername,
        isMe: user._id === admin._id,
      });
    }
    // Admins first, then by username.
    return rows.sort((a, b) =>
      a.role === b.role ? a.username.localeCompare(b.username, "uk") : a.role === "admin" ? -1 : 1,
    );
  },
});

// ---------------------------------------------------------------- admin mutations

export const createEditor = mutation({
  args: { username: v.string(), password: v.string(), notes: v.optional(v.string()) },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    return await insertAccount(ctx, { ...args, role: "editor", createdBy: admin._id });
  },
});

/** Notes are editable on every account (including admins and yourself); username only on editors. */
export const update = mutation({
  args: { userId: v.id("users"), notes: v.optional(v.string()), username: v.optional(v.string()) },
  returns: v.null(),
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    const target = await ctx.db.get("users", args.userId);
    if (target === null) throw new ConvexError({ code: "NOT_FOUND" as const });
    if (args.username !== undefined) {
      const current = await usernameOf(ctx, target._id);
      if (current !== args.username) {
        await editorTarget(ctx, admin._id, args.userId);
        const named = await ctx.runMutation(components.authUsername.public.setUsername, {
          userId: target._id,
          username: args.username,
        });
        if (!named.success) throw new ConvexError({ code: "USERNAME" as const, ...named.userError });
      }
    }
    await ctx.db.patch("users", target._id, { notes: args.notes?.trim() || undefined });
    return null;
  },
});

/** Set a new password for an editor and sign them out everywhere. */
export const resetPassword = mutation({
  args: { userId: v.id("users"), password: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    const target = await editorTarget(ctx, admin._id, args.userId);
    await setPasswordOrThrow(ctx, target._id, args.password);
    await revokeAllSessions(ctx, target._id);
    return null;
  },
});

/** Remove an editor: sign them out, free the username, delete the account. */
export const remove = mutation({
  args: { userId: v.id("users") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    const target = await editorTarget(ctx, admin._id, args.userId);
    await deleteAccount(ctx, target._id);
    return null;
  },
});
