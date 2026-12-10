"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  EyeOffIcon,
  GripVerticalIcon,
  PlusIcon,
  SaveIcon,
  Trash2Icon,
  UserRoundIcon,
  UsersRoundIcon,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { refreshSite } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { AdminPage } from "@/components/admin/page";
import { errorMessage } from "@/components/admin/errors";
import { ImageField } from "@/components/admin/upload-ui";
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
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";

type Member = Doc<"staff">;

export function StaffScreen() {
  const staff = useQuery(api.staff.adminList);
  // Reorder locally at once, so the row stays where it was dropped while the mutation runs.
  const reorder = useMutation(api.staff.reorder).withOptimisticUpdate((store, { ids }) => {
    const current = store.getQuery(api.staff.adminList, {});
    if (!current) return;
    const byId = new Map(current.map((m) => [m._id, m]));
    store.setQuery(
      api.staff.adminList,
      {},
      ids.flatMap((id) => byId.get(id) ?? []),
    );
  });
  const setVisible = useMutation(api.staff.setVisible);
  const [editing, setEditing] = useState<Member | "new" | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function run(action: () => Promise<unknown>) {
    try {
      await action();
      void refreshSite(["staff"]);
    } catch (error) {
      toast.add({ title: "Не вдалося зберегти", description: errorMessage(error), type: "error" });
    }
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!staff || !over || active.id === over.id) return;
    const from = staff.findIndex((m) => m._id === active.id);
    const to = staff.findIndex((m) => m._id === over.id);
    if (from < 0 || to < 0) return;
    void run(() => reorder({ ids: arrayMove(staff, from, to).map((m) => m._id) }));
  }

  const nameOf = (id: UniqueIdentifier) => staff?.find((m) => m._id === id)?.name.uk ?? "";
  const positionOf = (id: UniqueIdentifier) => (staff?.findIndex((m) => m._id === id) ?? 0) + 1;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Узято: ${nameOf(active.id)}, позиція ${positionOf(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${nameOf(active.id)} переміщено на позицію ${positionOf(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `${nameOf(active.id)} поставлено на позицію ${positionOf(over.id)}.` : undefined,
    onDragCancel: ({ active }) => `Переміщення скасовано: ${nameOf(active.id)}.`,
  };

  return (
    <AdminPage
      title="Викладачі"
      description="Команда кафедри в розділі «Наша команда» на головній сторінці, у цьому порядку. Перетягніть рядок за ручку, щоб змінити порядок. Приховані не показуються на сайті."
      actions={
        <Button className="h-10 px-4" onClick={() => setEditing("new")}>
          <PlusIcon />
          Додати
        </Button>
      }
    >
      {staff === undefined ? (
        <div className="flex flex-col gap-2 border bg-background p-4">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : staff.length === 0 ? (
        <Empty className="border bg-background">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <UsersRoundIcon />
            </EmptyMedia>
            <EmptyTitle>Список порожній</EmptyTitle>
            <EmptyDescription>Додайте викладачів кафедри, щоб вони зʼявилися на головній.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button className="h-10" onClick={() => setEditing("new")}>
              <PlusIcon />
              Додати викладача
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="border bg-background">
          <DndContext
            id="staff-order"
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
            onDragEnd={onDragEnd}
            accessibility={{ announcements, screenReaderInstructions }}
          >
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-10 pl-2">
                    <span className="sr-only">Перетягнути</span>
                  </TableHead>
                  <TableHead className="w-8 text-center">№</TableHead>
                  <TableHead>Викладач</TableHead>
                  <TableHead className="w-24 pr-4 text-right">На сайті</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <SortableContext items={staff.map((m) => m._id)} strategy={verticalListSortingStrategy}>
                  {staff.map((member, index) => (
                    <StaffRow
                      key={member._id}
                      member={member}
                      index={index}
                      onEdit={() => setEditing(member)}
                      onVisible={(visible) => run(() => setVisible({ id: member._id, visible }))}
                    />
                  ))}
                </SortableContext>
              </TableBody>
            </Table>
          </DndContext>
        </div>
      )}

      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent className="w-full gap-0 sm:max-w-lg">
          {editing !== null ? (
            <MemberForm
              key={editing === "new" ? "new" : editing._id}
              member={editing === "new" ? null : editing}
              onClose={() => setEditing(null)}
            />
          ) : null}
        </SheetContent>
      </Sheet>
    </AdminPage>
  );
}

const screenReaderInstructions = {
  draggable:
    "Щоб перемістити, натисніть пробіл або Enter, змініть позицію стрілками вгору й униз, потім знову натисніть пробіл або Enter. Escape скасовує.",
};

function StaffRow({
  member,
  index,
  onEdit,
  onVisible,
}: {
  member: Member;
  index: number;
  onEdit: () => void;
  onVisible: (visible: boolean) => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: member._id,
  });

  return (
    <TableRow
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "relative bg-background",
        !member.visible && "bg-muted/50",
        isDragging && "z-10 bg-background shadow-lg ring-1 ring-border hover:bg-background",
      )}
    >
      <TableCell className="w-10 pl-2">
        <button
          ref={setActivatorNodeRef}
          type="button"
          className="flex size-9 cursor-grab touch-none items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:cursor-grabbing"
          aria-label={`Перетягнути: ${member.name.uk}`}
          {...attributes}
          {...listeners}
        >
          <GripVerticalIcon className="size-4" />
        </button>
      </TableCell>
      <TableCell className="w-8 text-center text-xs text-muted-foreground tabular-nums">{index + 1}</TableCell>
      <TableCell className="max-w-0 py-2">
        <button
          type="button"
          onClick={onEdit}
          className="flex w-full min-w-0 items-center gap-3 text-left focus-visible:outline-none sm:gap-4 [&:focus-visible_.name]:underline"
        >
          <span
            className={cn(
              "relative aspect-[250/320] w-12 shrink-0 overflow-hidden bg-muted sm:w-14",
              !member.visible && "opacity-50",
            )}
          >
            {member.photo ? (
              <Image src={member.photo.url} alt="" fill sizes="3.5rem" className="object-cover" />
            ) : (
              <UserRoundIcon className="absolute inset-0 m-auto size-5 text-muted-foreground/50" />
            )}
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="name truncate text-sm font-semibold hover:underline">{member.name.uk}</span>
            <span className="truncate text-xs text-muted-foreground">
              {[member.degree?.uk, member.role.uk].filter(Boolean).join(", ")}
            </span>
            <span className="flex gap-1">
              {!member.name.en ? (
                <Badge variant="outline" className="h-4 px-1.5 text-[0.65rem]">
                  без EN
                </Badge>
              ) : null}
              {!member.visible ? (
                <Badge variant="secondary" className="h-4 px-1.5 text-[0.65rem]">
                  <EyeOffIcon data-icon="inline-start" />
                  прихований
                </Badge>
              ) : null}
            </span>
          </span>
        </button>
      </TableCell>
      <TableCell className="w-24 pr-4 text-right">
        <Switch
          checked={member.visible}
          onCheckedChange={onVisible}
          aria-label={`Показувати на сайті: ${member.name.uk}`}
        />
      </TableCell>
    </TableRow>
  );
}

function MemberForm({ member, onClose }: { member: Member | null; onClose: () => void }) {
  const save = useMutation(api.staff.save);
  const remove = useMutation(api.staff.remove);
  const [name, setName] = useState({ uk: member?.name.uk ?? "", en: member?.name.en ?? "" });
  const [degree, setDegree] = useState({ uk: member?.degree?.uk ?? "", en: member?.degree?.en ?? "" });
  const [role, setRole] = useState({ uk: member?.role.uk ?? "", en: member?.role.en ?? "" });
  const [photo, setPhoto] = useState(member?.photo);
  const [visible, setVisible] = useState(member?.visible ?? true);
  const [pending, setPending] = useState(false);
  const [confirm, setConfirm] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      await save({
        id: member?._id,
        name: { uk: name.uk, en: name.en || undefined },
        degree: degree.uk || degree.en ? { uk: degree.uk, en: degree.en || undefined } : undefined,
        role: { uk: role.uk, en: role.en || undefined },
        photo: photo
          ? { url: photo.url, pathname: photo.pathname, width: photo.width, height: photo.height }
          : undefined,
        visible,
      });
      void refreshSite(["staff"]);
      toast.add({ title: member ? "Збережено" : "Додано", type: "success" });
      onClose();
    } catch (error) {
      toast.add({ title: "Не вдалося зберегти", description: errorMessage(error), type: "error" });
    } finally {
      setPending(false);
    }
  }

  const pair = (
    id: string,
    label: string,
    value: { uk: string; en: string },
    onChange: (v: { uk: string; en: string }) => void,
    required: boolean,
    hint?: string,
  ) => (
    <FieldSet className="gap-2">
      <FieldLegend variant="label">{label}</FieldLegend>
      {hint ? <FieldDescription>{hint}</FieldDescription> : null}
      <Input
        id={`${id}-uk`}
        value={value.uk}
        onChange={(e) => onChange({ ...value, uk: e.target.value })}
        placeholder="Українською"
        aria-label={`${label} українською`}
        className="h-10"
        required={required}
      />
      <Input
        id={`${id}-en`}
        value={value.en}
        onChange={(e) => onChange({ ...value, en: e.target.value })}
        placeholder="English"
        aria-label={`${label} англійською`}
        className="h-10"
        lang="en"
      />
    </FieldSet>
  );

  return (
    <form onSubmit={onSubmit} className="flex h-full flex-col">
      <SheetHeader className="border-b">
        <SheetTitle>{member ? member.name.uk : "Новий викладач"}</SheetTitle>
        <SheetDescription>Як на картці в розділі «Наша команда».</SheetDescription>
      </SheetHeader>
      <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-4">
        <div className="grid gap-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
          <ImageField
            value={photo}
            onChange={setPhoto}
            folder="staff"
            aspect="aspect-[250/320]"
            label="Фото"
            hint="Портрет 250×320 або більше"
          />
          <FieldGroup className="gap-4">
            {pair("name", "Імʼя", name, setName, true, "Українською: прізвище, імʼя, по батькові.")}
          </FieldGroup>
        </div>
        {pair(
          "degree",
          "Науковий ступінь і звання",
          degree,
          setDegree,
          false,
          "Напр. «к.т.н., доцент». Необовʼязково.",
        )}
        {pair("role", "Посада", role, setRole, true, "Напр. «Доцент кафедри 407».")}
        <Field orientation="horizontal" className="border p-3">
          <Switch id="member-visible" checked={visible} onCheckedChange={setVisible} />
          <FieldLabel htmlFor="member-visible" className="font-normal">
            Показувати на сайті
          </FieldLabel>
        </Field>
        {!name.en ? (
          <p className="text-xs text-muted-foreground">
            Без англійського імені викладача не видно на англійській версії сайту.
          </p>
        ) : null}
      </div>
      <SheetFooter className="flex-row justify-between border-t">
        {member ? (
          <Button type="button" variant="destructive" className="h-10" onClick={() => setConfirm(true)}>
            <Trash2Icon />
            Видалити
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" className="h-10 px-5" disabled={pending}>
          {pending ? <Spinner /> : <SaveIcon />}
          Зберегти
        </Button>
      </SheetFooter>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Видалити {member?.name.uk}?</AlertDialogTitle>
            <AlertDialogDescription>
              Щоб тимчасово прибрати людину з сайту, краще вимкніть «Показувати на сайті».
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-10">Скасувати</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="h-10"
              onClick={async () => {
                if (!member) return;
                try {
                  await remove({ id: member._id });
                  void refreshSite(["staff"]);
                  onClose();
                } catch (error) {
                  toast.add({ title: "Не вдалося видалити", description: errorMessage(error), type: "error" });
                }
              }}
            >
              Видалити
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
}
