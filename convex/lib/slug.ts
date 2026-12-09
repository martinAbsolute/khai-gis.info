/**
 * URL slugs from Ukrainian (or English) titles, using the official Ukrainian
 * Latin transliteration (Cabinet of Ministers resolution No. 55, 2010).
 * Shared by Convex functions and the admin UI (for the live preview).
 */

const map: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "h",
  ґ: "g",
  д: "d",
  е: "e",
  є: "ie",
  ж: "zh",
  з: "z",
  и: "y",
  і: "i",
  ї: "i",
  й: "i",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ь: "",
  ю: "iu",
  я: "ia",
  "'": "",
  "’": "",
  ʼ: "",
  // Russian letters that turn up in some titles.
  ё: "e",
  ы: "y",
  э: "e",
  ъ: "",
};

/** At the start of a word these letters have their own spelling. */
const initial: Record<string, string> = { є: "ye", ї: "yi", й: "y", ю: "yu", я: "ya" };

export const MAX_SLUG_LENGTH = 80;

export function slugify(text: string): string {
  const lower = text.toLowerCase().normalize("NFC").replace(/зг/g, "zgh");
  let out = "";
  for (let i = 0; i < lower.length; i++) {
    const ch = lower[i];
    const atWordStart = i === 0 || !/\p{L}/u.test(lower[i - 1]);
    if (atWordStart && initial[ch]) out += initial[ch];
    else if (ch in map) out += map[ch];
    else out += ch;
  }
  const slug = out
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length <= MAX_SLUG_LENGTH) return slug;
  return slug.slice(0, MAX_SLUG_LENGTH).replace(/-[^-]*$/, "") || slug.slice(0, MAX_SLUG_LENGTH);
}

/** Whether a slug typed by an editor is acceptable as is. */
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 160;
}
