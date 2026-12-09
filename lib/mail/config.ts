/**
 * Who gets the site's contact-form and call-back emails: CONTACT_RECIPIENTS,
 * a comma-separated list set per environment in Vercel, so the list changes
 * without a code change (redeploy to apply). Empty when it is not set.
 */
export function mailRecipients(): string[] {
  return (process.env.CONTACT_RECIPIENTS ?? "")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
}

/** Must be an address on a domain verified in Resend. */
export function mailFrom(): string {
  return process.env.RESEND_FROM || "Сайт кафедри 407 ХАІ <noreply@khai-gis.info>";
}
