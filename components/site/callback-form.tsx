"use client";

import { useState, useTransition, type ChangeEvent, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LoaderCircleIcon, SendIcon } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { honeypotProps, notifySendProblem } from "@/components/site/form-feedback";
import { toast } from "@/components/ui/toast";
import { requestCallback } from "@/lib/mail/actions";
import { UA_PREFIX, caretAfterDigits, formatUaPhone, isValidUaPhone } from "@/lib/phone";

/** "Leave your number and we will call you", inline in the dark footer band. Emails the department. */
export function CallbackForm() {
  const t = useTranslations("Footer");
  const tf = useTranslations("Forms");
  const locale = useLocale();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const next = formatUaPhone(raw);
    setPhone(next);
    if (error) setError(null);

    // Keep the caret next to the digit it was after when editing mid-number.
    if (caret < raw.length) {
      const rawDigits = raw.replace(/\D/g, "").length;
      const added = next.replace(/\D/g, "").length - rawDigits; // e.g. "0…" became "+380…"
      const digitsBefore = raw.slice(0, caret).replace(/\D/g, "").length + Math.max(added, 0);
      const position = caretAfterDigits(next, digitsBefore);
      requestAnimationFrame(() => input.setSelectionRange(position, position));
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidUaPhone(phone)) {
      setError(tf("invalidPhone"));
      return;
    }
    setError(null);
    const website = String(new FormData(event.currentTarget).get("website") ?? "");

    startTransition(async () => {
      const result = await requestCallback({ phone, website }, locale).catch(() => null);
      if (result?.ok) {
        setPhone("");
        toast.add({ title: tf("callbackSentTitle"), description: tf("callbackSentText"), type: "success" });
      } else if (result?.error === "invalid") {
        setError(tf("invalidPhone"));
      } else {
        notifySendProblem(tf, result);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-busy={pending || undefined} className="relative w-full max-w-lg">
      <input {...honeypotProps} />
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
            value={phone}
            onChange={onChange}
            // Start from the country code; drop it again if nothing was typed.
            onFocus={() => setPhone((value) => value || UA_PREFIX)}
            onBlur={() => setPhone((value) => (value === UA_PREFIX ? "" : value))}
            placeholder={t("phonePlaceholder")}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "callback-phone-error" : undefined}
            className="pl-4 text-base tracking-wide text-white tabular-nums placeholder:text-white/45"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              type="submit"
              size="icon-sm"
              disabled={pending}
              aria-label={pending ? tf("sending") : t("submit")}
              title={t("submit")}
              className="size-9 rounded-sm text-brand hover:bg-white/10 hover:text-brand"
            >
              {pending ? (
                <LoaderCircleIcon className="size-5 animate-spin" aria-hidden="true" />
              ) : (
                <SendIcon className="size-5" />
              )}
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
