"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckSquareIcon,
  ExternalLinkIcon,
  ImagePlusIcon,
  MoreHorizontalIcon,
  PencilIcon,
  SaveIcon,
  StarIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import type { AlbumKind } from "@/convex/model";
import { slugify } from "@/convex/lib/slug";
import { refreshSite } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { AdminPage, Panel } from "@/components/admin/page";
import { errorMessage } from "@/components/admin/errors";
import { today } from "@/components/admin/format";
import {
  PublicationField,
  StatusBadge,
  toPublicationInput,
  type PublicationValue,
} from "@/components/admin/publication";
import {
  DropZone,
  UploadProgressList,
  useUploads,
} from "@/components/admin/upload-ui";
import { toMedia } from "@/components/admin/upload";
import { useUnsavedChangesWarning } from "@/components/admin/use-unsaved";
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
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { albumLabels, countLabel } from "./labels";

type AlbumForm = {
  titleUk: string;
  titleEn: string;
  descriptionUk: string;
  descriptionEn: string;
  categoryId: string;
  date: string;
  slug: string;
  slugTouched: boolean;
  publication: PublicationValue;
};

function fromAlbum(album: Doc<"albums"> | null): AlbumForm {
  return {
    titleUk: album?.title.uk ?? "",
    titleEn: album?.title.en ?? "",
    descriptionUk: album?.description?.uk ?? "",
    descriptionEn: album?.description?.en ?? "",
    categoryId: album?.categoryId ?? "",
    date: album?.date ?? today(),
    slug: album?.slug ?? "",
    slugTouched: !!album,
    publication: album
      ? { status: album.status, publishAt: album.publishAt }
      : { status: "draft" },
  };
}

export function AlbumEditor({
  kind,
  id,
}: {
  kind: AlbumKind;
  id?: Id<"albums">;
}) {
  const data = useQuery(api.albums.get, id ? { id } : "skip");
  const labels = albumLabels[kind];
  if (id && data === undefined) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-64" />
        <Skeleton className="h-96" />
      </main>
    );
  }
  if (id && (data === null || data?.album.kind !== kind)) {
    return (
      <AdminPage
        title="Не знайдено"
        back={{ href: labels.basePath, label: labels.list }}
      >
        <p className="text-muted-foreground">
          Можливо, цей альбом уже видалили.
        </p>
      </AdminPage>
    );
  }
  return (
    <AlbumForm
      key={id ?? "new"}
      kind={kind}
      album={data?.album ?? null}
      items={data?.items ?? []}
    />
  );
}

function AlbumForm({
  kind,
  album,
  items,
}: {
  kind: AlbumKind;
  album: Doc<"albums"> | null;
  items: Doc<"albumItems">[];
}) {
  const router = useRouter();
  const labels = albumLabels[kind];
  const save = useMutation(api.albums.save);
  const remove = useMutation(api.albums.remove);
  const categories = useQuery(
    api.albums.categories,
    kind === "gallery" ? {} : "skip",
  );
  const initial = useMemo(() => fromAlbum(album), [album]);
  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [pending, setPending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const dirty = JSON.stringify(form) !== saved;
  useUnsavedChangesWarning(dirty);
  const set = <K extends keyof AlbumForm>(key: K, value: AlbumForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!form.titleUk.trim()) {
      toast.add({ title: "Вкажіть назву українською", type: "error" });
      return;
    }
    setPending(true);
    try {
      const result = await save({
        id: album?._id,
        kind,
        slug: form.slug || undefined,
        title: { uk: form.titleUk, en: form.titleEn || undefined },
        description:
          form.descriptionUk || form.descriptionEn
            ? { uk: form.descriptionUk, en: form.descriptionEn || undefined }
            : undefined,
        categoryId: (form.categoryId || undefined) as
          Id<"galleryCategories"> | undefined,
        date: form.date,
        publication: toPublicationInput(form.publication),
      });
      const next = { ...form, slug: result.slug, slugTouched: true };
      setForm(next);
      setSaved(JSON.stringify(next));
      void refreshSite(["albums"]);
      toast.add({
        title: album ? "Збережено" : "Створено. Тепер додайте фотографії.",
        type: "success",
      });
      if (!album) router.replace(`${labels.basePath}/${result.id}`);
    } catch (error) {
      toast.add({
        title: "Не вдалося зберегти",
        description: errorMessage(error),
        type: "error",
      });
    } finally {
      setPending(false);
    }
  }

  async function onDelete() {
    if (!album) return;
    try {
      await remove({ id: album._id });
      setSaved(JSON.stringify(form));
      void refreshSite(["albums"]);
      toast.add({ title: labels.deleted, type: "success" });
      router.replace(labels.basePath);
    } catch (error) {
      toast.add({
        title: "Не вдалося видалити",
        description: errorMessage(error),
        type: "error",
      });
    }
  }

  return (
    <AdminPage
      wide
      title={form.titleUk.trim() || (album ? labels.untitled : labels.newTitle)}
      back={{ href: labels.basePath, label: labels.list }}
      actions={
        <>
          {album ? (
            <StatusBadge status={album.status} publishAt={album.publishAt} />
          ) : null}
          {album?.status === "published" ? (
            <Button
              variant="outline"
              className="h-10"
              nativeButton={false}
              render={
                <a
                  href={`${labels.publicPath}/${album.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <ExternalLinkIcon />
              На сайті
            </Button>
          ) : null}
          {album ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-10"
                    aria-label="Інші дії"
                  />
                }
              >
                <MoreHorizontalIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2Icon />
                  Видалити разом з усіма фото
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </>
      }
    >
      <form
        onSubmit={onSubmit}
        className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <div className="flex min-w-0 flex-col gap-6">
          <Panel title="Опис">
            <FieldGroup className="gap-4">
              <div className="grid gap-4 xl:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="title-uk">Назва українською</FieldLabel>
                  <Input
                    id="title-uk"
                    value={form.titleUk}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        titleUk: e.target.value,
                        slug: f.slugTouched ? f.slug : slugify(e.target.value),
                      }))
                    }
                    className="h-10"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="title-en">Назва англійською</FieldLabel>
                  <Input
                    id="title-en"
                    value={form.titleEn}
                    onChange={(e) => set("titleEn", e.target.value)}
                    className="h-10"
                    lang="en"
                  />
                  <FieldDescription>
                    Без неї альбом не показується на англійській версії сайту.
                  </FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="desc-uk">Опис українською</FieldLabel>
                  <Textarea
                    id="desc-uk"
                    value={form.descriptionUk}
                    onChange={(e) => set("descriptionUk", e.target.value)}
                    rows={3}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="desc-en">Опис англійською</FieldLabel>
                  <Textarea
                    id="desc-en"
                    value={form.descriptionEn}
                    onChange={(e) => set("descriptionEn", e.target.value)}
                    rows={3}
                    lang="en"
                  />
                </Field>
              </div>
            </FieldGroup>
          </Panel>
          {album ? (
            <ItemsManager kind={kind} album={album} items={items} />
          ) : (
            <Panel title={labels.items}>
              <p className="text-sm text-muted-foreground">
                Спершу створіть альбом: заповніть назву й натисніть «Створити й
                додати фото».
              </p>
            </Panel>
          )}
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-6">
          <Panel title="Публікація">
            <div className="flex flex-col gap-4">
              <PublicationField
                value={form.publication}
                onChange={(v) => set("publication", v)}
              />
              <Button
                type="submit"
                className="h-10 w-full"
                disabled={pending || (!dirty && !!album)}
              >
                {pending ? (
                  <Spinner />
                ) : album ? (
                  <SaveIcon />
                ) : (
                  <ImagePlusIcon />
                )}
                {album ? "Зберегти" : "Створити й додати фото"}
              </Button>
            </div>
          </Panel>
          <Panel title="Деталі">
            <FieldGroup className="gap-4">
              <Field>
                <FieldLabel htmlFor="album-date">Дата</FieldLabel>
                <Input
                  id="album-date"
                  type="date"
                  className="h-10"
                  value={form.date}
                  onChange={(e) => set("date", e.target.value)}
                  required
                />
                <FieldDescription>
                  За нею альбоми впорядковані на сайті.
                </FieldDescription>
              </Field>
              {kind === "gallery" ? (
                <Field>
                  <FieldLabel htmlFor="album-category">Категорія</FieldLabel>
                  <NativeSelect
                    id="album-category"
                    className="h-10 w-full"
                    value={form.categoryId}
                    onChange={(e) => set("categoryId", e.target.value)}
                  >
                    <NativeSelectOption value="">
                      Без категорії
                    </NativeSelectOption>
                    {categories?.map((c) => (
                      <NativeSelectOption key={c._id} value={c._id}>
                        {c.name.uk}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </Field>
              ) : null}
              <Field>
                <FieldLabel htmlFor="album-slug">Адреса сторінки</FieldLabel>
                <InputGroup className="h-10">
                  <InputGroupAddon>
                    <InputGroupText>{labels.publicPath}/</InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput
                    id="album-slug"
                    value={form.slug}
                    placeholder={slugify(form.titleUk)}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        slug: e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9-]/g, "-"),
                        slugTouched: true,
                      }))
                    }
                    spellCheck={false}
                    autoCapitalize="none"
                  />
                </InputGroup>
              </Field>
            </FieldGroup>
          </Panel>
        </aside>
      </form>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Видалити «{form.titleUk}»?</AlertDialogTitle>
            <AlertDialogDescription>
              Альбом і {countLabel(kind, items.length)} зникнуть із сайту. Цю
              дію не можна скасувати.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-10">Скасувати</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="h-10"
              onClick={onDelete}
            >
              <Trash2Icon />
              Видалити
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminPage>
  );
}

function ItemsManager({
  kind,
  album,
  items,
}: {
  kind: AlbumKind;
  album: Doc<"albums">;
  items: Doc<"albumItems">[];
}) {
  const labels = albumLabels[kind];
  const addItems = useMutation(api.albums.addItems);
  const removeItems = useMutation(api.albums.removeItems);
  const reorderItems = useMutation(api.albums.reorderItems);
  const setCover = useMutation(api.albums.setCover);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<Id<"albumItems">>>(new Set());
  const [editing, setEditing] = useState<Doc<"albumItems"> | null>(null);

  const { jobs, start, busy } = useUploads({
    folder: labels.folder,
    kind: "image",
    onUploaded: async (files) => {
      try {
        await addItems({
          albumId: album._id,
          items: files.map((f) => ({ image: toMedia(f) })),
        });
        void refreshSite(["albums"]);
        toast.add({
          title: `Додано: ${countLabel(kind, files.length)}`,
          type: "success",
        });
      } catch (error) {
        toast.add({
          title: "Не вдалося додати",
          description: errorMessage(error),
          type: "error",
        });
      }
    },
  });

  async function run(action: () => Promise<unknown>) {
    try {
      await action();
      void refreshSite(["albums"]);
    } catch (error) {
      toast.add({
        title: "Не вдалося зберегти",
        description: errorMessage(error),
        type: "error",
      });
    }
  }

  function move(index: number, to: number) {
    if (to < 0 || to >= items.length) return;
    const ids = items.map((i) => i._id);
    const [id] = ids.splice(index, 1);
    ids.splice(to, 0, id);
    void run(() => reorderItems({ albumId: album._id, ids }));
  }

  function toggle(id: Id<"albumItems">) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <Panel
      title={`${labels.items} (${items.length})`}
      actions={
        items.length > 0 ? (
          selecting ? (
            <div className="flex gap-2">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="h-8"
                disabled={selected.size === 0}
                onClick={async () => {
                  await run(() =>
                    removeItems({ albumId: album._id, ids: [...selected] }),
                  );
                  setSelected(new Set());
                  setSelecting(false);
                }}
              >
                <Trash2Icon />
                Видалити ({selected.size})
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8"
                onClick={() => {
                  setSelecting(false);
                  setSelected(new Set());
                }}
              >
                <XIcon />
                Готово
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8"
              onClick={() => setSelecting(true)}
            >
              <CheckSquareIcon />
              Вибрати
            </Button>
          )
        ) : null
      }
    >
      <div className="flex flex-col gap-4">
        <DropZone kind="image" onFiles={start} disabled={busy}>
          <ImagePlusIcon className="size-6" />
          <span>
            <span className="font-semibold text-primary">Додайте фото</span> або
            перетягніть їх сюди
          </span>
          <span className="text-xs">{labels.itemsHint}</span>
        </DropZone>
        <UploadProgressList jobs={jobs} />

        {items.length > 0 ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {items.map((item, index) => {
              const isCover = album.cover?.url === item.image.url;
              const isSelected = selected.has(item._id);
              return (
                <li
                  key={item._id}
                  className={cn(
                    "flex flex-col border bg-background",
                    isSelected && "border-primary ring-2 ring-primary/40",
                  )}
                >
                  <button
                    type="button"
                    className="group relative aspect-square overflow-hidden bg-muted text-left"
                    onClick={() =>
                      selecting ? toggle(item._id) : setEditing(item)
                    }
                    aria-label={
                      selecting
                        ? `Вибрати: ${item.title?.uk || `${labels.item} ${index + 1}`}`
                        : `Редагувати: ${item.title?.uk || `${labels.item} ${index + 1}`}`
                    }
                  >
                    <Image
                      src={item.image.url}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 14rem, (min-width: 640px) 30vw, 50vw"
                      className="object-cover"
                    />
                    {selecting ? (
                      <span className="absolute top-2 left-2">
                        <Checkbox
                          checked={isSelected}
                          tabIndex={-1}
                          aria-hidden="true"
                          className="size-5 bg-background"
                        />
                      </span>
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100 group-focus-visible:bg-black/40 group-focus-visible:opacity-100">
                        <PencilIcon className="size-5" />
                      </span>
                    )}
                    {isCover ? (
                      <span className="absolute top-2 right-2 flex items-center gap-1 bg-brand px-1.5 py-0.5 text-[0.65rem] font-bold text-white uppercase">
                        <StarIcon className="size-3 fill-current" />
                        Обкладинка
                      </span>
                    ) : null}
                  </button>
                  <div className="flex items-center gap-1 p-1.5">
                    <span className="min-w-0 flex-1 truncate px-1 text-xs text-muted-foreground">
                      {item.title?.uk || (kind === "museum" ? "Без назви" : "")}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Раніше"
                      disabled={index === 0 || selecting}
                      onClick={() => move(index, index - 1)}
                    >
                      <ArrowLeftIcon />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Пізніше"
                      disabled={index === items.length - 1 || selecting}
                      onClick={() => move(index, index + 1)}
                    >
                      <ArrowRightIcon />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={
                        isCover ? "Це обкладинка" : "Зробити обкладинкою"
                      }
                      title={isCover ? "Обкладинка" : "Зробити обкладинкою"}
                      disabled={selecting || isCover}
                      onClick={() =>
                        run(() =>
                          setCover({ albumId: album._id, itemId: item._id }),
                        )
                      }
                    >
                      <StarIcon
                        className={cn(isCover && "fill-brand text-brand")}
                      />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      <ItemSheet
        kind={kind}
        item={editing}
        onClose={() => setEditing(null)}
        onRemove={(id) =>
          run(() => removeItems({ albumId: album._id, ids: [id] }))
        }
      />
    </Panel>
  );
}

function ItemSheet({
  kind,
  item,
  onClose,
  onRemove,
}: {
  kind: AlbumKind;
  item: Doc<"albumItems"> | null;
  onClose: () => void;
  onRemove: (id: Id<"albumItems">) => Promise<void>;
}) {
  return (
    <Sheet open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 sm:max-w-lg">
        {item ? (
          <ItemForm
            key={item._id}
            kind={kind}
            item={item}
            onClose={onClose}
            onRemove={onRemove}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function ItemForm({
  kind,
  item,
  onClose,
  onRemove,
}: {
  kind: AlbumKind;
  item: Doc<"albumItems">;
  onClose: () => void;
  onRemove: (id: Id<"albumItems">) => Promise<void>;
}) {
  const updateItem = useMutation(api.albums.updateItem);
  const [titleUk, setTitleUk] = useState(item.title?.uk ?? "");
  const [titleEn, setTitleEn] = useState(item.title?.en ?? "");
  const [descUk, setDescUk] = useState(item.description?.uk ?? "");
  const [descEn, setDescEn] = useState(item.description?.en ?? "");
  const [pending, setPending] = useState(false);
  const museum = kind === "museum";

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    // The sheet renders in a portal, but React still bubbles the submit to the album form.
    event.stopPropagation();
    setPending(true);
    try {
      await updateItem({
        id: item._id,
        title: { uk: titleUk, en: titleEn || undefined },
        description: { uk: descUk, en: descEn || undefined },
      });
      void refreshSite(["albums"]);
      toast.add({ title: "Збережено", type: "success" });
      onClose();
    } catch (error) {
      toast.add({
        title: "Не вдалося зберегти",
        description: errorMessage(error),
        type: "error",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex h-full flex-col">
      <SheetHeader className="border-b">
        <SheetTitle>{museum ? "Експонат" : "Фото"}</SheetTitle>
        <SheetDescription>
          {museum
            ? "Назва й опис показуються під фото експоната."
            : "Підпис необовʼязковий."}
        </SheetDescription>
      </SheetHeader>
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div className="relative aspect-[4/3] bg-muted">
          <Image
            src={item.image.url}
            alt=""
            fill
            sizes="32rem"
            className="object-contain"
          />
        </div>
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="item-title-uk">
              {museum ? "Назва" : "Підпис"} українською
            </FieldLabel>
            <Input
              id="item-title-uk"
              value={titleUk}
              onChange={(e) => setTitleUk(e.target.value)}
              className="h-10"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="item-title-en">
              {museum ? "Назва" : "Підпис"} англійською
            </FieldLabel>
            <Input
              id="item-title-en"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className="h-10"
              lang="en"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="item-desc-uk">Опис українською</FieldLabel>
            <Textarea
              id="item-desc-uk"
              value={descUk}
              onChange={(e) => setDescUk(e.target.value)}
              rows={museum ? 6 : 3}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="item-desc-en">Опис англійською</FieldLabel>
            <Textarea
              id="item-desc-en"
              value={descEn}
              onChange={(e) => setDescEn(e.target.value)}
              rows={museum ? 6 : 3}
              lang="en"
            />
          </Field>
        </FieldGroup>
      </div>
      <SheetFooter className="flex-row justify-between border-t">
        <Button
          type="button"
          variant="destructive"
          className="h-10"
          onClick={async () => {
            await onRemove(item._id);
            onClose();
          }}
        >
          <Trash2Icon />
          Видалити
        </Button>
        <Button type="submit" className="h-10 px-5" disabled={pending}>
          {pending ? <Spinner /> : <SaveIcon />}
          Зберегти
        </Button>
      </SheetFooter>
    </form>
  );
}
