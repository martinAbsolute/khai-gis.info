import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { ogImageSize, seoPages, type SeoPage } from "@/lib/seo";

/*
 * Share cards for social networks and messengers, one per page and language:
 * /og/uk/admissions.png, /og/en/contact.png, ... Prerendered at build time.
 * The hero terrain photo, darkened, with the white logo, a green bar and the
 * page title in Montserrat Black, as on the site.
 */

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    Object.keys(seoPages).map((page) => ({ locale, file: `${page}.png` })),
  );
}

const fontDir = join(process.cwd(), "node_modules/@fontsource/montserrat/files");
const publicDir = join(process.cwd(), "public");

async function dataUrl(path: string, type: string) {
  return `data:${type};base64,${(await readFile(join(publicDir, path))).toString("base64")}`;
}

async function assets() {
  const [black, bold, latinBlack, latinBold, hero, logo] = await Promise.all([
    readFile(join(fontDir, "montserrat-cyrillic-900-normal.woff")),
    readFile(join(fontDir, "montserrat-cyrillic-700-normal.woff")),
    readFile(join(fontDir, "montserrat-latin-900-normal.woff")),
    readFile(join(fontDir, "montserrat-latin-700-normal.woff")),
    dataUrl("images/home/hero.jpg", "image/jpeg"),
    dataUrl("images/brand/logo-white.png", "image/png"),
  ]);
  return { black, bold, latinBlack, latinBold, hero, logo };
}

export async function GET(_request: Request, { params }: RouteContext<"/og/[locale]/[file]">) {
  const { locale, file } = await params;
  const page = file.replace(/\.png$/, "") as SeoPage;
  if (!hasLocale(routing.locales, locale) || !file.endsWith(".png") || !(page in seoPages)) {
    return new Response("Not found", { status: 404 });
  }

  const t = await getTranslations({ locale, namespace: "Seo" });
  const th = await getTranslations({ locale, namespace: "Home" });
  const tc = await getTranslations({ locale, namespace: "Common" });
  const { black, bold, latinBlack, latinBold, hero, logo } = await assets();

  // The home card carries the department's full name; other pages their own title.
  const title = page === "home" ? th("heroTitle") : t(`${page}.title`);
  const eyebrow = page === "home" ? tc("university") : tc("department");

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", position: "relative", background: "#222222" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> */}
        <img
          src={hero}
          alt=""
          width={1200}
          height={675}
          style={{ position: "absolute", top: -22, left: 0, width: 1200, height: 675, objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: "flex",
            backgroundImage: "linear-gradient(90deg, rgba(17,17,17,0.94) 0%, rgba(17,17,17,0.82) 60%, rgba(17,17,17,0.45) 100%)",
          }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "56px 72px",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> */}
          <img src={logo} alt="" width={139} height={100} style={{ width: 139, height: 100 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 940 }}>
            <div style={{ display: "flex", width: 64, height: 8, background: "#4caf50" }} />
            <div
              style={{
                display: "flex",
                fontFamily: "Montserrat, MontserratCyrillic",
                fontWeight: 700,
                fontSize: 24,
                letterSpacing: 2,
                textTransform: "uppercase",
                color: "#4caf50",
              }}
            >
              {eyebrow}
            </div>
            <div
              style={{
                display: "flex",
                fontFamily: "Montserrat, MontserratCyrillic",
                fontWeight: 900,
                fontSize: title.length > 48 ? 54 : 66,
                lineHeight: 1.08,
                textTransform: "uppercase",
                color: "#ffffff",
              }}
            >
              {title}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: "Montserrat, MontserratCyrillic",
              fontWeight: 700,
              fontSize: 24,
              color: "rgba(255,255,255,0.75)",
            }}
          >
            khai-gis.info
          </div>
        </div>
      </div>
    ),
    {
      ...ogImageSize,
      fonts: [
        { name: "Montserrat", data: latinBlack, weight: 900, style: "normal" },
        { name: "MontserratCyrillic", data: black, weight: 900, style: "normal" },
        { name: "Montserrat", data: latinBold, weight: 700, style: "normal" },
        { name: "MontserratCyrillic", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}
