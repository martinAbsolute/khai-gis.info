"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUpRightIcon, MenuIcon } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { LanguageSwitch } from "@/components/site/language-switch";
import { Logo } from "@/components/site/logo";
import { primaryLinks, sectionLinks, type NavLink } from "@/components/site/navigation";
import { SocialLinks } from "@/components/site/social-links";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { studentProjects } from "@/lib/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const t = useTranslations("Nav");
  const tc = useTranslations("Common");
  const locale = useLocale() as "uk" | "en";
  const pathname = usePathname();
  const overHero = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const transparent = overHero && !scrolled;

  // Old-site nav: small uppercase labels, green carets, a solid green box
  // for the current page.
  const triggerClass = cn(
    navigationMenuTriggerStyle(),
    "h-9 rounded-sm bg-transparent px-3 text-[0.8rem] font-medium tracking-wide uppercase",
    "hover:bg-transparent focus:bg-transparent data-popup-open:bg-transparent data-open:bg-transparent [&_svg]:size-3.5 [&_svg]:text-brand",
    transparent
      ? "text-white hover:text-brand data-popup-open:text-brand"
      : "text-foreground/75 hover:text-primary data-popup-open:text-primary",
  );

  const linkClass = (active: boolean) =>
    cn(
      triggerClass,
      active &&
        "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary data-active:bg-primary data-active:hover:bg-primary data-active:focus:bg-primary",
    );

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-[background-color,box-shadow,border-color] duration-300",
        transparent
          ? "border-b border-transparent bg-transparent text-white"
          : "border-b border-border bg-background/95 text-foreground shadow-[0_2px_10px_-4px_rgb(0_0_0/0.12)] backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0 rounded-md" aria-label={t("home")}>
          <Logo inverted={transparent} eager alt={tc("department")} className="h-12" />
        </Link>

        <NavigationMenu aria-label={t("mainNav")} className="ml-auto hidden xl:flex" align="center">
          <NavigationMenuList className="gap-1">
            {primaryLinks.map((link) => (
              <NavigationMenuItem key={link.key}>
                <NavigationMenuLink
                  render={<Link href={link.href} />}
                  active={isActive(pathname, link.href)}
                  aria-current={isActive(pathname, link.href) ? "page" : undefined}
                  className={linkClass(isActive(pathname, link.href))}
                >
                  {t(link.key)}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
            <NavigationMenuItem>
              <NavigationMenuTrigger className={triggerClass}>{t("studentProjects")}</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-80 gap-0.5 p-1">
                  {studentProjects.map((project) => (
                    <li key={project.href}>
                      <NavigationMenuLink
                        href={project.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="items-start justify-between gap-3 leading-snug"
                      >
                        {project.title[locale]}
                        <ArrowUpRightIcon className="mt-0.5 text-muted-foreground" aria-hidden="true" />
                        <span className="sr-only">{tc("opensInNewTab")}</span>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuTrigger className={triggerClass}>{t("sections")}</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[26rem] grid-cols-2 gap-0.5 p-1">
                  {sectionLinks.map((link) => (
                    <li key={link.key}>
                      <NavigationMenuLink render={<Link href={link.href} />}>{t(link.key)}</NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink
                render={<Link href="/contact" />}
                active={isActive(pathname, "/contact")}
                aria-current={isActive(pathname, "/contact") ? "page" : undefined}
                className={linkClass(isActive(pathname, "/contact"))}
              >
                {t("contacts")}
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        <div className="ml-auto flex items-center gap-2 xl:ml-2">
          <SocialLinks
            className="hidden xl:flex"
            itemClassName={transparent ? "text-white hover:text-brand" : "text-foreground/60 hover:text-primary"}
          />
          <LanguageSwitch />
          <MobileMenu pathname={pathname} />
        </div>
      </div>
    </header>
  );
}

function MobileMenu({ pathname }: { pathname: string }) {
  const t = useTranslations("Nav");
  const tc = useTranslations("Common");
  const locale = useLocale() as "uk" | "en";
  const [open, setOpen] = useState(false);

  const item = (link: NavLink) => (
    <li key={link.key}>
      <SheetClose
        nativeButton={false}
        render={<Link href={link.href} />}
        aria-current={isActive(pathname, link.href) ? "page" : undefined}
        className={cn(
          "flex min-h-11 items-center rounded-sm px-3 text-base font-medium transition-colors hover:bg-muted",
          isActive(pathname, link.href) && "bg-primary text-primary-foreground hover:bg-primary",
        )}
      >
        {t(link.key)}
      </SheetClose>
    </li>
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="xl:hidden hover:bg-current/10 hover:text-current" aria-label={t("openMenu")} />
        }
      >
        <MenuIcon className="size-5" />
      </SheetTrigger>
      <SheetContent side="right" className="w-full max-w-sm gap-0 overflow-y-auto sm:max-w-sm">
        <SheetHeader className="border-b">
          <SheetTitle className="font-heading text-base">{t("menu")}</SheetTitle>
        </SheetHeader>
        <nav aria-label={t("mainNav")} className="flex flex-col gap-4 p-4">
          <ul className="flex flex-col gap-0.5">
            {item({ key: "home", href: "/" })}
            {primaryLinks.map(item)}
            {item({ key: "contacts", href: "/contact" })}
          </ul>
          <Separator />
          <div>
            <p className="px-3 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {t("sections")}
            </p>
            <ul className="flex flex-col gap-0.5">{sectionLinks.map(item)}</ul>
          </div>
          <Separator />
          <div>
            <p className="px-3 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {t("studentProjects")}
            </p>
            <ul className="flex flex-col gap-0.5">
              {studentProjects.map((project) => (
                <li key={project.href}>
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center justify-between gap-3 rounded-sm px-3 py-2 text-sm transition-colors hover:bg-muted"
                  >
                    {project.title[locale]}
                    <ArrowUpRightIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="sr-only">{tc("opensInNewTab")}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <Separator />
          <div className="flex items-center justify-between px-1">
            <SocialLinks />
            <LanguageSwitch />
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
