import { AdminShell } from "@/components/admin/admin-shell";

/** Every signed-in page (the proxy sends signed-out visitors to /admin/login). */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
