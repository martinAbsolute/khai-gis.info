"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LoaderCircleIcon, SendIcon } from "lucide-react";
import { honeypotProps, notifySendProblem } from "@/components/site/form-feedback";
import { toast } from "@/components/ui/toast";
import { sendContactMessage } from "@/lib/mail/actions";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

type Errors = Partial<Record<"name" | "email" | "message", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const audiences = ["applicant", "student", "university", "business", "other"] as const;

/** Contact form: validated here and again on the server, then emailed to the department. */
export function ContactForm() {
  const t = useTranslations("Contact");
  const tf = useTranslations("Forms");
  const locale = useLocale();
  const [errors, setErrors] = useState<Errors>({});
  const [pending, startTransition] = useTransition();
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "").trim();

    const next: Errors = {};
    if (!value("name")) next.name = tf("required");
    if (!value("email")) next.email = tf("required");
    else if (!EMAIL.test(value("email"))) next.email = tf("invalidEmail");
    if (!value("message")) next.message = tf("required");
    setErrors(next);

    if (Object.keys(next).length > 0) {
      const first = Object.keys(next)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    const input = {
      name: value("name"),
      email: value("email"),
      subject: value("subject"),
      audience: value("audience"),
      message: value("message"),
      website: value("website"),
      elapsedMs: Date.now() - shownAt.current,
    };
    startTransition(async () => {
      const result = await sendContactMessage(input, locale).catch(() => null);
      if (result?.ok) {
        form.reset();
        toast.add({ title: tf("contactSentTitle"), description: tf("contactSentText"), type: "success" });
      } else if (result?.error === "invalid") {
        const fieldErrors: Errors = {};
        for (const field of result.fields) {
          if (field === "email") fieldErrors.email = tf("invalidEmail");
          else if (field !== "phone") fieldErrors[field] = tf("required");
        }
        setErrors(fieldErrors);
      } else {
        notifySendProblem(tf, result);
      }
    });
  }

  const invalid = (key: keyof Errors) => (errors[key] ? true : undefined);

  return (
    <form onSubmit={onSubmit} noValidate aria-busy={pending || undefined} className="relative">
      <input {...honeypotProps} />
      <FieldGroup className="gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={invalid("name")}>
            <FieldLabel htmlFor="contact-name">{t("name")}</FieldLabel>
            <Input
              id="contact-name"
              name="name"
              maxLength={100}
              autoComplete="name"
              required
              aria-invalid={invalid("name")}
              className="h-11 text-base"
            />
            {errors.name ? <FieldError>{errors.name}</FieldError> : null}
          </Field>
          <Field data-invalid={invalid("email")}>
            <FieldLabel htmlFor="contact-email">{t("email")}</FieldLabel>
            <Input
              id="contact-email"
              name="email"
              maxLength={200}
              type="email"
              autoComplete="email"
              required
              aria-invalid={invalid("email")}
              className="h-11 text-base"
            />
            {errors.email ? <FieldError>{errors.email}</FieldError> : null}
          </Field>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="contact-subject">{t("subject")}</FieldLabel>
            <Input id="contact-subject" name="subject" maxLength={150} className="h-11 text-base" />
          </Field>
          <Field>
            <FieldLabel htmlFor="contact-audience">{t("audience")}</FieldLabel>
            <NativeSelect
              id="contact-audience"
              name="audience"
              // The class lands on the wrapper; size the select itself like the inputs.
              className="w-full [&_select]:h-11 [&_select]:text-base md:[&_select]:text-sm"
            >
              {audiences.map((a) => (
                <NativeSelectOption key={a} value={a}>
                  {t(`audiences.${a}`)}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
        </div>
        <Field data-invalid={invalid("message")}>
          <FieldLabel htmlFor="contact-message">{t("message")}</FieldLabel>
          <Textarea
            id="contact-message"
            name="message"
            maxLength={5000}
            rows={6}
            required
            aria-invalid={invalid("message")}
            className="min-h-36 text-base"
          />
          {errors.message ? <FieldError>{errors.message}</FieldError> : null}
        </Field>
        <Button
          type="submit"
          disabled={pending}
          className="h-11 self-start px-8 text-sm font-bold tracking-wider uppercase"
        >
          {pending ? <LoaderCircleIcon className="animate-spin" aria-hidden="true" /> : <SendIcon aria-hidden="true" />}
          {pending ? tf("sending") : t("send")}
        </Button>
      </FieldGroup>
    </form>
  );
}
