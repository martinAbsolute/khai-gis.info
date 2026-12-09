import type { Metadata } from "next";
import { Overview } from "@/components/admin/overview";

/** Behind sign-in and waits on the session, so not an instant navigation. */
export const instant = false;

export const metadata: Metadata = { title: "Огляд" };

export default function AdminHome() {
  return <Overview />;
}
