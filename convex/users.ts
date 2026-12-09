import { getAuthUserId } from "@convex-dev/auth/server";
import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/username-password";
import { ConvexError, v } from "convex/values";
import { components } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { internalMutation, mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { requireAdmin } from "./lib/access";

/*
 * Accounts. Every account is an editor; admins also manage accounts.
 *
 * - Admins are created and promoted only from the CLI:
 *     npx convex run users:createAdmin '{"username":"…","password":"…","notes":"…"}'
 *     npx convex run users:setRole '{"username":"…","role":"admin"}'
 * - In /admin, admins create, annotate, reset and remove *editors*.
 *
 * Passwords are set with the password component's `_internal_dangerous_setPassword`,
 * which replaces a user's password without proof. It is called only from
 * here: by an admin for an editor, or from the CLI.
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

async function usernameOf(ctx: QueryCtx | MutationCtx, userId: Id<"users">) {
  return await ctx.runQuery(components.authUsername.public.getUsername, { userId });
}

async function findUserId(ctx: MutationCtx, username: string): Promise<Id<"users"> | null> {
  const id = await ctx.runQuery(components.authUsername.public.getUserIdByUsername, { username });
  return id as Id<"users"> | null;
}

/** Inserts a user with a username and password, or throws a ConvexError with the reason. */
async function insertAccount(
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

async function setPasswordOrThrow(ctx: MutationCtx, userId: Id<"users">, password: string) {
  const result = await ctx.runMutation(components.authPassword.public._internal_dangerous_setPassword, {
    userId,
    password,
    minimumLength: DEFAULT_MIN_PASSWORD_LENGTH,
  });
  if (!result.success) throw new ConvexError({ code: "PASSWORD" as const, ...result.userError });
}

async function revokeAllSessions(ctx: MutationCtx, userId: Id<"users">) {
  const sessions = await ctx.runQuery(components.auth.public.listSessions, { userId });
  if (sessions.length > 0) {
    await ctx.runMutation(components.auth.public.revokeSessions, {
      sessionIds: sessions.map((s) => s.sessionId),
    });
  }
}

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
    await revokeAllSessions(ctx, target._id);
    await ctx.runMutation(components.authUsername.public.deleteUsername, { userId: target._id });
    // A random password makes the orphaned hash useless even if the id were reused.
    await setPasswordOrThrow(ctx, target._id, crypto.randomUUID() + crypto.randomUUID());
    await ctx.db.delete("users", target._id);
    return null;
  },
});

// ---------------------------------------------------------------- CLI only

/** `npx convex run users:createAdmin '{"username":"…","password":"…","notes":"…"}'` */
export const createAdmin = internalMutation({
  args: { username: v.string(), password: v.string(), notes: v.optional(v.string()) },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    return await insertAccount(ctx, { ...args, role: "admin" });
  },
});

/** `npx convex run users:setRole '{"username":"…","role":"admin"}'` */
export const setRole = internalMutation({
  args: { username: v.string(), role },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await findUserId(ctx, args.username);
    if (userId === null) throw new ConvexError({ code: "NOT_FOUND" as const });
    await ctx.db.patch("users", userId, { role: args.role });
    return null;
  },
});

/** `npx convex run users:setPassword '{"username":"…","password":"…"}'` (any account, signs it out) */
export const setPassword = internalMutation({
  args: { username: v.string(), password: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await findUserId(ctx, args.username);
    if (userId === null) throw new ConvexError({ code: "NOT_FOUND" as const });
    await setPasswordOrThrow(ctx, userId, args.password);
    await revokeAllSessions(ctx, userId);
    return null;
  },
});
