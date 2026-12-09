"use server";

import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import { Resend } from "resend";
import { formatUaPhone, isValidUaPhone, uaNationalDigits } from "@/lib/phone";
import { mailFrom, mailRecipients } from "@/lib/mail/config";
import { rateLimit } from "@/lib/mail/rate-limit";
import { renderMailHtml, renderMailText, type MailContent } from "@/lib/mail/template";

/**
 * Server Actions behind the footer call-back field and the /contact form.
 * Both email the department through Resend (RESEND_API_KEY, set by the Vercel
 * Marketplace integration).
 */

export type FormField = "name" | "email" | "message" | "phone";

export type SendResult =
  { ok: true } | { ok: false; error: "invalid"; fields: FormField[] } | { ok: false; error: "rateLimited" | "failed" };

export type CallbackInput = {
  phone: string;
  /** Honeypot: a hidden field people never fill. */
  website?: string;
};

export type ContactInput = {
  name: string;
  email: string;
  subject?: string;
  audience?: string;
  message: string;
  website?: string;
  /** How long the form was on screen before sending, in ms. */
  elapsedMs?: number;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const audiences = ["applicant", "student", "university", "business", "other"] as const;
const MINUTE = 60_000;

const limits = {
  callback: { count: 3, windowMs: 10 * MINUTE },
  contact: { count: 5, windowMs: 10 * MINUTE },
  /** Resend's free plan allows 100 emails a day; stop short of it. */
  daily: { count: 90, windowMs: 24 * 60 * MINUTE },
};

/**
 * Faster than a person can write a message: almost certainly a bot. Only the
 * contact form is timed; a phone number can be autofilled and sent in a second.
 */
const MIN_CONTACT_FILL_MS = 3000;

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function clientIp(): Promise<string> {
  const list = await headers();
  return list.get("x-real-ip") || list.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

function looksAutomated(input: { website?: string; elapsedMs?: number }, minMs: number): boolean {
  if (input.website) return true;
  return typeof input.elapsedMs === "number" && input.elapsedMs < minMs;
}

function sentAt(): string {
  return new Intl.DateTimeFormat("uk-UA", {
    timeZone: "Europe/Kyiv",
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date());
}

function localeLabel(locale: string): string {
  return locale === "en" ? "англійська" : "українська";
}

async function deliver(
  kind: "callback" | "contact",
  mail: { subject: string; content: MailContent; replyTo?: string },
): Promise<SendResult> {
  const ip = await clientIp();
  const limit = limits[kind];
  if (!rateLimit(`${kind}:${ip}`, limit.count, limit.windowMs)) {
    return { ok: false, error: "rateLimited" };
  }
  if (!rateLimit("daily", limits.daily.count, limits.daily.windowMs)) {
    console.error(`[mail] daily cap of ${limits.daily.count} reached; ${kind} not sent`);
    return { ok: false, error: "failed" };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[mail] RESEND_API_KEY is not set; connect the Resend integration to this project");
    return { ok: false, error: "failed" };
  }
  const recipients = mailRecipients();
  if (recipients.length === 0) {
    console.error("[mail] CONTACT_RECIPIENTS is not set; add the comma-separated list in Vercel");
    return { ok: false, error: "failed" };
  }

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: mailFrom(),
      to: recipients,
      replyTo: mail.replyTo,
      subject: mail.subject,
      html: renderMailHtml(mail.content),
      text: renderMailText(mail.content),
      tags: [{ name: "form", value: kind }],
    });
    if (error) {
      console.error(`[mail] Resend refused the ${kind} email:`, error.name, error.message);
      return { ok: false, error: "failed" };
    }
    return { ok: true };
  } catch (error) {
    console.error(`[mail] sending the ${kind} email failed:`, error);
    return { ok: false, error: "failed" };
  }
}

/** Footer: "leave your number and we will call you back". */
export async function requestCallback(input: CallbackInput, locale: string): Promise<SendResult> {
  const phone = clean(input?.phone, 40);
  if (!isValidUaPhone(phone)) return { ok: false, error: "invalid", fields: ["phone"] };
  // Pretend a bot succeeded so it learns nothing.
  if (looksAutomated(input, 0)) return { ok: true };

  const display = formatUaPhone(phone);
  const tel = `+380${uaNationalDigits(phone)}`;

  return deliver("callback", {
    subject: `Передзвоніть, будь ласка: ${display}`,
    content: {
      kicker: "Запит на дзвінок",
      heading: "Хтось хоче дізнатися про вступ",
      intro: "Відвідувач сайту залишив номер телефону в полі «Хочете навчатися у нас?» і чекає на дзвінок.",
      rows: [
        { label: "Телефон", value: display, href: `tel:${tel}` },
        { label: "Надіслано", value: sentAt() },
        { label: "Мова сайту", value: localeLabel(locale) },
      ],
      action: { label: "Зателефонувати", href: `tel:${tel}` },
      note: "Будь ласка, передзвоніть протягом робочого дня й розкажіть про освітні програми та умови вступу.",
    },
  });
}

/** /contact: the "Напишіть нам" form. */
export async function sendContactMessage(input: ContactInput, locale: string): Promise<SendResult> {
  const name = clean(input?.name, 100);
  const email = clean(input?.email, 200);
  const subject = clean(input?.subject, 150);
  const message = clean(input?.message, 5000);
  const audience = audiences.find((a) => a === input?.audience) ?? "other";

  const invalid: FormField[] = [];
  if (!name) invalid.push("name");
  if (!EMAIL.test(email)) invalid.push("email");
  if (!message) invalid.push("message");
  if (invalid.length > 0) return { ok: false, error: "invalid", fields: invalid };
  if (looksAutomated(input, MIN_CONTACT_FILL_MS)) return { ok: true };

  // Labels as the visitor saw them, but always in Ukrainian for the department.
  const t = await getTranslations({ locale: "uk", namespace: "Contact" });
  const replySubject = `Re: ${subject || "ваше повідомлення на сайті кафедри 407"}`;

  return deliver("contact", {
    subject: `Повідомлення з сайту: ${subject || name}`,
    replyTo: email,
    content: {
      kicker: "Повідомлення з сайту",
      heading: subject || "Нове повідомлення",
      intro: `${name} написав(-ла) кафедрі через форму на сторінці «Контакти».`,
      rows: [
        { label: "Імʼя", value: name },
        { label: "Електронна пошта", value: email, href: `mailto:${email}` },
        { label: "Хто пише", value: t(`audiences.${audience}`) },
        { label: "Повідомлення", value: message, multiline: true },
        { label: "Надіслано", value: sentAt() },
        { label: "Мова сайту", value: localeLabel(locale) },
      ],
      action: {
        label: "Відповісти",
        href: `mailto:${email}?subject=${encodeURIComponent(replySubject)}`,
      },
      note: "Щоб відповісти, просто натисніть «Відповісти» у поштовому клієнті — лист піде відправникові.",
    },
  });
}
