import type { Metadata } from "next";
import { NewsList } from "@/components/admin/news/news-list";

/** Behind sign-in and waits on the session, so not an instant navigation. */
export const instant = false;

export const metadata: Metadata = { title: "Новини" };

export default function AdminNewsPage() {
  return <NewsList />;
}
