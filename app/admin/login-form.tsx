"use client";

import { useState, type FormEvent } from "react";
import { InfoIcon, LogInIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

/** Placeholder login. TODO(backend): replace with Convex Auth. */
export function LoginForm() {
  const [notice, setNotice] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(true);
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup className="gap-5">
        <Field>
          <FieldLabel htmlFor="username">Імʼя користувача</FieldLabel>
          <Input id="username" name="username" autoComplete="username" required autoFocus className="h-11 text-base" />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Пароль</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="h-11 text-base"
          />
        </Field>
        {notice ? (
          <Alert role="status">
            <InfoIcon />
            <AlertDescription>Вхід ще не підключено. Адмін-панель зʼявиться найближчим часом.</AlertDescription>
          </Alert>
        ) : null}
        <Button type="submit" className="h-11 w-full text-sm font-bold tracking-wider uppercase">
          <LogInIcon aria-hidden="true" />
          Увійти
        </Button>
      </FieldGroup>
    </form>
  );
}
