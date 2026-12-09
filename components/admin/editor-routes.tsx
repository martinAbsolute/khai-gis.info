"use client";

import { useParams } from "next/navigation";
import type { Id } from "@/convex/_generated/dataModel";
import type { AlbumKind } from "@/convex/model";
import { AlbumEditor } from "@/components/admin/albums/album-editor";
import { PostEditor } from "@/components/admin/news/post-editor";

/** Editors opened by id from the URL (`/admin/news/[id]` and the like). */
export function PostEditorRoute() {
  const { id } = useParams<{ id: string }>();
  return <PostEditor id={id as Id<"posts">} />;
}

export function AlbumEditorRoute({ kind }: { kind: AlbumKind }) {
  const { id } = useParams<{ id: string }>();
  return <AlbumEditor kind={kind} id={id as Id<"albums">} />;
}
