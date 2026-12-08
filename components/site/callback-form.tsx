"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { PhoneIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { notifyFormNotConnected } from "@/components/site/form-stub";

const PHONE = /^\+?[\d\s()-]{9,18}$/;

/** "Leave your number and we will call you" — UI only until the backend lands. */
export function CallbackForm() {
  const t = useTranslations("Footer");
  const tf = useTranslations("Forms");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const phone = String(new FormData(event.currentTarget).get("phone") ?? "").trim();
    if (!PHONE.test(phone)) {
      setError(tf("invalidPhone"));
      return;
    }
    setError(null);
    // TODO(backend): store the callback request in Convex.
    notifyFormNotConnected(tf);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-start">
      <Field data-invalid={error ? true : undefined} className="flex-1">
        <FieldLabel htmlFor="callback-phone" className="sr-only">
          {t("phoneLabel")}
        </FieldLabel>
        <InputGroup className="h-12 rounded-xl border-white/15 bg-white/5 text-white has-[[data-slot=input-group-control]:focus-visible]:border-brand has-[[data-slot=input-group-control]:focus-visible]:ring-brand/30">
          <InputGroupAddon>
            <PhoneIcon className="text-white/60" />
          </InputGroupAddon>
          <InputGroupInput
            id="callback-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={t("phonePlaceholder")}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "callback-phone-error" : undefined}
            className="text-base text-white placeholder:text-white/40"
          />
        </InputGroup>
        {error ? (
          <FieldError id="callback-phone-error" className="text-red-300">
            {error}
          </FieldError>
        ) : null}
      </Field>
      <Button type="submit" className="h-12 rounded-xl bg-brand px-5 text-base font-semibold text-ink hover:bg-brand/90">
        {t("submit")}
      </Button>
    </form>
  );
}
