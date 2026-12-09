import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

export function EmptyState({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  title: ReactNode;
  description: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Empty className="rounded-none border-y bg-muted/50 py-20">
      <EmptyHeader>
        <EmptyMedia
          variant="icon"
          className="size-16 rounded-full bg-primary text-primary-foreground [&_svg:not([class*='size-'])]:size-7"
        >
          <Icon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle className="font-heading text-lg font-extrabold uppercase">{title}</EmptyTitle>
        <EmptyDescription className="text-base">{description}</EmptyDescription>
      </EmptyHeader>
      {children ? <EmptyContent>{children}</EmptyContent> : null}
    </Empty>
  );
}
