import type { Metadata } from "next";
import { UsersScreen } from "@/components/admin/users/users-screen";

/** Behind sign-in and waits on the session, so not an instant navigation. */
export const instant = false;

export const metadata: Metadata = { title: "Користувачі" };

export default function UsersPage() {
  return <UsersScreen />;
}
