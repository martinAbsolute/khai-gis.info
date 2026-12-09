"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import {
  KeyRoundIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  ShieldCheckIcon,
  Trash2Icon,
  UserRoundCogIcon,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { AdminPage } from "@/components/admin/page";
import { errorMessage } from "@/components/admin/errors";
import { formatDateTime, formatRelative } from "@/components/admin/format";
import { PasswordInput } from "@/components/admin/password-input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

type UserRow = FunctionReturnType<typeof api.users.list>[number];
type DialogState =
  | { kind: "create" }
  | { kind: "edit"; user: UserRow }
  | { kind: "password"; user: UserRow }
  | { kind: "remove"; user: UserRow }
  | null;

export function UsersScreen() {
  const me = useQuery(api.users.me);
  const isAdmin = me?.role === "admin";
  const users = useQuery(api.users.list, isAdmin ? {} : "skip");
  const [dialog, setDialog] = useState<DialogState>(null);

  if (me && !isAdmin) {
    return (
      <AdminPage title="Користувачі">
        <Empty className="border bg-background">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ShieldCheckIcon />
            </EmptyMedia>
            <EmptyTitle>Лише для адміністраторів</EmptyTitle>
            <EmptyDescription>Облікові записи редакторів керують адміністратори сайту.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </AdminPage>
    );
  }

  return (
    <AdminPage
      title="Користувачі"
      description="Усі, хто може входити в редакторську. Редактори керують вмістом сайту; адміністратори також додають і видаляють редакторів. Адміністраторів призначають лише з консолі Convex."
      actions={
        <Button className="h-10 px-4" onClick={() => setDialog({ kind: "create" })}>
          <PlusIcon />
          Новий редактор
        </Button>
      }
    >
      {users === undefined ? (
        <div className="flex flex-col gap-2 border bg-background p-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <>
          {/* Phones: cards */}
          <ul className="flex flex-col gap-3 md:hidden">
            {users.map((user) => (
              <li key={user._id} className="flex flex-col gap-3 border bg-background p-4">
                <div className="flex items-start justify-between gap-3">
                  <UserName user={user} />
                  <UserActions user={user} onAction={setDialog} />
                </div>
                {user.notes ? <p className="text-sm whitespace-pre-line text-muted-foreground">{user.notes}</p> : null}
                <p className="text-xs text-muted-foreground">
                  {user.lastSignInAt ? `Останній вхід ${formatRelative(user.lastSignInAt)}` : "Ще не входив"}
                </p>
              </li>
            ))}
          </ul>

          {/* Tablets and up: table */}
          <div className="hidden border bg-background md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Користувач</TableHead>
                  <TableHead>Нотатки</TableHead>
                  <TableHead>Останній вхід</TableHead>
                  <TableHead>Створено</TableHead>
                  <TableHead className="w-12 pr-4">
                    <span className="sr-only">Дії</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell className="py-3 pl-4 align-top">
                      <UserName user={user} />
                    </TableCell>
                    <TableCell className="max-w-80 py-3 align-top text-sm whitespace-pre-line text-muted-foreground">
                      {user.notes || "—"}
                    </TableCell>
                    <TableCell className="py-3 align-top text-sm text-muted-foreground">
                      {user.lastSignInAt ? (
                        <time title={formatDateTime(user.lastSignInAt)}>{formatRelative(user.lastSignInAt)}</time>
                      ) : (
                        "Ще не входив"
                      )}
                    </TableCell>
                    <TableCell className="py-3 align-top text-sm text-muted-foreground">
                      {formatDateTime(user._creationTime)}
                      {user.createdByUsername ? <span className="block text-xs">{user.createdByUsername}</span> : null}
                    </TableCell>
                    <TableCell className="py-3 pr-4 text-right align-top">
                      <UserActions user={user} onAction={setDialog} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      <CreateUserDialog open={dialog?.kind === "create"} onClose={() => setDialog(null)} />
      <EditUserDialog user={dialog?.kind === "edit" ? dialog.user : null} onClose={() => setDialog(null)} />
      <PasswordDialog user={dialog?.kind === "password" ? dialog.user : null} onClose={() => setDialog(null)} />
      <RemoveUserDialog user={dialog?.kind === "remove" ? dialog.user : null} onClose={() => setDialog(null)} />
    </AdminPage>
  );
}

function UserName({ user }: { user: UserRow }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="truncate font-semibold">{user.username}</span>
      <span className="flex flex-wrap gap-1">
        {user.role === "admin" ? <Badge>Адміністратор</Badge> : <Badge variant="secondary">Редактор</Badge>}
        {user.isMe ? <Badge variant="outline">Це ви</Badge> : null}
      </span>
    </div>
  );
}

function UserActions({ user, onAction }: { user: UserRow; onAction: (state: DialogState) => void }) {
  const editable = user.role === "editor" && !user.isMe;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon" className="size-10 md:size-8" aria-label={`Дії: ${user.username}`} />
        }
      >
        <MoreHorizontalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuItem onClick={() => onAction({ kind: "edit", user })}>
          <PencilIcon />
          {editable ? "Змінити імʼя та нотатки" : "Змінити нотатки"}
        </DropdownMenuItem>
        {editable ? (
          <>
            <DropdownMenuItem onClick={() => onAction({ kind: "password", user })}>
              <KeyRoundIcon />
              Задати новий пароль
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => onAction({ kind: "remove", user })}>
              <Trash2Icon />
              Видалити
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function CreateUserDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const createEditor = useMutation(api.users.createEditor);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function reset() {
    setUsername("");
    setPassword("");
    setNotes("");
    setError(null);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await createEditor({ username: username.trim(), password, notes });
      toast.add({
        title: "Редактора додано",
        description: `${username.trim()} може входити з цим паролем.`,
        type: "success",
      });
      reset();
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          reset();
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Новий редактор</DialogTitle>
            <DialogDescription>
              Передайте імʼя та пароль людині особисто. Змінити пароль вона зможе в розділі «Мій акаунт».
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="new-username">Імʼя користувача</FieldLabel>
              <Input
                id="new-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                className="h-10"
                placeholder="напр. o.petrenko"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="new-password">Пароль</FieldLabel>
              <PasswordInput id="new-password" value={password} onChange={setPassword} generator />
              <FieldDescription>Щонайменше 10 символів. Кнопка з паличкою згенерує надійний пароль.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="new-notes">Нотатки</FieldLabel>
              <Textarea
                id="new-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Хто це, наприклад: «Олена Петренко, доцент, веде новини кафедри»"
              />
              <FieldDescription>Бачать лише адміністратори.</FieldDescription>
            </Field>
          </FieldGroup>
          {error ? (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" className="h-10" onClick={onClose}>
              Скасувати
            </Button>
            <Button type="submit" className="h-10" disabled={pending}>
              {pending ? <Spinner /> : <UserRoundCogIcon />}
              Створити
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EditUserDialog({ user, onClose }: { user: UserRow | null; onClose: () => void }) {
  return (
    <Dialog open={user !== null} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-md">
        {user ? <EditUserForm key={user._id} user={user} onClose={onClose} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function EditUserForm({ user, onClose }: { user: UserRow; onClose: () => void }) {
  const update = useMutation(api.users.update);
  const editable = user.role === "editor" && !user.isMe;
  const [username, setUsername] = useState(user.username);
  const [notes, setNotes] = useState(user.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await update({ userId: user._id, notes, username: editable ? username.trim() : undefined });
      toast.add({ title: "Збережено", type: "success" });
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <DialogHeader>
        <DialogTitle>{user.username}</DialogTitle>
        <DialogDescription>
          {editable ? "Нове імʼя діятиме з наступного входу." : "Імʼя адміністратора змінюється лише з консолі."}
        </DialogDescription>
      </DialogHeader>
      <FieldGroup className="gap-4">
        {editable ? (
          <Field>
            <FieldLabel htmlFor="edit-username">Імʼя користувача</FieldLabel>
            <Input
              id="edit-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              className="h-10"
            />
          </Field>
        ) : null}
        <Field>
          <FieldLabel htmlFor="edit-notes">Нотатки</FieldLabel>
          <Textarea id="edit-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} autoFocus />
        </Field>
      </FieldGroup>
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <DialogFooter>
        <Button type="button" variant="outline" className="h-10" onClick={onClose}>
          Скасувати
        </Button>
        <Button type="submit" className="h-10" disabled={pending}>
          {pending ? <Spinner /> : null}
          Зберегти
        </Button>
      </DialogFooter>
    </form>
  );
}

function PasswordDialog({ user, onClose }: { user: UserRow | null; onClose: () => void }) {
  const resetPassword = useMutation(api.users.resetPassword);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function close() {
    setPassword("");
    setError(null);
    onClose();
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    setPending(true);
    setError(null);
    try {
      await resetPassword({ userId: user._id, password });
      toast.add({ title: "Пароль змінено", description: `${user.username} вийшов з усіх пристроїв.`, type: "success" });
      close();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={user !== null} onOpenChange={(next) => !next && close()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Новий пароль для {user?.username}</DialogTitle>
            <DialogDescription>Старий пароль перестане діяти, а всі відкриті сесії буде завершено.</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor="reset-password">Новий пароль</FieldLabel>
            <PasswordInput id="reset-password" value={password} onChange={setPassword} generator />
          </Field>
          {error ? (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" className="h-10" onClick={close}>
              Скасувати
            </Button>
            <Button type="submit" className="h-10" disabled={pending}>
              {pending ? <Spinner /> : <KeyRoundIcon />}
              Задати пароль
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RemoveUserDialog({ user, onClose }: { user: UserRow | null; onClose: () => void }) {
  const remove = useMutation(api.users.remove);
  const [pending, setPending] = useState(false);

  async function onConfirm() {
    if (!user) return;
    setPending(true);
    try {
      await remove({ userId: user._id as Id<"users"> });
      toast.add({ title: "Користувача видалено", type: "success" });
      onClose();
    } catch (e) {
      toast.add({ title: "Не вдалося видалити", description: errorMessage(e), type: "error" });
    } finally {
      setPending(false);
    }
  }

  return (
    <AlertDialog open={user !== null} onOpenChange={(next) => !next && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Видалити {user?.username}?</AlertDialogTitle>
          <AlertDialogDescription>
            Користувач одразу вийде з усіх пристроїв і більше не зможе увійти. Написані ним новини залишаться на сайті.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-10">Скасувати</AlertDialogCancel>
          <AlertDialogAction variant="destructive" className="h-10" disabled={pending} onClick={onConfirm}>
            {pending ? <Spinner /> : <Trash2Icon />}
            Видалити
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
