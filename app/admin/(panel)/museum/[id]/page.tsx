import type { Metadata } from "next";
import { AlbumEditorRoute } from "@/components/admin/editor-routes";

/** Behind sign-in and waits on the session, so not an instant navigation. */
export const instant = false;

export const metadata: Metadata = { title: "Редагування колекції" };

export default function Page() {
  return <AlbumEditorRoute kind="museum" />;
}
