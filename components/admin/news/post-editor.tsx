"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CopyIcon,
  ExternalLinkIcon,
  FileIcon,
  LanguagesIcon,
  MoreHorizontalIcon,
  SaveIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import type { NewsCategory } from "@/convex/model";
import { slugify } from "@/convex/lib/slug";
import { refreshSite } from "@/app/admin/actions";
import { emptyDoc } from "@/lib/rich-text";
import { AdminPage, Panel } from "@/components/admin/page";
import { errorMessage } from "@/components/admin/errors";
import { formatBytes, today } from "@/components/admin/format";
import { LocaleTabs, type EditLocale } from "@/components/admin/locale-tabs";
import {
  PublicationField,
  StatusBadge,
  toPublicationInput,
  type PublicationValue,
} from "@/components/admin/publication";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { DropZone, ImageField, UploadProgressList, useUploads } from "@/components/admin/upload-ui";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

export const categoryLabels: Record<NewsCategory, string> = {
  events: "Події",
  international: "Міжнародні звʼязки",
  articles: "Статті",
  studentLife: "Студентське життя",
};

type Media = { url: string; pathname?: string; width?: number; height?: number };
type Translation = { title: string; excerpt: string; body: string };
type PostImage = Media & { caption?: { uk: string; en?: string } };
type PostFile = Doc<"posts">["files"][number];

type FormState = {
  slug: string;
  slugTouched: boolean;
  category: NewsCategory;
  date: string;
  uk: Translation;
  enEnabled: boolean;
  en: Translation;
  cover?: Media;
  images: PostImage[];
  files: PostFile[];
  publication: PublicationValue;
};

const emptyTranslation = (): Translation => ({ title: "", excerpt: "", body: JSON.stringify(emptyDoc) });

function fromPost(post: Doc<"posts"> | null): FormState {
  if (!post) {
    return {
      slug: "",
      slugTouched: false,
      category: "events",
      date: today(),
      uk: emptyTranslation(),
      enEnabled: false,
      en: emptyTranslation(),
      images: [],
      files: [],
      publication: { status: "draft" },
    };
  }
  return {
    slug: post.slug,
    slugTouched: true,
    category: post.category,
    date: post.date,
    uk: post.uk,
    enEnabled: post.en !== undefined,
    en: post.en ?? emptyTranslation(),
    cover: post.cover,
    images: post.images,
    files: post.files,
    publication: { status: post.status, publishAt: post.publishAt },
  };
}

/** Loads the post (or starts a new one) and renders the form once. */
export function PostEditor({ id }: { id?: Id<"posts"> }) {
  const post = useQuery(api.posts.get, id ? { id } : "skip");
  if (id && post === undefined) return <EditorSkeleton />;
  if (id && post === null) {
    return (
      <AdminPage title="Новину не знайдено" back={{ href: "/admin/news", label: "Усі новини" }}>
        <p className="text-muted-foreground">Можливо, її вже видалили.</p>
      </AdminPage>
    );
  }
  return <PostForm key={id ?? "new"} post={post ?? null} />;
}

function PostForm({ post }: { post: Doc<"posts"> | null }) {
  const router = useRouter();
  const save = useMutation(api.posts.save);
  const remove = useMutation(api.posts.remove);
  const initial = useMemo(() => fromPost(post), [post]);
  const [form, setForm] = useState<FormState>(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [tab, setTab] = useState<EditLocale>("uk");
  const [pending, setPending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const dirty = JSON.stringify(form) !== saved;
  useUnsavedChangesWarning(dirty);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));
  const setT = (lang: EditLocale, patch: Partial<Translation>) =>
    setForm((f) => {
      const next = { ...f, [lang]: { ...f[lang], ...patch } };
      if (lang === "uk" && patch.title !== undefined && !f.slugTouched) next.slug = slugify(patch.title);
      return next;
    });

  // Keep the slug following the title for new posts until the editor edits it.
  const slugPreview = form.slug || slugify(form.uk.title);

  async function onSubmit(event?: FormEvent) {
    event?.preventDefault();
    if (!form.uk.title.trim()) {
      setTab("uk");
      toast.add({ title: "Заповніть заголовок українською", type: "error" });
      return;
    }
    if (form.enEnabled && !form.en.title.trim()) {
      setTab("en");
      toast.add({ title: "Заповніть заголовок англійською або приберіть англійську версію", type: "error" });
      return;
    }
    if (form.publication.status === "scheduled" && !form.publication.publishAt) {
      toast.add({ title: "Вкажіть дату і час публікації", type: "error" });
      return;
    }
    setPending(true);
    try {
      const result = await save({
        id: post?._id,
        slug: form.slug || undefined,
        category: form.category,
        date: form.date,
        uk: form.uk,
        en: form.enEnabled ? form.en : undefined,
        cover: form.cover ? toMediaFields(form.cover) : undefined,
        images: form.images.map((image) => ({ ...toMediaFields(image), caption: image.caption })),
        files: form.files,
        publication: toPublicationInput(form.publication),
      });
      const next = { ...form, slug: result.slug, slugTouched: true };
      setForm(next);
      setSaved(JSON.stringify(next));
      void refreshSite(["posts"]);
      toast.add({
        title: form.publication.status === "published" ? "Новину опубліковано" : "Збережено",
        type: "success",
      });
      if (!post) router.replace(`/admin/news/${result.id}`);
    } catch (error) {
      toast.add({ title: "Не вдалося зберегти", description: errorMessage(error), type: "error" });
    } finally {
      setPending(false);
    }
  }

  async function onDelete() {
    if (!post) return;
    try {
      await remove({ id: post._id });
      setSaved(JSON.stringify(form));
      void refreshSite(["posts"]);
      toast.add({ title: "Новину видалено", type: "success" });
      router.replace("/admin/news");
    } catch (error) {
      toast.add({ title: "Не вдалося видалити", description: errorMessage(error), type: "error" });
    }
  }

  const live = post?.status === "published";

  return (
    <form onSubmit={onSubmit} className="pb-24 md:pb-0">
      <AdminPage
        wide
        title={form.uk.title.trim() || (post ? "Без назви" : "Нова новина")}
        back={{ href: "/admin/news", label: "Усі новини" }}
        actions={
          <>
            {post ? <StatusBadge status={post.status} publishAt={post.publishAt} /> : null}
            {live ? (
              <Button
                variant="outline"
                className="h-10"
                nativeButton={false}
                render={<a href={`/news/${post.slug}`} target="_blank" rel="noopener noreferrer" />}
              >
                <ExternalLinkIcon />
                На сайті
              </Button>
            ) : null}
            {post ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button type="button" variant="outline" size="icon" className="size-10" aria-label="Інші дії" />
                  }
                >
                  <MoreHorizontalIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem variant="destructive" onClick={() => setConfirmDelete(true)}>
                    <Trash2Icon />
                    Видалити новину
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
            <Button type="submit" className="hidden h-10 px-5 md:inline-flex" disabled={pending || (!dirty && !!post)}>
              {pending ? <Spinner /> : <SaveIcon />}
              Зберегти
            </Button>
          </>
        }
      >
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="flex min-w-0 flex-col gap-6">
            <Panel>
              <LocaleTabs
                value={tab}
                onValueChange={setTab}
                hasEn={form.enEnabled}
                uk={<TranslationFields lang="uk" value={form.uk} onChange={(p) => setT("uk", p)} />}
                en={
                  form.enEnabled ? (
                    <div className="flex flex-col gap-4">
                      <TranslationFields lang="en" value={form.en} onChange={(p) => setT("en", p)} />
                      <Button
                        type="button"
                        variant="ghost"
                        className="h-9 self-start text-muted-foreground"
                        onClick={() => set("enEnabled", false)}
                      >
                        <XIcon />
                        Прибрати англійську версію
                      </Button>
                    </div>
                  ) : (
                    <Empty className="border border-dashed">
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <LanguagesIcon />
                        </EmptyMedia>
                        <EmptyTitle>Англійської версії ще немає</EmptyTitle>
                        <EmptyDescription>
                          Без неї новина показується лише на українській версії сайту.
                        </EmptyDescription>
                      </EmptyHeader>
                      <EmptyContent className="flex-row flex-wrap justify-center">
                        <Button type="button" className="h-10" onClick={() => set("enEnabled", true)}>
                          Додати англійську версію
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          className="h-10"
                          onClick={() => setForm((f) => ({ ...f, enEnabled: true, en: { ...f.uk } }))}
                        >
                          <CopyIcon />
                          Скопіювати українську для перекладу
                        </Button>
                      </EmptyContent>
                    </Empty>
                  )
                }
              />
            </Panel>

            <PostImagesPanel images={form.images} onChange={(images) => set("images", images)} />
            <PostFilesPanel files={form.files} onChange={(files) => set("files", files)} />
          </div>

          <aside className="flex flex-col gap-6 lg:sticky lg:top-6">
            <Panel title="Публікація">
              <PublicationField value={form.publication} onChange={(v) => set("publication", v)} />
            </Panel>
            <Panel title="Деталі">
              <FieldGroup className="gap-4">
                <Field>
                  <FieldLabel htmlFor="post-date">Дата новини</FieldLabel>
                  <Input
                    id="post-date"
                    type="date"
                    className="h-10"
                    value={form.date}
                    onChange={(e) => set("date", e.target.value)}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="post-category">Рубрика</FieldLabel>
                  <NativeSelect
                    id="post-category"
                    className="w-full [&_select]:h-10"
                    value={form.category}
                    onChange={(e) => set("category", e.target.value as NewsCategory)}
                  >
                    {Object.entries(categoryLabels).map(([value, label]) => (
                      <NativeSelectOption key={value} value={value}>
                        {label}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="post-slug">Адреса сторінки</FieldLabel>
                  <InputGroup className="h-10">
                    <InputGroupAddon>
                      <InputGroupText>/news/</InputGroupText>
                    </InputGroupAddon>
                    <InputGroupInput
                      id="post-slug"
                      value={form.slug}
                      placeholder={slugPreview}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                          slugTouched: true,
                        }))
                      }
                      spellCheck={false}
                      autoCapitalize="none"
                    />
                  </InputGroup>
                  <FieldDescription>
                    {live ? "Зміна адреси зламає старі посилання на новину." : "Складається з заголовка автоматично."}
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </Panel>
            <Panel title="Обкладинка" description="Для списку новин і соцмереж. Найкраще 3:2 або 16:9.">
              <ImageField
                value={form.cover}
                onChange={(cover) => set("cover", cover)}
                folder="posts"
                aspect="aspect-[3/2]"
              />
            </Panel>
          </aside>
        </div>
      </AdminPage>

      {/* Phones: the save button stays in reach. */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t bg-background/95 p-3 backdrop-blur md:hidden">
        <span className="flex-1 text-xs text-muted-foreground">{dirty ? "Є незбережені зміни" : "Усе збережено"}</span>
        <Button type="submit" className="h-11 px-6" disabled={pending || (!dirty && !!post)}>
          {pending ? <Spinner /> : <SaveIcon />}
          Зберегти
        </Button>
      </div>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Видалити новину?</AlertDialogTitle>
            <AlertDialogDescription>
              «{form.uk.title}» зникне з сайту в усіх мовах. Цю дію не можна скасувати.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-10">Скасувати</AlertDialogCancel>
            <AlertDialogAction variant="destructive" className="h-10" onClick={onDelete}>
              <Trash2Icon />
              Видалити
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
}

function toMediaFields(m: Media) {
  return { url: m.url, pathname: m.pathname, width: m.width, height: m.height };
}

function TranslationFields({
  lang,
  value,
  onChange,
}: {
  lang: EditLocale;
  value: Translation;
  onChange: (patch: Partial<Translation>) => void;
}) {
  const en = lang === "en";
  return (
    <FieldGroup className="gap-5">
      <Field>
        <FieldLabel htmlFor={`title-${lang}`}>{en ? "Title" : "Заголовок"}</FieldLabel>
        <Textarea
          id={`title-${lang}`}
          value={value.title}
          onChange={(e) => onChange({ title: e.target.value.replace(/\n/g, " ") })}
          rows={2}
          className="min-h-0 resize-none font-heading text-lg font-extrabold uppercase md:text-lg"
          placeholder={en ? "Post title" : "Про що новина?"}
          lang={lang}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`excerpt-${lang}`}>{en ? "Summary" : "Анотація"}</FieldLabel>
        <Textarea
          id={`excerpt-${lang}`}
          value={value.excerpt}
          onChange={(e) => onChange({ excerpt: e.target.value })}
          rows={3}
          placeholder={
            en
              ? "One or two sentences for the news list and social previews"
              : "Одне-два речення для списку новин і превʼю в соцмережах"
          }
          lang={lang}
        />
      </Field>
      <Field>
        <FieldLabel id={`body-label-${lang}`}>{en ? "Text" : "Текст"}</FieldLabel>
        <RichTextEditor
          value={value.body}
          onChange={(body) => onChange({ body })}
          labelledBy={`body-label-${lang}`}
          placeholder={en ? "Write the post…" : "Текст новини… Зображення можна вставити або перетягнути сюди."}
        />
      </Field>
    </FieldGroup>
  );
}

function move<T>(list: T[], from: number, to: number) {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function PostImagesPanel({ images, onChange }: { images: PostImage[]; onChange: (images: PostImage[]) => void }) {
  const { jobs, start, busy } = useUploads({
    folder: "posts",
    kind: "image",
    onUploaded: (uploaded) => onChange([...images, ...uploaded.map((f) => toMedia(f))]),
  });

  return (
    <Panel title="Фотографії до новини" description="Показуються галереєю під текстом.">
      <div className="flex flex-col gap-4">
        {images.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {images.map((image, index) => (
              <li key={image.url} className="flex flex-col border">
                <div className="relative aspect-[3/2] bg-muted">
                  <Image src={image.url} alt="" fill sizes="20rem" className="object-cover" />
                  <div className="absolute top-1.5 right-1.5 flex gap-1">
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="secondary"
                      aria-label="Вище"
                      disabled={index === 0}
                      onClick={() => onChange(move(images, index, index - 1))}
                    >
                      <ArrowUpIcon />
                    </Button>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="secondary"
                      aria-label="Нижче"
                      disabled={index === images.length - 1}
                      onClick={() => onChange(move(images, index, index + 1))}
                    >
                      <ArrowDownIcon />
                    </Button>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="secondary"
                      aria-label="Прибрати фото"
                      onClick={() => onChange(images.filter((_, i) => i !== index))}
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 p-2">
                  <Input
                    value={image.caption?.uk ?? ""}
                    onChange={(e) =>
                      onChange(
                        images.map((img, i) =>
                          i === index ? { ...img, caption: { uk: e.target.value, en: img.caption?.en } } : img,
                        ),
                      )
                    }
                    placeholder="Підпис"
                    aria-label="Підпис українською"
                    className="h-9"
                  />
                  <Input
                    value={image.caption?.en ?? ""}
                    onChange={(e) =>
                      onChange(
                        images.map((img, i) =>
                          i === index
                            ? { ...img, caption: { uk: img.caption?.uk ?? "", en: e.target.value || undefined } }
                            : img,
                        ),
                      )
                    }
                    placeholder="Caption (English)"
                    aria-label="Підпис англійською"
                    lang="en"
                    className="h-9"
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : null}
        <DropZone kind="image" onFiles={start} disabled={busy} />
        <UploadProgressList jobs={jobs} />
      </div>
    </Panel>
  );
}

function PostFilesPanel({ files, onChange }: { files: PostFile[]; onChange: (files: PostFile[]) => void }) {
  const { jobs, start, busy } = useUploads({
    folder: "files",
    kind: "file",
    onUploaded: (uploaded) =>
      onChange([
        ...files,
        ...uploaded.map((f) => ({
          url: f.url,
          pathname: f.pathname,
          size: f.size,
          contentType: f.contentType,
          name: { uk: f.originalName.replace(/\.[^.]+$/, "") },
        })),
      ]),
  });

  return (
    <Panel title="Файли" description="Документи для завантаження: положення, програми, презентації.">
      <div className="flex flex-col gap-4">
        {files.length > 0 ? (
          <ul className="flex flex-col divide-y border">
            {files.map((file, index) => (
              <li key={file.url} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center">
                <FileIcon className="hidden size-5 shrink-0 text-muted-foreground sm:block" />
                <div className="grid flex-1 gap-1.5 sm:grid-cols-2">
                  <Input
                    value={file.name.uk}
                    onChange={(e) =>
                      onChange(
                        files.map((f, i) => (i === index ? { ...f, name: { ...f.name, uk: e.target.value } } : f)),
                      )
                    }
                    aria-label="Назва файлу українською"
                    className="h-9"
                  />
                  <Input
                    value={file.name.en ?? ""}
                    onChange={(e) =>
                      onChange(
                        files.map((f, i) =>
                          i === index ? { ...f, name: { ...f.name, en: e.target.value || undefined } } : f,
                        ),
                      )
                    }
                    placeholder="Name (English)"
                    aria-label="Назва файлу англійською"
                    lang="en"
                    className="h-9"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <a href={file.url} target="_blank" rel="noopener noreferrer" className="link text-xs">
                    {file.size ? formatBytes(file.size) : "Відкрити"}
                  </a>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-9"
                    aria-label="Прибрати файл"
                    onClick={() => onChange(files.filter((_, i) => i !== index))}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
        <DropZone kind="file" onFiles={start} disabled={busy} />
        <UploadProgressList jobs={jobs} />
      </div>
    </Panel>
  );
}

function EditorSkeleton() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Skeleton className="h-10 w-72" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Skeleton className="h-[32rem]" />
        <Skeleton className="h-80" />
      </div>
    </main>
  );
}
