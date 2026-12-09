import type { Locale } from "@/i18n/routing";

/** A string in every site language. Structured content keeps both side by side. */
export type Localized = Record<Locale, string>;

export function pick(value: Localized, locale: Locale): string {
  return value[locale];
}

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://khai-gis.info"
).replace(/\/$/, "");

export const social = {
  instagram: { href: "https://www.instagram.com/khaigis/", handle: "@khaigis" },
  facebook: { href: "https://www.facebook.com/gisKHAI/" },
  youtube: { href: "https://www.youtube.com/channel/UCgfZNxNYJhfUOsF13orovWQ/featured" },
} as const;

export const contact = {
  phones: [
    { display: "+380 (96) 727 53 77", tel: "+380967275377", messengers: true },
    { display: "+380 (68) 605 67 88", tel: "+380686056788", messengers: false },
  ],
  /** KhAI educational and laboratory building, 17 Vadyma Manka St. (formerly Chkalova St.) */
  coordinates: { lat: 50.0434059, lng: 36.289739 },
  street: { uk: "вул. Вадима Манька, 17", en: "17 Vadyma Manka St." } satisfies Localized,
  city: { uk: "Харків", en: "Kharkiv" } satisfies Localized,
  postalCode: "61070",
  /** Where to find people inside the building. */
  rooms: [
    { number: "208", label: { uk: "Викладацька", en: "Faculty office" } satisfies Localized },
    { number: "307", label: { uk: "Кабінет завідувача", en: "Head of department" } satisfies Localized },
    { number: "301", label: { uk: "Центр ГІС", en: "GIS Centre" } satisfies Localized },
  ],
} as const;

/** Chat links for a phone number in international format (+380…). */
export function messengerLinks(tel: string) {
  const digits = tel.replace(/\D/g, "");
  return [
    { name: "telegram", label: "Telegram", href: `https://t.me/+${digits}`, color: "#26A5E4" },
    { name: "viber", label: "Viber", href: `viber://chat?number=%2B${digits}`, color: "#7360F2" },
    { name: "whatsapp", label: "WhatsApp", href: `https://wa.me/${digits}`, color: "#25D366" },
  ] as const;
}

export const studentProjects: Array<{ href: string; title: Localized }> = [
  {
    href: "https://heisdejavu.github.io/Kahovske_resoir_geo/index.html",
    title: {
      uk: "Геопортал моніторингу самозаліснених ділянок",
      en: "Self-forested areas monitoring geoportal",
    },
  },
  {
    href: "https://denissh02.github.io/Diploma_Saul-Hoze/",
    title: {
      uk: "Геопортал моніторингу лісовтрат Харківської області",
      en: "Kharkiv region forest loss monitoring geoportal",
    },
  },
];
