/**
 * Who gets the site's contact-form and call-back emails. These are the six
 * addresses the old site's send_mail.php mailed, plus the current maintainers.
 * Set CONTACT_RECIPIENTS (comma-separated) to override without a code change.
 */
const defaultRecipients = [
  "recipient1@example.com",
  "recipient2@example.com",
  "recipient3@example.com",
  "recipient4@example.com",
  "recipient5@example.com",
  "recipient6@example.com",
  "recipient7@example.com",
];

export function mailRecipients(): string[] {
  const fromEnv = process.env.CONTACT_RECIPIENTS?.split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  return fromEnv?.length ? fromEnv : defaultRecipients;
}

/** Must be an address on a domain verified in Resend. */
export function mailFrom(): string {
  return process.env.RESEND_FROM || "Сайт кафедри 407 ХАІ <noreply@khai-gis.info>";
}
