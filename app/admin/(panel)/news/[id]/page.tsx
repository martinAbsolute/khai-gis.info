import type { Metadata } from "next";
import { PostEditorRoute } from "@/components/admin/editor-routes";

/** Behind sign-in and waits on the session, so not an instant navigation. */
export const instant = false;

export const metadata: Metadata = { title: "Редагування новини" };

export default function EditPostPage() {
  return <PostEditorRoute />;
}
