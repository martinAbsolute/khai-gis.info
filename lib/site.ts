import type { Locale } from "@/i18n/routing";

/** A string in every site language. Structured content keeps both side by side. */
export type Localized = Record<Locale, string>;

export function pick(value: Localized, locale: Locale): string {
  return value[locale];
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://khai-gis.info").replace(/\/$/, "");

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

type ExternalLink = { href: string; title: Localized; description: Localized };

/*
 * KhAI's own student services. The timetable lives on the student union's site
 * (profkomstud.khai.edu): /schedule/ opens the visitor's group and remembers it,
 * /schedule/department/407 lists every class this department teaches.
 */
const mentor: ExternalLink = {
  href: "https://mentor.khai.edu/",
  title: { uk: "Освітня онлайн-платформа Mentor", en: "Mentor learning platform" },
  description: {
    uk: "Дистанційні курси, матеріали та завдання ХАІ.",
    en: "KhAI's online courses, materials and assignments.",
  },
};

const groupSchedule: ExternalLink = {
  href: "https://profkomstud.khai.edu/schedule/",
  title: { uk: "Розклад занять", en: "Class timetable" },
  description: {
    uk: "Пари вашої групи на поточний тиждень.",
    en: "Your group's classes for the current week.",
  },
};

/** Header and mobile menu: the two services students open most. */
export const studentServices: ExternalLink[] = [groupSchedule, mentor];

/** The homepage block for current students: every service, with what it is for. */
export const studentServicesFull: ExternalLink[] = [
  groupSchedule,
  {
    href: "https://profkomstud.khai.edu/schedule/department/407",
    title: { uk: "Розклад кафедри 407", en: "Department 407 timetable" },
    description: {
      uk: "Усі дисципліни кафедри: викладачі, групи, тип занять.",
      en: "Every course the department teaches: lecturers, groups, class type.",
    },
  },
  {
    href: "https://profkomstud.khai.edu/schedule/timing",
    title: { uk: "Розклад дзвінків", en: "Class times" },
    description: {
      uk: "Час початку й кінця пар, чисельник чи знаменник.",
      en: "When each class starts and ends, and which week it is.",
    },
  },
  mentor,
];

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
