"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState, type DragEvent, type ReactNode } from "react";
import { ImagePlusIcon, RefreshCwIcon, Trash2Icon, UploadIcon } from "lucide-react";
import type { UploadFolder, UploadKind } from "@/lib/uploads";
import { uploadKinds } from "@/lib/uploads";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/components/ui/toast";
import { uploadFile, UploadError, type UploadedFile } from "./upload";

type Media = { url: string; pathname?: string; width?: number; height?: number };

export type UploadJob = { id: string; name: string; percent: number };

/**
 * Upload several files, three at a time, reporting each one's progress.
 * Calls `onUploaded` once per finished file, in the order they were picked.
 */
export function useUploads({
  folder,
  kind,
  onUploaded,
}: {
  folder: UploadFolder;
  kind: UploadKind;
  onUploaded: (files: UploadedFile[]) => void | Promise<void>;
}) {
  const [jobs, setJobs] = useState<UploadJob[]>([]);
  // Uploads finish after re-renders: always hand results to the latest callback.
  const onUploadedRef = useRef(onUploaded);
  useEffect(() => {
    onUploadedRef.current = onUploaded;
  });

  const start = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;
      const batch = files.map((file) => ({ id: crypto.randomUUID(), name: file.name, percent: 0 }));
      setJobs((current) => [...current, ...batch]);
      const results: Array<UploadedFile | null> = new Array(files.length).fill(null);
      let next = 0;
      async function worker() {
        while (next < files.length) {
          const index = next++;
          const job = batch[index];
          try {
            results[index] = await uploadFile(files[index], {
              folder,
              kind,
              onProgress: (percent) =>
                setJobs((current) => current.map((j) => (j.id === job.id ? { ...j, percent } : j))),
            });
          } catch (error) {
            toast.add({
              title: "Не вдалося завантажити",
              description: error instanceof UploadError ? error.message : `«${job.name}»: перевірте зʼєднання.`,
              type: "error",
            });
          } finally {
            setJobs((current) => current.filter((j) => j.id !== job.id));
          }
        }
      }
      await Promise.all([worker(), worker(), worker()]);
      const done = results.filter((r): r is UploadedFile => r !== null);
      if (done.length > 0) await onUploadedRef.current(done);
    },
    [folder, kind],
  );

  return { jobs, start, busy: jobs.length > 0 };
}

export function UploadProgressList({ jobs }: { jobs: UploadJob[] }) {
  if (jobs.length === 0) return null;
  return (
    <ul className="flex flex-col gap-2" aria-live="polite">
      {jobs.map((job) => (
        <li key={job.id} className="flex flex-col gap-1 text-xs">
          <span className="flex justify-between gap-2">
            <span className="truncate">{job.name}</span>
            <span className="text-muted-foreground tabular-nums">{Math.round(job.percent)}%</span>
          </span>
          <Progress value={job.percent} />
        </li>
      ))}
    </ul>
  );
}

/** A drop area that also opens the file picker. */
export function DropZone({
  kind,
  multiple = true,
  onFiles,
  disabled,
  children,
  className,
}: {
  kind: UploadKind;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  disabled?: boolean;
  children?: ReactNode;
  className?: string;
}) {
  const inputId = useId();
  const [over, setOver] = useState(false);

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    if (disabled) return;
    const files = Array.from(event.dataTransfer.files);
    onFiles(multiple ? files : files.slice(0, 1));
  }

  return (
    <label
      htmlFor={inputId}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed bg-muted/40 px-4 py-6 text-center text-sm text-muted-foreground transition-colors focus-within:border-primary hover:border-primary hover:bg-accent/50",
        over && "border-primary bg-accent",
        disabled && "pointer-events-none opacity-60",
        className,
      )}
    >
      <input
        id={inputId}
        type="file"
        className="sr-only"
        accept={uploadKinds[kind].accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          onFiles(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      {children ?? (
        <>
          <UploadIcon className="size-5" />
          <span>
            <span className="font-semibold text-primary">Оберіть файли</span> або перетягніть їх сюди
          </span>
        </>
      )}
    </label>
  );
}

/** One picture (a cover, a portrait): preview plus replace and remove. */
export function ImageField({
  value,
  onChange,
  folder,
  aspect = "aspect-video",
  label = "Завантажити зображення",
  hint,
}: {
  value: Media | undefined;
  onChange: (value: Media | undefined) => void;
  folder: UploadFolder;
  aspect?: string;
  label?: string;
  hint?: string;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const { jobs, start, busy } = useUploads({
    folder,
    kind: "image",
    onUploaded: (files) => {
      const [file] = files;
      onChange({ url: file.url, pathname: file.pathname, width: file.width, height: file.height });
    },
  });

  if (!value || busy) {
    return (
      <div className="flex flex-col gap-2">
        <DropZone kind="image" multiple={false} onFiles={(files) => start(files)} disabled={busy} className={aspect}>
          <ImagePlusIcon className="size-6" />
          <span className="font-semibold text-primary">{label}</span>
          {hint ? <span className="text-xs">{hint}</span> : null}
        </DropZone>
        <UploadProgressList jobs={jobs} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className={cn("relative overflow-hidden border bg-muted", aspect)}>
        <Image src={value.url} alt="" fill sizes="(min-width: 1024px) 20rem, 100vw" className="object-cover" />
      </div>
      <input
        ref={fileInput}
        type="file"
        accept={uploadKinds.image.accept}
        className="sr-only"
        onChange={(e) => {
          start(Array.from(e.target.files ?? []).slice(0, 1));
          e.target.value = "";
        }}
      />
      <div className="flex gap-2">
        <Button type="button" variant="outline" className="h-9 flex-1" onClick={() => fileInput.current?.click()}>
          <RefreshCwIcon />
          Замінити
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="h-9"
          onClick={() => onChange(undefined)}
          aria-label="Прибрати зображення"
        >
          <Trash2Icon />
        </Button>
      </div>
    </div>
  );
}
