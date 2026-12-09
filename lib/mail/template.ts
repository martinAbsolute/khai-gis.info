/**
 * The notification email the department receives. Table layout and inline
 * styles so Gmail and Outlook render it the same; colours are the site's
 * theme tokens (app/globals.css): ink band, green title bar, blue heading.
 */

const colors = {
  ink: "#222222",
  brand: "#4caf50",
  brandBlue: "#449bc1",
  primary: "#2e8532",
  text: "#333333",
  muted: "#777777",
  border: "#e5e5e5",
  page: "#f2f2f2",
};

const fonts = "'Montserrat', 'Segoe UI', Arial, sans-serif";

export type MailRow = { label: string; value: string; href?: string; multiline?: boolean };

export type MailContent = {
  /** Small uppercase line above the heading, e.g. "Повідомлення з сайту". */
  kicker: string;
  heading: string;
  intro: string;
  rows: MailRow[];
  /** A short line under the details, e.g. what to do next. */
  note?: string;
  /** A call-to-action button. */
  action?: { label: string; href: string };
};

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function rowHtml({ label, value, href, multiline }: MailRow): string {
  const text = escapeHtml(value);
  const body = href
    ? `<a href="${escapeHtml(href)}" style="color:${colors.primary};text-decoration:none;font-weight:600;">${text}</a>`
    : multiline
      ? text.replace(/\r?\n/g, "<br>")
      : text;
  return `
    <tr>
      <td style="padding:12px 0;border-bottom:1px solid ${colors.border};">
        <div style="font-family:${fonts};font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${colors.muted};">${escapeHtml(label)}</div>
        <div style="padding-top:4px;font-size:15px;line-height:1.55;color:${colors.text};">${body}</div>
      </td>
    </tr>`;
}

export function renderMailHtml(content: MailContent): string {
  const { kicker, heading, intro, rows, note, action } = content;
  return `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background:${colors.page};">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(intro)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${colors.page};">
  <tr>
    <td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;">
        <tr>
          <td style="background:${colors.ink};padding:18px 28px;font-family:${fonts};font-size:13px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#ffffff;">
            Кафедра 407 <span style="color:${colors.brand};">ХАІ</span>
          </td>
        </tr>
        <tr>
          <td style="padding:32px 28px 8px;font-family:Arial, sans-serif;">
            <div style="font-family:${fonts};font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:${colors.muted};">${escapeHtml(kicker)}</div>
            <h1 style="margin:6px 0 0;font-family:${fonts};font-size:22px;line-height:1.25;font-weight:900;text-transform:uppercase;color:${colors.brandBlue};">${escapeHtml(heading)}</h1>
            <div style="width:40px;height:4px;margin:14px 0 18px;background:${colors.brand};font-size:0;line-height:0;">&nbsp;</div>
            <p style="margin:0 0 8px;font-size:15px;line-height:1.55;color:${colors.text};">${escapeHtml(intro)}</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-family:Arial, sans-serif;">
              ${rows.map(rowHtml).join("")}
            </table>
            ${
              action
                ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 4px;">
              <tr>
                <td style="background:${colors.primary};">
                  <a href="${escapeHtml(action.href)}" style="display:inline-block;padding:12px 24px;font-family:${fonts};font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#ffffff;text-decoration:none;">${escapeHtml(action.label)}</a>
                </td>
              </tr>
            </table>`
                : ""
            }
            ${note ? `<p style="margin:20px 0 0;font-size:13px;line-height:1.5;color:${colors.muted};">${escapeHtml(note)}</p>` : ""}
          </td>
        </tr>
        <tr>
          <td style="padding:24px 28px 28px;font-family:Arial, sans-serif;font-size:12px;line-height:1.5;color:${colors.muted};">
            Лист надіслано автоматично з сайту кафедри геоінформаційних технологій та космічного моніторингу Землі ХАІ.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

/** The plain-text part, for clients that do not show HTML and for spam filters. */
export function renderMailText(content: MailContent): string {
  const lines = [content.heading.toUpperCase(), "", content.intro, ""];
  for (const row of content.rows) lines.push(`${row.label}:`, row.value, "");
  if (content.action) lines.push(`${content.action.label}: ${content.action.href}`, "");
  if (content.note) lines.push(content.note, "");
  lines.push("—", "Лист надіслано автоматично з сайту кафедри 407 ХАІ.");
  return lines.join("\n");
}
