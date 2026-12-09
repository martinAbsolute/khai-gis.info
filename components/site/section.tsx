import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)} {...props} />;
}

/** The old site's section title: green bar, uppercase blue title, grey description. */
export function SectionHeading({
  title,
  description,
  align = "center",
  id,
  className,
  descriptionClassName,
  as: Heading = "h2",
}: {
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "start";
  id?: string;
  className?: string;
  descriptionClassName?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div
      className={cn(
        "flex max-w-3xl flex-col gap-5",
        align === "center" ? "mx-auto items-center text-center" : "items-start",
        className,
      )}
    >
      <span aria-hidden="true" className="title-bar" />
      <Heading
        id={id}
        className="font-heading text-[min(2.25rem,calc((100vw-2rem)/12))] leading-[1.05] font-black tracking-tight text-brand-blue uppercase sm:text-[2.6rem]"
      >
        {title}
      </Heading>
      {description ? (
        <p className={cn("max-w-2xl text-base leading-relaxed text-muted-foreground", descriptionClassName)}>
          {description}
        </p>
      ) : null}
    </div>
  );
}

/** Title at the top of inner pages: left-aligned (only the home page centres its sections). */
export function PageHeader({
  title,
  description,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Container className="pt-14 pb-4 sm:pt-20">
      <SectionHeading as="h1" align="start" title={title} description={description} />
      {children ? <div className="mt-8">{children}</div> : null}
    </Container>
  );
}
