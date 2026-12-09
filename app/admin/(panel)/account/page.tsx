import type { Metadata } from "next";
import { AccountScreen } from "@/components/admin/account-screen";

/** Behind sign-in and waits on the session, so not an instant navigation. */
export const instant = false;

export const metadata: Metadata = { title: "Мій акаунт" };

export default function AccountPage() {
  return <AccountScreen />;
}
