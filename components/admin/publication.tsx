"use client";

import { useId, useState } from "react";
import { CalendarClockIcon, CircleDashedIcon, GlobeIcon } from "lucide-react";
import type { PublicationStatus } from "@/convex/model";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { formatDateTime, toDateTimeLocal } from "./format";

export type PublicationValue = { status: PublicationStatus; publishAt?: number };

export function StatusBadge({ status, publishAt }: PublicationValue) {
  if (status === "published") return <Badge>Опубліковано</Badge>;
  if (status === "scheduled") {
    return (
      <Badge
        variant="outline"
        className="border-brand-blue/40 text-brand-blue"
        title={publishAt ? formatDateTime(publishAt) : undefined}
      >
        <CalendarClockIcon data-icon="inline-start" />
        {publishAt ? formatDateTime(publishAt) : "Заплановано"}
      </Badge>
    );
  }
  return <Badge variant="secondary">Чернетка</Badge>;
}

const options = [
  { value: "draft", label: "Чернетка", hint: "Видно лише в редакторській", icon: CircleDashedIcon },
  { value: "published", label: "Опублікувати", hint: "Одразу зʼявиться на сайті", icon: GlobeIcon },
  { value: "scheduled", label: "Запланувати", hint: "Зʼявиться у вказаний час", icon: CalendarClockIcon },
] as const;

/** Draft / publish now / publish later. */
export function PublicationField({
  value,
  onChange,
}: {
  value: PublicationValue;
  onChange: (value: PublicationValue) => void;
}) {
  const id = useId();
  // The earliest time the picker offers: when the form opened is close enough.
  const [openedAt] = useState(() => Date.now());
  const defaultLater = () => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    d.setHours(9, 0, 0, 0);
    return d.getTime();
  };

  return (
    <div className="flex flex-col gap-3">
      <RadioGroup
        value={value.status}
        onValueChange={(status) =>
          onChange({
            status: status as PublicationStatus,
            publishAt:
              status === "scheduled"
                ? value.publishAt && value.publishAt > Date.now()
                  ? value.publishAt
                  : defaultLater()
                : value.publishAt,
          })
        }
        className="gap-2"
      >
        {options.map((option) => (
          <label
            key={option.value}
            htmlFor={`${id}-${option.value}`}
            className={cn(
              "flex cursor-pointer items-start gap-3 border px-3 py-2.5 transition-colors hover:bg-muted/60",
              value.status === option.value && "border-primary bg-accent/60",
            )}
          >
            <RadioGroupItem id={`${id}-${option.value}`} value={option.value} className="mt-0.5" />
            <span className="flex flex-col">
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                <option.icon className="size-3.5" />
                {option.label}
              </span>
              <span className="text-xs text-muted-foreground">{option.hint}</span>
            </span>
          </label>
        ))}
      </RadioGroup>
      {value.status === "scheduled" ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-at`} className="text-xs font-semibold">
            Дата і час публікації
          </label>
          <Input
            id={`${id}-at`}
            type="datetime-local"
            className="h-10"
            value={value.publishAt ? toDateTimeLocal(value.publishAt) : ""}
            min={toDateTimeLocal(openedAt)}
            onChange={(e) => {
              const ms = e.target.value ? new Date(e.target.value).getTime() : undefined;
              onChange({ status: "scheduled", publishAt: ms });
            }}
            required
          />
          <span className="text-xs text-muted-foreground">За вашим місцевим часом.</span>
        </div>
      ) : null}
    </div>
  );
}

/** What to send to the backend. */
export function toPublicationInput(value: PublicationValue) {
  if (value.status === "scheduled" && value.publishAt)
    return { status: "scheduled" as const, publishAt: value.publishAt };
  if (value.status === "draft") return { status: "draft" as const };
  return { status: "published" as const };
}
