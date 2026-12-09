import type { MetadataRoute } from "next";

/** Web app manifest: name, colours and icons for "Add to home screen" and browser UI. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Кафедра 407 ХАІ: геоінформаційні технології та космічний моніторинг Землі",
    short_name: "ХАІ ГІС",
    description:
      "Кафедра 407 ХАІ в Харкові: геоінформаційні системи, геодезія та землеустрій, космічний моніторинг Землі.",
    lang: "uk",
    start_url: "/",
    scope: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#222222",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any", purpose: "any" },
      { src: "/icons/icon-192.png", type: "image/png", sizes: "192x192", purpose: "any" },
      { src: "/icons/icon-512.png", type: "image/png", sizes: "512x512", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", type: "image/png", sizes: "512x512", purpose: "maskable" },
    ],
  };
}
