/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as albums from "../albums.js";
import type * as auth from "../auth.js";
import type * as cli from "../cli.js";
import type * as dashboard from "../dashboard.js";
import type * as lib_access from "../lib/access.js";
import type * as lib_accounts from "../lib/accounts.js";
import type * as lib_preview from "../lib/preview.js";
import type * as lib_publishing from "../lib/publishing.js";
import type * as lib_slug from "../lib/slug.js";
import type * as model from "../model.js";
import type * as posts from "../posts.js";
import type * as publishing from "../publishing.js";
import type * as revalidate from "../revalidate.js";
import type * as staff from "../staff.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  albums: typeof albums;
  auth: typeof auth;
  cli: typeof cli;
  dashboard: typeof dashboard;
  "lib/access": typeof lib_access;
  "lib/accounts": typeof lib_accounts;
  "lib/preview": typeof lib_preview;
  "lib/publishing": typeof lib_publishing;
  "lib/slug": typeof lib_slug;
  model: typeof model;
  posts: typeof posts;
  publishing: typeof publishing;
  revalidate: typeof revalidate;
  staff: typeof staff;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  auth: import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  authPassword: import("@convex-dev/auth/components/password/_generated/component.js").ComponentApi<"authPassword">;
  authUsername: import("@convex-dev/auth/components/username/_generated/component.js").ComponentApi<"authUsername">;
};
