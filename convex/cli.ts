import { ConvexError, v } from "convex/values";
import { internalMutation } from "./_generated/server";
import { deleteAccount, findUserId, insertAccount, revokeAllSessions, setPasswordOrThrow } from "./lib/accounts";

/*
 * RUN BY HAND ONLY. Nothing in the app calls these: they are internal, so the
 * site and its users can't reach them. Run them from the Convex CLI (or the
 * dashboard's "Run function"), adding --prod or --deployment preview/<branch>
 * for other deployments:
 *
 *   npx convex run cli:createAdmin '{"username":"…","password":"…","notes":"…"}'
 *   npx convex run cli:deleteAdmin '{"username":"…"}'
 *   npx convex run cli:setRole '{"username":"…","role":"admin"}'
 *   npx convex run cli:setPassword '{"username":"…","password":"…"}'
 *
 * Editors are managed by admins in /admin (users.ts).
 */

/** Create an admin account. */
export const createAdmin = internalMutation({
  args: { username: v.string(), password: v.string(), notes: v.optional(v.string()) },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    return await insertAccount(ctx, { ...args, role: "admin" });
  },
});

/** Delete an admin account: sign it out, free the username, delete it. Refuses the last admin. */
export const deleteAdmin = internalMutation({
  args: { username: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await findUserId(ctx, args.username);
    const target = userId === null ? null : await ctx.db.get("users", userId);
    if (target === null) throw new ConvexError({ code: "NOT_FOUND" as const });
    if (target.role !== "admin") throw new ConvexError({ code: "NOT_ADMIN" as const });
    const users = await ctx.db.query("users").take(500);
    if (!users.some((u) => u.role === "admin" && u._id !== target._id))
      throw new ConvexError({ code: "LAST_ADMIN" as const });
    await deleteAccount(ctx, target._id);
    return null;
  },
});

/** Make an account an admin or an editor. */
export const setRole = internalMutation({
  args: { username: v.string(), role: v.union(v.literal("admin"), v.literal("editor")) },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await findUserId(ctx, args.username);
    if (userId === null) throw new ConvexError({ code: "NOT_FOUND" as const });
    await ctx.db.patch("users", userId, { role: args.role });
    return null;
  },
});

/** Set a new password on any account and sign it out everywhere. */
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
