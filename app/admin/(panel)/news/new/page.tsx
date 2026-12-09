import type { Metadata } from "next";
import { PostEditor } from "@/components/admin/news/post-editor";

/** Behind sign-in and waits on the session, so not an instant navigation. */
export const instant = false;

export const metadata: Metadata = { title: "Нова новина" };

export default function NewPostPage() {
  return <PostEditor />;
}
