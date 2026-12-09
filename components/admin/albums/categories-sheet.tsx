"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import { ArrowDownIcon, ArrowUpIcon, CheckIcon, PencilIcon, PlusIcon, Trash2Icon, XIcon } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { refreshSite } from "@/app/admin/actions";
import { errorMessage } from "@/components/admin/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";

/** Add, rename, reorder and remove gallery categories. */
export function CategoriesSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const categories = useQuery(api.albums.categories, open ? {} : "skip");
  const saveCategory = useMutation(api.albums.saveCategory);
  const removeCategory = useMutation(api.albums.removeCategory);
  const reorder = useMutation(api.albums.reorderCategories);
  const [uk, setUk] = useState("");
  const [en, setEn] = useState("");

  async function run(action: () => Promise<unknown>, success?: string) {
    try {
      await action();
      void refreshSite(["albums"]);
      if (success) toast.add({ title: success, type: "success" });
    } catch (error) {
      toast.add({ title: "Не вдалося зберегти", description: errorMessage(error), type: "error" });
    }
  }

  async function onAdd(event: FormEvent) {
    event.preventDefault();
    if (!uk.trim()) return;
    await run(() => saveCategory({ name: { uk, en: en || undefined } }), "Категорію додано");
    setUk("");
    setEn("");
  }

  function move(index: number, to: number) {
    if (!categories || to < 0 || to >= categories.length) return;
    const ids = categories.map((c) => c._id);
    const [id] = ids.splice(index, 1);
    ids.splice(to, 0, id);
    void run(() => reorder({ ids }));
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle>Категорії галерей</SheetTitle>
          <SheetDescription>На сторінці «Галерея» альбоми згруповані за ними, у цьому порядку.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
          {categories === undefined ? (
            <Skeleton className="h-32" />
          ) : categories.length === 0 ? (
            <p className="text-sm text-muted-foreground">Категорій ще немає.</p>
          ) : (
            <ul className="flex flex-col divide-y border">
              {categories.map((category, index) => (
                <CategoryRow
                  key={category._id}
                  category={category}
                  first={index === 0}
                  last={index === categories.length - 1}
                  onUp={() => move(index, index - 1)}
                  onDown={() => move(index, index + 1)}
                  onSave={(name) => run(() => saveCategory({ id: category._id, name }), "Збережено")}
                  onRemove={() =>
                    run(() => removeCategory({ id: category._id as Id<"galleryCategories"> }), "Категорію видалено")
                  }
                />
              ))}
            </ul>
          )}
          <form onSubmit={onAdd} className="flex flex-col gap-2 border bg-muted/40 p-3">
            <span className="text-xs font-semibold uppercase">Нова категорія</span>
            <Input
              value={uk}
              onChange={(e) => setUk(e.target.value)}
              placeholder="Назва українською"
              className="h-10"
              required
            />
            <Input
              value={en}
              onChange={(e) => setEn(e.target.value)}
              placeholder="Name in English"
              lang="en"
              className="h-10"
            />
            <Button type="submit" className="h-10 self-end">
              <PlusIcon />
              Додати
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function CategoryRow({
  category,
  first,
  last,
  onUp,
  onDown,
  onSave,
  onRemove,
}: {
  category: Doc<"galleryCategories">;
  first: boolean;
  last: boolean;
  onUp: () => void;
  onDown: () => void;
  onSave: (name: { uk: string; en?: string }) => Promise<void>;
  onRemove: () => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [uk, setUk] = useState(category.name.uk);
  const [en, setEn] = useState(category.name.en ?? "");
  const [confirm, setConfirm] = useState(false);

  if (editing) {
    return (
      <li className="flex flex-col gap-2 p-3">
        <Input
          value={uk}
          onChange={(e) => setUk(e.target.value)}
          className="h-9"
          aria-label="Назва українською"
          autoFocus
        />
        <Input
          value={en}
          onChange={(e) => setEn(e.target.value)}
          className="h-9"
          placeholder="Name in English"
          lang="en"
          aria-label="Назва англійською"
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" className="h-9" onClick={() => setEditing(false)}>
            <XIcon />
            Скасувати
          </Button>
          <Button
            className="h-9"
            onClick={async () => {
              await onSave({ uk, en: en || undefined });
              setEditing(false);
            }}
          >
            <CheckIcon />
            Зберегти
          </Button>
        </div>
      </li>
    );
  }

  return (
    <li className="flex items-center gap-2 p-2 pl-3">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-semibold">{category.name.uk}</span>
        <span className="truncate text-xs text-muted-foreground">{category.name.en ?? "без перекладу"}</span>
      </div>
      {confirm ? (
        <>
          <Button variant="destructive" size="sm" className="h-8" onClick={onRemove}>
            Видалити
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Скасувати"
            onClick={() => setConfirm(false)}
          >
            <XIcon />
          </Button>
        </>
      ) : (
        <>
          <Button variant="ghost" size="icon" className="size-8" aria-label="Вище" disabled={first} onClick={onUp}>
            <ArrowUpIcon />
          </Button>
          <Button variant="ghost" size="icon" className="size-8" aria-label="Нижче" disabled={last} onClick={onDown}>
            <ArrowDownIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Перейменувати"
            onClick={() => setEditing(true)}
          >
            <PencilIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Видалити"
            title="Галереї залишаться, але без категорії"
            onClick={() => setConfirm(true)}
          >
            <Trash2Icon />
          </Button>
        </>
      )}
    </li>
  );
}
