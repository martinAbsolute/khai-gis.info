"use client";

import Link from "next/link";
import { TriangleAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

/** Something threw while rendering an admin page (a bad link, a lost connection). */
export default function AdminError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16">
      <Empty className="border bg-background">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <TriangleAlertIcon />
          </EmptyMedia>
          <EmptyTitle>Не вдалося відкрити сторінку</EmptyTitle>
          <EmptyDescription>Можливо, посилання застаріло або зʼєднання перервалося.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="flex-row justify-center">
          <Button className="h-10" onClick={() => retry()}>
            Спробувати ще раз
          </Button>
          <Button variant="outline" className="h-10" nativeButton={false} render={<Link href="/admin" />}>
            До огляду
          </Button>
        </EmptyContent>
      </Empty>
    </main>
  );
}
