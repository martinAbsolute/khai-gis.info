"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { ChevronsUpDownIcon, ExternalLinkIcon, LogOutIcon, UserRoundIcon } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Logo } from "@/components/site/logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { adminNav, isActive } from "./nav";

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <AdminSidebar />
      <SidebarInset className="min-w-0 bg-muted">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur md:hidden">
          <SidebarTrigger className="size-10" aria-label="Меню" />
          <Link href="/admin" className="flex items-center">
            <Logo alt="ХАІ ГІС — огляд" className="h-8" eager />
          </Link>
        </header>
        <div className="flex flex-1 flex-col">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function AdminSidebar() {
  const pathname = usePathname();
  const me = useQuery(api.users.me);
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b">
        <Link
          href="/admin"
          onClick={() => setOpenMobile(false)}
          className="flex items-center gap-3 px-1 py-1.5 group-data-[collapsible=icon]:justify-center"
        >
          <Logo alt="" className="h-9 shrink-0 group-data-[collapsible=icon]:h-6" eager />
          <span className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="font-heading text-xs font-black tracking-wide text-brand-blue uppercase">Редакторам</span>
            <span className="text-xs text-muted-foreground">khai-gis.info</span>
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {adminNav.map((group, index) => {
          const items = group.items.filter((item) => !item.adminOnly || me?.role === "admin");
          if (items.length === 0) return null;
          return (
            <SidebarGroup key={group.label ?? index}>
              {group.label ? <SidebarGroupLabel>{group.label}</SidebarGroupLabel> : null}
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={isActive(pathname, item.href)}
                        tooltip={item.title}
                        className="h-10 md:h-8"
                        render={<Link href={item.href} onClick={() => setOpenMobile(false)} />}
                      >
                        <item.icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
      </SidebarContent>
      <SidebarFooter className="border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Відкрити сайт"
              className="h-10 md:h-8"
              render={<a href="/" target="_blank" rel="noopener noreferrer" />}
            >
              <ExternalLinkIcon />
              <span>Відкрити сайт</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <AccountMenu me={me} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function AccountMenu({ me }: { me: { username: string; role: "admin" | "editor" } | null | undefined }) {
  const router = useRouter();
  const { signOut } = useAuthActions();
  const { setOpenMobile } = useSidebar();

  async function onSignOut() {
    await signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton size="lg" className="data-popup-open:bg-sidebar-accent" />
        }
      >
        <span className="flex size-8 shrink-0 items-center justify-center bg-primary font-heading text-sm font-black text-primary-foreground uppercase">
          {me ? me.username.slice(0, 1) : <UserRoundIcon className="size-4" />}
        </span>
        <span className="grid min-w-0 flex-1 text-left leading-tight">
          {me ? (
            <>
              <span className="truncate text-sm font-semibold">{me.username}</span>
              <span className="truncate text-xs text-muted-foreground">
                {me.role === "admin" ? "Адміністратор" : "Редактор"}
              </span>
            </>
          ) : (
            <>
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="mt-1 h-3 w-16" />
            </>
          )}
        </span>
        <ChevronsUpDownIcon className="ml-auto size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{me?.username}</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => {
            setOpenMobile(false);
            router.push("/admin/account");
          }}
        >
          <UserRoundIcon />
          Мій акаунт
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onSignOut}>
          <LogOutIcon />
          Вийти
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
