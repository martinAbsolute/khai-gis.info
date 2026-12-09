import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

/**
 * Permanent redirects from the previous site's main pages. Its URLs always had a locale
 * prefix (/uk/..., /en/...); Ukrainian is now unprefixed and English lives under /en.
 * Individual news posts are not redirected.
 */
const formerPages: Array<[from: string, to: string]> = [
  ["/abit", "/admissions"],
  ["/stud", "/education-quality"],
  ["/blog", "/news"],
  ["/blog/international", "/news/international"],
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
    // /uk/... goes straight to the unprefixed URL, in one hop.
    const locales = [
      { prefix: "", target: "" },
      { prefix: "/uk", target: "" },
      { prefix: "/en", target: "/en" },
    ];
    return formerPages
      .flatMap(([from, to]) =>
        locales.map(({ prefix, target }) => ({
          source: `${prefix}${from}`,
          destination: `${target}${to === "/" ? "" : to}` || "/",
          permanent: true,
        })),
      )
      .concat([
        // Former document URLs (PDFs are linked from khai.edu and elsewhere).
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
