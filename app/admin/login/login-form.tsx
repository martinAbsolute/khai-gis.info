"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LogInIcon, TriangleAlertIcon } from "lucide-react";
import { useSignInWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { api } from "@/convex/_generated/api";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { signInErrorMessage } from "@/components/admin/errors";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, pending } = useSignInWithUsernamePassword(api.auth);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    const result = await signIn({
      username: String(form.get("username") ?? "").trim(),
      password: String(form.get("password") ?? ""),
    });
    if (result.status === "complete") {
      const next = searchParams.get("next");
      router.replace(next && next.startsWith("/admin") ? next : "/admin");
      router.refresh();
      return;
    }
    setError(signInErrorMessage(result.userError));
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup className="gap-5">
        <Field>
          <FieldLabel htmlFor="username">Імʼя користувача</FieldLabel>
          <Input
            id="username"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            autoFocus
            disabled={pending}
            className="h-11 text-base"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Пароль</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            disabled={pending}
            className="h-11 text-base"
          />
        </Field>
        {error ? (
          <Alert variant="destructive" role="alert">
            <TriangleAlertIcon />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        <Button type="submit" disabled={pending} className="h-11 w-full text-sm font-bold tracking-wider uppercase">
          {pending ? <Spinner /> : <LogInIcon aria-hidden="true" />}
          Увійти
        </Button>
      </FieldGroup>
    </form>
  );
}
