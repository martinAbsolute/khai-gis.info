import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupUsernamePassword } from "@convex-dev/auth/methods/username-password/server";
import { components, internal } from "./_generated/api";

const auth = setupConvexAuth({ component: components.auth });
export const { signOut, refreshSession, isAuthenticated } = auth;

/*
 * Username + password. There is no public sign-up: `signUpWithUsernamePassword`
 * is deliberately not exported (so it is not a registered function and the
 * Next.js sign-in proxy refuses it). Accounts are created by admins in /admin
 * (users.createEditor) or from the CLI (users.createAdmin).
 */
export const { signInWithUsernamePassword, changePassword } = setupUsernamePassword(auth, {
  component: components.authPassword,
  usernameComponent: components.authUsername,
}).attachUserCallbacks({
  createUser: internal.users.createUser,
  onSignIn: internal.users.onSignIn,
});
