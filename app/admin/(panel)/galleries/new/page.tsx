import type { Metadata } from "next";
import { AlbumEditor } from "@/components/admin/albums/album-editor";

/** Behind sign-in and waits on the session, so not an instant navigation. */
export const instant = false;

export const metadata: Metadata = { title: "Нова галерея" };

export default function Page() {
  return <AlbumEditor kind="gallery" />;
}
