import type { Metadata } from "next";
import { AlbumList } from "@/components/admin/albums/album-list";

/** Behind sign-in and waits on the session, so not an instant navigation. */
export const instant = false;

export const metadata: Metadata = { title: "Галереї" };

export default function Page() {
  return <AlbumList kind="gallery" />;
}
