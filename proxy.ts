import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { convexAuthNextjsProxy, nextjsProxyRedirect } from "./lib/auth/nextjs";

const intlProxy = createMiddleware(routing);

/**
 * /admin: refresh the Convex Auth session up front, send signed-out visitors
 * to the sign-in page (remembering where they were going), and signed-in ones
 * away from it.
 */
const adminProxy = convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const { pathname, search } = request.nextUrl;
  const isLogin = pathname === "/admin/login";
  const signedIn = await isAuthenticated();
  if (!isLogin && !signedIn) {
    const next = pathname === "/admin" ? "" : `?next=${encodeURIComponent(pathname + search)}`;
    return nextjsProxyRedirect(request, `/admin/login${next}`);
  }
  if (isLogin && signedIn) return nextjsProxyRedirect(request, "/admin");
});

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return adminProxy(request);
  return intlProxy(request);
}

export const config = {
  // Everything except API routes, the Convex Auth routes (/auth/*, which set
  // their own cookies), Next and Vercel internals, and files with an
  // extension (images, PDFs, robots.txt, ...).
  matcher: "/((?!api|trpc|auth/|auth$|_next|_vercel|.*\\..*).*)",
};
