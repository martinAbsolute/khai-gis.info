import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

/**
 * Old Django URLs → new URLs. Old URLs were always locale-prefixed (/uk/..., /en/...);
 * Ukrainian is now unprefixed and English stays under /en.
 */
const legacyPaths: Array<[from: string, to: string]> = [
  ["/blog/international", "/news/international"],
  ["/blog/:slug", "/news/:slug"],
  ["/blog", "/news"],
  ["/abit", "/admissions"],
  ["/stud", "/education-quality"],
  ["/gisdayteaser", "/gis-day"],
  ["/library", "/"],
  ["/internationalprojects", "/"],
  ["/remotesensingdata", "/"],
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  trailingSlash: false,
  images: {
    // Uploads from /admin live in Vercel Blob (public store).
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  experimental: {
    globalNotFound: true,
  },
  async redirects() {
    // Old Django paths renamed. The /uk prefix itself is left to next-intl's
    // proxy, which strips it (Ukrainian is unprefixed) and remembers the choice.
    return legacyPaths
      .flatMap(([from, to]) =>
        ["", "/uk", "/en"].map((prefix) => ({
          source: `${prefix}${from}`,
          destination: `${prefix}${to === "/" ? "" : to}` || "/",
          permanent: true,
        })),
      )
      .concat([
        // Old static files (PDFs are linked from khai.edu and elsewhere).
        { source: "/static/blog/docs/:path*", destination: "/docs/:path*", permanent: true },
      ]);
  },
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/admin",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
