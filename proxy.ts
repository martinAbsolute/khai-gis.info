import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Everything except API routes, Next internals, Vercel internals, the editor
  // area and files with an extension (images, PDFs, robots.txt, ...).
  matcher: "/((?!api|trpc|_next|_vercel|admin|.*\\..*).*)",
};
