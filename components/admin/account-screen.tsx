"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import { KeyRoundIcon } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { AdminPage, Panel } from "@/components/admin/page";
import { authErrorMessage } from "@/components/admin/errors";
import { PasswordInput } from "@/components/admin/password-input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";

export function AccountScreen() {
  const me = useQuery(api.users.me);
  const changePassword = useMutation(api.auth.changePassword);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [signOutOthers, setSignOutOthers] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (next !== repeat) {
      setError("Нові паролі не збігаються.");
      return;
    }
    setPending(true);
    try {
      const result = await changePassword({
        currentPassword: current,
        newPassword: next,
        signOutOtherSessions: signOutOthers,
      });
      if (!result.success) {
        setError(authErrorMessage(result.userError));
        return;
      }
      setCurrent("");
      setNext("");
      setRepeat("");
      toast.add({ title: "Пароль змінено", type: "success" });
    } catch {
      setError(authErrorMessage({ error: "OTHER_ERROR" }));
    } finally {
      setPending(false);
    }
  }

  return (
    <AdminPage title="Мій акаунт">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <Panel title="Обліковий запис">
          {me ? (
            <dl className="grid gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Імʼя користувача</dt>
                <dd className="font-semibold">{me.username}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Роль</dt>
                <dd className="mt-1">
                  {me.role === "admin" ? <Badge>Адміністратор</Badge> : <Badge variant="secondary">Редактор</Badge>}
                </dd>
              </div>
            </dl>
          ) : (
            <Skeleton className="h-16 w-full" />
          )}
        </Panel>

        <Panel title="Змінити пароль">
          <form onSubmit={onSubmit}>
            <input type="text" name="username" autoComplete="username" value={me?.username ?? ""} readOnly hidden />
            <FieldGroup className="gap-4">
              <Field>
                <FieldLabel htmlFor="current-password">Поточний пароль</FieldLabel>
                <PasswordInput
                  id="current-password"
                  value={current}
                  onChange={setCurrent}
                  autoComplete="current-password"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="next-password">Новий пароль</FieldLabel>
                <PasswordInput id="next-password" value={next} onChange={setNext} />
                <FieldDescription>Щонайменше 10 символів.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="repeat-password">Повторіть новий пароль</FieldLabel>
                <PasswordInput
                  id="repeat-password"
                  value={repeat}
                  onChange={setRepeat}
                  invalid={repeat.length > 0 && repeat !== next}
                />
              </Field>
              <Field orientation="horizontal">
                <Checkbox
                  id="sign-out-others"
                  checked={signOutOthers}
                  onCheckedChange={(checked) => setSignOutOthers(checked === true)}
                />
                <FieldLabel htmlFor="sign-out-others" className="font-normal">
                  Вийти на всіх інших пристроях
                </FieldLabel>
              </Field>
              {error ? (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : null}
              <Button type="submit" className="h-10 w-full sm:w-fit sm:px-5" disabled={pending}>
                {pending ? <Spinner /> : <KeyRoundIcon />}
                Змінити пароль
              </Button>
            </FieldGroup>
          </form>
        </Panel>
      </div>
    </AdminPage>
  );
}
