/**
 * Ukrainian phone numbers: +380 and nine national digits, shown as
 * "+380 (XX) XXX XX XX" — the same shape for mobiles (+380 (96) …) and
 * Kharkiv landlines (+380 (57) …).
 */

export const UA_PREFIX = "+380";

/** The nine national digits, from whatever the person typed or pasted. */
export function uaNationalDigits(input: string): string {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("380")) digits = digits.slice(3);
  else if (digits.startsWith("80")) digits = digits.slice(2); // old "8 0XX" trunk prefix
  // National numbers never start with 0: "0XX …", or a 0 typed after +380 out of habit.
  if (digits.startsWith("0")) digits = digits.slice(1);
  return digits.slice(0, 9);
}

/**
 * Formats as the person types. Separators are only added once a digit
 * follows them, so Backspace never gets stuck on a ")" or a space.
 */
export function formatUaPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (!digits) return input.trim().startsWith("+") ? "+" : "";
  // Still typing the country code: "+3", "+38".
  if (digits.length < 3 && "380".startsWith(digits)) return `+${digits}`;

  const national = uaNationalDigits(input);
  const code = national.slice(0, 2);
  const groups = [national.slice(2, 5), national.slice(5, 7), national.slice(7, 9)].filter(Boolean);

  let out = UA_PREFIX;
  if (code) out += ` (${code}`;
  if (groups.length > 0) out += `) ${groups.join(" ")}`;
  return out;
}

/** A complete Ukrainian number: nine national digits, no 0/1/2 leading digit. */
export function isValidUaPhone(input: string): boolean {
  return /^[3-9]\d{8}$/.test(uaNationalDigits(input));
}

/** Where the caret belongs in `formatted` after `digitsBefore` digits. */
export function caretAfterDigits(formatted: string, digitsBefore: number): number {
  if (digitsBefore <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i])) seen++;
    if (seen === digitsBefore) return i + 1;
  }
  return formatted.length;
}
