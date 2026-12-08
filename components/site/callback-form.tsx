"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { SendIcon } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { notifyFormNotConnected } from "@/components/site/form-stub";

const PHONE = /^\+?[\d\s()-]{9,18}$/;

/** "Leave your number and we will call you", inline in the dark footer band. UI only for now. */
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
    <form onSubmit={onSubmit} noValidate className="w-full max-w-lg">
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor="callback-phone" className="sr-only">
          {t("phoneLabel")}
        </FieldLabel>
        <InputGroup className="h-12 rounded-sm border-white/10 bg-white/[0.06] text-white has-[[data-slot=input-group-control]:focus-visible]:border-brand has-[[data-slot=input-group-control]:focus-visible]:ring-brand/30">
          <InputGroupInput
            id="callback-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={t("phonePlaceholder")}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "callback-phone-error" : undefined}
            className="pl-4 text-base tracking-wide text-white placeholder:text-white/45"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              type="submit"
              size="icon-sm"
              aria-label={t("submit")}
              title={t("submit")}
              className="size-9 rounded-sm text-brand hover:bg-white/10 hover:text-brand"
            >
              <SendIcon className="size-5" />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        {error ? (
          <FieldError id="callback-phone-error" className="text-red-300">
            {error}
          </FieldError>
        ) : null}
      </Field>
    </form>
  );
}
