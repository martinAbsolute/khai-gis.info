import type { Metadata } from "next";
import { StaffScreen } from "@/components/admin/staff/staff-screen";

/** Behind sign-in and waits on the session, so not an instant navigation. */
export const instant = false;

export const metadata: Metadata = { title: "Викладачі" };

export default function StaffPage() {
  return <StaffScreen />;
}
