"use client";

import { useRef, useState, type ReactNode } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import {
  BoldIcon,
  Heading2Icon,
  Heading3Icon,
  Heading4Icon,
  ImageIcon,
  ItalicIcon,
  Link2Icon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  PilcrowIcon,
  QuoteIcon,
  Redo2Icon,
  StrikethroughIcon,
  TableIcon,
  UnderlineIcon,
  Undo2Icon,
  UnlinkIcon,
  SquarePlayIcon,
} from "lucide-react";
import { parseDoc, richTextExtensions } from "@/lib/rich-text";
import { uploadKinds, type UploadFolder } from "@/lib/uploads";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { Toggle } from "@/components/ui/toggle";
import { uploadFile, UploadError } from "./upload";

/**
 * The post body editor (free Tiptap). Stores Tiptap JSON as a string.
 * Pasted or dropped images are uploaded to Vercel Blob.
 */
export function RichTextEditor({
  value,
  onChange,
  placeholder = "Текст новини…",
  folder = "posts",
  labelledBy,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  folder?: UploadFolder;
  labelledBy?: string;
}) {
  const [uploading, setUploading] = useState(0);
  const editorRef = useRef<Editor | null>(null);

  async function insertImages(files: File[], at?: number) {
    const images = files.filter((f) => f.type.startsWith("image/"));
    if (images.length === 0) return;
    setUploading((n) => n + images.length);
    for (const file of images) {
      try {
        const uploaded = await uploadFile(file, { folder, kind: "image" });
        const chain = editorRef.current?.chain().focus();
        if (at !== undefined)
          chain?.insertContentAt(at, { type: "image", attrs: { src: uploaded.url, alt: "" } }).run();
        else chain?.setImage({ src: uploaded.url, alt: "" }).run();
      } catch (error) {
        toast.add({
          title: "Не вдалося вставити зображення",
          description: error instanceof UploadError ? error.message : undefined,
          type: "error",
        });
      } finally {
        setUploading((n) => n - 1);
      }
    }
  }

  const editor = useEditor({
    extensions: [...richTextExtensions, Placeholder.configure({ placeholder }), CharacterCount],
    content: parseDoc(value),
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    editorProps: {
      attributes: {
        class: "rich-text min-h-72 px-4 py-4 outline-none sm:px-5",
        ...(labelledBy ? { "aria-labelledby": labelledBy } : {}),
        "aria-multiline": "true",
        role: "textbox",
      },
      handlePaste: (_view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []);
        if (files.some((f) => f.type.startsWith("image/"))) {
          void insertImages(files);
          return true;
        }
        return false;
      },
      handleDrop: (view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []);
        if (!files.some((f) => f.type.startsWith("image/"))) return false;
        event.preventDefault();
        const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
        void insertImages(files, pos);
        return true;
      },
    },
    onCreate: ({ editor }) => {
      editorRef.current = editor;
    },
    onUpdate: ({ editor }) => onChange(JSON.stringify(editor.getJSON())),
  });

  return (
    <div className="flex flex-col border bg-background focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
      {editor ? (
        <Toolbar editor={editor} onPickImages={(files) => insertImages(files)} uploading={uploading > 0} />
      ) : (
        <div className="h-12 border-b" />
      )}
      <EditorContent editor={editor} />
      {editor ? <Footer editor={editor} /> : null}
    </div>
  );
}

function Footer({ editor }: { editor: Editor }) {
  const words = useEditorState({ editor, selector: (ctx) => ctx.editor.storage.characterCount.words() as number });
  return <div className="border-t px-4 py-1.5 text-right text-xs text-muted-foreground tabular-nums">{words} слів</div>;
}

function ToolButton({
  label,
  pressed,
  onClick,
  disabled,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Toggle
      size="sm"
      pressed={pressed ?? false}
      onPressedChange={() => onClick()}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="size-9 aria-pressed:bg-accent aria-pressed:text-accent-foreground sm:size-8"
    >
      {children}
    </Toggle>
  );
}

function Toolbar({
  editor,
  onPickImages,
  uploading,
}: {
  editor: Editor;
  onPickImages: (files: File[]) => void;
  uploading: boolean;
}) {
  const imageInput = useRef<HTMLInputElement>(null);
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      paragraph: e.isActive("paragraph"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      h4: e.isActive("heading", { level: 4 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      linkHref: (e.getAttributes("link").href as string | undefined) ?? "",
      table: e.isActive("table"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();

  return (
    <div
      role="toolbar"
      aria-label="Форматування"
      className="sticky top-14 z-10 flex flex-wrap items-center gap-0.5 border-b bg-background/95 p-1.5 backdrop-blur md:top-0"
    >
      <ToolButton label="Скасувати" onClick={() => c().undo().run()} disabled={!state.canUndo}>
        <Undo2Icon />
      </ToolButton>
      <ToolButton label="Повторити" onClick={() => c().redo().run()} disabled={!state.canRedo}>
        <Redo2Icon />
      </ToolButton>
      <Separator orientation="vertical" className="mx-1 h-6" />
      <ToolButton label="Звичайний текст" pressed={state.paragraph} onClick={() => c().setParagraph().run()}>
        <PilcrowIcon />
      </ToolButton>
      <ToolButton label="Заголовок" pressed={state.h2} onClick={() => c().toggleHeading({ level: 2 }).run()}>
        <Heading2Icon />
      </ToolButton>
      <ToolButton label="Підзаголовок" pressed={state.h3} onClick={() => c().toggleHeading({ level: 3 }).run()}>
        <Heading3Icon />
      </ToolButton>
      <ToolButton label="Малий заголовок" pressed={state.h4} onClick={() => c().toggleHeading({ level: 4 }).run()}>
        <Heading4Icon />
      </ToolButton>
      <Separator orientation="vertical" className="mx-1 h-6" />
      <ToolButton label="Жирний" pressed={state.bold} onClick={() => c().toggleBold().run()}>
        <BoldIcon />
      </ToolButton>
      <ToolButton label="Курсив" pressed={state.italic} onClick={() => c().toggleItalic().run()}>
        <ItalicIcon />
      </ToolButton>
      <ToolButton label="Підкреслений" pressed={state.underline} onClick={() => c().toggleUnderline().run()}>
        <UnderlineIcon />
      </ToolButton>
      <ToolButton label="Закреслений" pressed={state.strike} onClick={() => c().toggleStrike().run()}>
        <StrikethroughIcon />
      </ToolButton>
      <LinkButton editor={editor} active={state.link} href={state.linkHref} />
      <Separator orientation="vertical" className="mx-1 h-6" />
      <ToolButton label="Маркований список" pressed={state.bullet} onClick={() => c().toggleBulletList().run()}>
        <ListIcon />
      </ToolButton>
      <ToolButton label="Нумерований список" pressed={state.ordered} onClick={() => c().toggleOrderedList().run()}>
        <ListOrderedIcon />
      </ToolButton>
      <ToolButton label="Цитата" pressed={state.quote} onClick={() => c().toggleBlockquote().run()}>
        <QuoteIcon />
      </ToolButton>
      <ToolButton label="Роздільник" onClick={() => c().setHorizontalRule().run()}>
        <MinusIcon />
      </ToolButton>
      <Separator orientation="vertical" className="mx-1 h-6" />
      <input
        ref={imageInput}
        type="file"
        accept={uploadKinds.image.accept}
        multiple
        className="sr-only"
        onChange={(e) => {
          onPickImages(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      <ToolButton label="Зображення" onClick={() => imageInput.current?.click()} disabled={uploading}>
        {uploading ? <Spinner /> : <ImageIcon />}
      </ToolButton>
      <TableMenu editor={editor} active={state.table} />
      <YoutubeButton editor={editor} />
    </div>
  );
}

function LinkButton({ editor, active, href }: { editor: Editor; active: boolean; href: string }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");

  function apply() {
    const value = url.trim();
    if (!value) editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else {
      const withProtocol = /^(https?:|mailto:|tel:|\/)/.test(value) ? value : `https://${value}`;
      editor.chain().focus().extendMarkRange("link").setLink({ href: withProtocol }).run();
    }
    setOpen(false);
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setUrl(href);
      }}
    >
      <PopoverTrigger
        render={
          <Toggle
            size="sm"
            pressed={active}
            aria-label="Посилання"
            title="Посилання"
            className="size-9 aria-pressed:bg-accent aria-pressed:text-accent-foreground sm:size-8"
          />
        }
      >
        <Link2Icon />
      </PopoverTrigger>
      <PopoverContent className="w-80" align="start">
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            // The popover renders in a portal, but React still bubbles the submit to the post form.
            e.stopPropagation();
            apply();
          }}
        >
          <label htmlFor="link-url" className="text-xs font-semibold">
            Адреса посилання
          </label>
          <Input
            id="link-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
            className="h-9"
            autoFocus
            inputMode="url"
          />
          <div className="flex justify-end gap-2">
            {active ? (
              <Button
                type="button"
                variant="ghost"
                className="h-9"
                onClick={() => {
                  editor.chain().focus().extendMarkRange("link").unsetLink().run();
                  setOpen(false);
                }}
              >
                <UnlinkIcon />
                Прибрати
              </Button>
            ) : null}
            <Button type="submit" className="h-9">
              Застосувати
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

function YoutubeButton({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Toggle
            size="sm"
            pressed={false}
            aria-label="Відео YouTube"
            title="Відео YouTube"
            className="size-9 aria-pressed:bg-accent aria-pressed:text-accent-foreground sm:size-8"
          />
        }
      >
        <SquarePlayIcon />
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            // The popover renders in a portal, but React still bubbles the submit to the post form.
            e.stopPropagation();
            const ok = editor.chain().focus().setYoutubeVideo({ src: url.trim() }).run();
            if (!ok) {
              toast.add({ title: "Це не схоже на посилання YouTube", type: "error" });
              return;
            }
            setUrl("");
            setOpen(false);
          }}
        >
          <label htmlFor="youtube-url" className="text-xs font-semibold">
            Посилання на відео YouTube
          </label>
          <Input
            id="youtube-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=…"
            className="h-9"
            autoFocus
            inputMode="url"
          />
          <Button type="submit" className="h-9 self-end">
            Вставити
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

function TableMenu({ editor, active }: { editor: Editor; active: boolean }) {
  const c = () => editor.chain().focus();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Toggle
            size="sm"
            pressed={active}
            aria-label="Таблиця"
            title="Таблиця"
            className="size-9 aria-pressed:bg-accent aria-pressed:text-accent-foreground sm:size-8"
          />
        }
      >
        <TableIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={cn("min-w-52")}>
        <DropdownMenuItem onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
          Вставити таблицю 3 × 3
        </DropdownMenuItem>
        {active ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => c().addRowAfter().run()}>Додати рядок нижче</DropdownMenuItem>
            <DropdownMenuItem onClick={() => c().addColumnAfter().run()}>Додати стовпець праворуч</DropdownMenuItem>
            <DropdownMenuItem onClick={() => c().deleteRow().run()}>Видалити рядок</DropdownMenuItem>
            <DropdownMenuItem onClick={() => c().deleteColumn().run()}>Видалити стовпець</DropdownMenuItem>
            <DropdownMenuItem onClick={() => c().toggleHeaderRow().run()}>Рядок заголовків</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => c().deleteTable().run()}>
              Видалити таблицю
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
