import { setupConvexAuthServer } from "@convex-dev/auth/ssr";
import { api } from "@/convex/_generated/api";

/**
 * Convex Auth route handlers (mounted at /auth/signin, /auth/refresh,
 * /auth/signout). The `signIn` list is the proxy's whole API: there is no
 * sign-up, so only signing in is exposed.
 */
export const authServer = setupConvexAuthServer({
  convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL!,
  refreshSession: api.auth.refreshSession,
  signOut: api.auth.signOut,
  signIn: [api.auth.signInWithUsernamePassword],
  cookieOptions: { secure: process.env.NODE_ENV === "production" },
});
