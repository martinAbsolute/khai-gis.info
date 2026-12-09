import { getTranslations } from "next-intl/server";
import { faqs } from "@/lib/content/admissions";
import { getLatestPublishedPosts } from "@/lib/content-source";
import { absoluteUrl, seoPages, type SeoPage } from "@/lib/seo";
import { contact, messengerLinks, social } from "@/lib/site";

/*
 * /llms.txt (https://llmstxt.org): a plain-text summary of the site for AI assistants and
 * answer engines, built from the same messages and data as the pages. Prerendered.
 */

async function section(locale: "uk" | "en") {
  const ts = await getTranslations({ locale, namespace: "Seo" });
  const tc = await getTranslations({ locale, namespace: "Common" });
  const tm = await getTranslations({ locale, namespace: "Metadata" });
  const heading = locale === "uk" ? "Українською" : "In English";
  const pagesTitle = locale === "uk" ? "Сторінки" : "Pages";
  const faqTitle = locale === "uk" ? "Часті запитання про вступ" : "Admissions FAQ";
  const contactTitle = locale === "uk" ? "Контакти" : "Contact";
  const newsTitle = locale === "uk" ? "Останні новини" : "Latest news";

  const pages = (Object.keys(seoPages) as SeoPage[]).map(
    (page) => `- [${ts(`${page}.title`)}](${absoluteUrl(locale, seoPages[page])}): ${ts(`${page}.description`)}`,
  );
  const news = (await getLatestPublishedPosts(locale, 10)).map(
    (post) =>
      `- [${post.title}](${absoluteUrl(locale, `/news/${post.slug}`)}) (${post.date})${post.excerpt ? `: ${post.excerpt}` : ""}`,
  );
  const qa = faqs.map((faq) => `- ${faq.question[locale]}\n  ${faq.answer[locale]}`);
  const messengers = messengerLinks(contact.phones[0].tel)
    .map((m) => m.label)
    .join(", ");

  return [
    `## ${heading}`,
    "",
    `${tc("department")} (${tc("departmentShort")}), ${tc("university")}, ${tc("faculty")}.`,
    tm("description"),
    "",
    `### ${pagesTitle}`,
    ...pages,
    "",
    ...(news.length > 0 ? [`### ${newsTitle}`, ...news, ""] : []),
    `### ${faqTitle}`,
    ...qa,
    "",
    `### ${contactTitle}`,
    `- ${contact.street[locale]}, ${contact.city[locale]}, ${contact.postalCode}`,
    ...contact.rooms.map((room) => `- ${room.number}: ${room.label[locale]}`),
    ...contact.phones.map((p) => `- ${p.display}${p.messengers ? ` (${messengers})` : ""}`),
    `- Instagram: ${social.instagram.href}`,
    "",
  ].join("\n");
}

export async function GET() {
  const body = [
    "# KhAI GIS: Department 407, Kharkiv Aviation Institute",
    "",
    "> Department of Geoinformation Technologies and Space Monitoring of the Earth (Department 407) at the National Aerospace University “Kharkiv Aviation Institute” (KhAI), Kharkiv, Ukraine. Bachelor's, master's and PhD programs in geodesy and land management (G18) and Earth sciences / space monitoring of the Earth (E4). The site is in Ukrainian (default) and English (/en).",
    "",
    await section("uk"),
    await section("en"),
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
