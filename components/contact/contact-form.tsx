"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { SendIcon } from "lucide-react";
import { notifyFormNotConnected } from "@/components/site/form-stub";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

type Errors = Partial<Record<"name" | "email" | "message", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const audiences = ["applicant", "student", "university", "business", "other"] as const;

/** Contact form — validated UI only until the backend lands. */
export function ContactForm() {
  const t = useTranslations("Contact");
  const tf = useTranslations("Forms");
  const [errors, setErrors] = useState<Errors>({});

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();

    const next: Errors = {};
    if (!value("name")) next.name = tf("required");
    if (!value("email")) next.email = tf("required");
    else if (!EMAIL.test(value("email"))) next.email = tf("invalidEmail");
    if (!value("message")) next.message = tf("required");
    setErrors(next);

    if (Object.keys(next).length > 0) {
      const first = Object.keys(next)[0];
      event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    // TODO(backend): store the message in Convex and notify the department.
    notifyFormNotConnected(tf);
  }

  const invalid = (key: keyof Errors) => (errors[key] ? true : undefined);

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup className="gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={invalid("name")}>
            <FieldLabel htmlFor="contact-name">{t("name")}</FieldLabel>
            <Input
              id="contact-name"
              name="name"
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
            <Input id="contact-subject" name="subject" className="h-11 text-base" />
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
            rows={6}
            required
            aria-invalid={invalid("message")}
            className="min-h-36 text-base"
          />
          {errors.message ? <FieldError>{errors.message}</FieldError> : null}
        </Field>
        <Button type="submit" className="h-11 self-start px-8 text-sm font-bold tracking-wider uppercase">
          <SendIcon aria-hidden="true" />
          {t("send")}
        </Button>
      </FieldGroup>
    </form>
  );
}
