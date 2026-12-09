"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUpRightIcon, MenuIcon, XIcon } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { LanguageSwitch } from "@/components/site/language-switch";
import { Logo } from "@/components/site/logo";
import {
  admissionsLink,
  contactLink,
  departmentLinks,
  galleryLink,
  newsLink,
  studentLinks,
  type NavLink,
} from "@/components/site/navigation";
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
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { studentProjects, studentServices } from "@/lib/site";
import { cn } from "@/lib/utils";

const allHrefs = [admissionsLink, newsLink, galleryLink, contactLink, ...departmentLinks, ...studentLinks]
  .map((link) => link.href)
  .filter((href) => !href.includes("#"));

function matches(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The current page's link, preferring the most specific one (/news/international over /news). */
function isActive(pathname: string, href: string) {
  if (href.includes("#") || !matches(pathname, href)) return false;
  return !allHrefs.some((other) => other.length > href.length && other.startsWith(href) && matches(pathname, other));
}

export function SiteHeader() {
  const t = useTranslations("Nav");
  const tc = useTranslations("Common");
  const locale = useLocale() as "uk" | "en";
  const pathname = usePathname();
  const overHero = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  // The open dropdown. Base UI keeps it open across client-side navigation (the header never
  // remounts), so picking a link, or arriving on another page any other way, closes it.
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const closeMenu = () => setOpenMenu(null);
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpenMenu(null);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const transparent = overHero && !scrolled;
  const compact = scrolled;

  // Old-site nav: small uppercase labels, green carets, a solid green box
  // for the current page.
  const triggerClass = cn(
    navigationMenuTriggerStyle(),
    "h-10 rounded-sm bg-transparent px-3.5 text-[0.8125rem] font-medium tracking-wide uppercase",
    // The vendored trigger tints itself grey on hover, focus and while open; the old site never
    // did, so the background is pinned here (! beats every state variant at once).
    "bg-transparent! [&_svg]:-top-[1.5px] [&_svg]:size-3.5 [&_svg]:text-brand",
    // Old-site hover: the whole item fills green with white text, like the current page's box.
    "hover:bg-primary! hover:text-primary-foreground! focus-visible:bg-primary! focus-visible:text-primary-foreground! hover:[&_svg]:text-current",
    "data-popup-open:bg-primary! data-popup-open:text-primary-foreground! data-popup-open:[&_svg]:text-current",
    transparent ? "text-white" : "text-foreground/75",
  );

  // Dropdown rows highlight the same way.
  const menuRowClass =
    "hover:bg-primary! hover:text-primary-foreground! focus:bg-primary! focus:text-primary-foreground! hover:[&_svg]:text-current! focus:[&_svg]:text-current!";

  const linkClass = (active: boolean) =>
    cn(triggerClass, active && "bg-primary! text-primary-foreground! [&_svg]:text-current");

  const externalLink = (href: string, label: string) => (
    <li key={href}>
      <NavigationMenuLink
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={closeMenu}
        className={cn("items-start justify-between gap-3 leading-snug", menuRowClass)}
      >
        {label}
        <ArrowUpRightIcon className="mt-0.5 text-muted-foreground" aria-hidden="true" />
        <span className="sr-only">{tc("opensInNewTab")}</span>
      </NavigationMenuLink>
    </li>
  );

  const menuHeading = (label: string) => (
    <p className="border-t px-2.5 pt-3 pb-1 text-[0.7rem] font-semibold tracking-wider text-muted-foreground uppercase">
      {label}
    </p>
  );

  const logoClass = cn(
    "col-start-1 row-start-1 transition-[height,opacity] duration-300 ease-out motion-reduce:transition-none",
    compact ? "h-10 xl:h-12" : "h-11 xl:h-14",
  );

  const groupActive = (links: NavLink[]) => links.some((link) => isActive(pathname, link.href));

  const navLink = (link: NavLink) => {
    const active = isActive(pathname, link.href);
    return (
      <NavigationMenuItem key={link.key}>
        <NavigationMenuLink
          render={<Link href={link.href} />}
          active={active}
          aria-current={active ? "page" : undefined}
          className={linkClass(active)}
        >
          {t(link.key)}
        </NavigationMenuLink>
      </NavigationMenuItem>
    );
  };

  const menuLink = (link: NavLink) => {
    const active = isActive(pathname, link.href);
    return (
      <li key={link.key}>
        <NavigationMenuLink
          render={<Link href={link.href} />}
          active={active}
          aria-current={active ? "page" : undefined}
          onClick={closeMenu}
          className={cn("data-active:text-primary", menuRowClass)}
        >
          {t(link.key)}
        </NavigationMenuLink>
      </li>
    );
  };

  return (
    <header
      data-site-header
      className={cn(
        // Tall at the top of the page; once scrolled it slides up into a compact bar. The margin
        // grows by what the height loses (same timing), so the page below never moves.
        "sticky top-0 z-40 h-(--header-h) transition-[height,margin-bottom,background-color,box-shadow] duration-300 ease-out motion-reduce:transition-none",
        compact && "mb-[calc(var(--header-h)-var(--header-h-compact))] h-(--header-h-compact)",
        transparent
          ? "bg-transparent text-white"
          : "bg-background/95 text-foreground shadow-[inset_0_-1px_0_var(--color-border),0_2px_10px_-4px_rgb(0_0_0/0.12)] backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        {/*
          Both logos are always loaded and stacked; switching between the white one (over the
          home hero) and the dark one only crossfades, so the header never flashes or resizes.
        */}
        <Link href="/" className="relative mr-4 grid shrink-0 py-1" aria-label={t("home")}>
          <Logo inverted eager alt="" className={cn(logoClass, !transparent && "opacity-0")} />
          <Logo eager alt={tc("department")} className={cn(logoClass, transparent && "opacity-0")} />
        </Link>

        <NavigationMenu
          aria-label={t("mainNav")}
          className="ml-auto hidden xl:flex"
          align="center"
          value={openMenu}
          onValueChange={(value) => setOpenMenu((value as string | null) ?? null)}
        >
          <NavigationMenuList className="gap-1">
            {navLink(admissionsLink)}
            <NavigationMenuItem value="department">
              <NavigationMenuTrigger className={linkClass(groupActive(departmentLinks))}>
                {t("department")}
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[26rem] grid-cols-2 gap-0.5 p-1">{departmentLinks.map(menuLink)}</ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem value="students">
              <NavigationMenuTrigger className={linkClass(groupActive(studentLinks))}>
                {t("students")}
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="grid w-80 gap-1 p-1">
                  <ul className="grid gap-0.5">{studentLinks.map(menuLink)}</ul>
                  {menuHeading(t("studentServices"))}
                  <ul className="grid gap-0.5">
                    {studentServices.map((service) => externalLink(service.href, service.title[locale]))}
                  </ul>
                  {menuHeading(t("studentProjects"))}
                  <ul className="grid gap-0.5">
                    {studentProjects.map((project) => externalLink(project.href, project.title[locale]))}
                  </ul>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
            {navLink(newsLink)}
            {navLink(galleryLink)}
            {navLink(contactLink)}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="-mr-2 ml-auto flex items-center gap-1 xl:mr-0 xl:ml-3">
          {/* Hover fills green with a white icon, like the nav items, so it reads on the green hero too. */}
          <SocialLinks
            className="hidden gap-0 xl:flex"
            iconClassName="size-5"
            itemClassName={cn(
              "rounded-sm hover:bg-primary! hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground",
              transparent ? "text-white" : "text-foreground/60",
            )}
          />
          <LanguageSwitch
            className={cn(
              "rounded-sm hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground",
              transparent ? "text-white" : "text-foreground/75",
            )}
          />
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
  const rowClass = "flex min-h-11 items-center rounded-sm px-3 text-base font-medium transition-colors hover:bg-muted";

  const item = (link: NavLink) => (
    <li key={link.key}>
      <SheetClose
        nativeButton={false}
        render={<Link href={link.href} />}
        aria-current={isActive(pathname, link.href) ? "page" : undefined}
        className={cn(rowClass, isActive(pathname, link.href) && "bg-primary text-primary-foreground hover:bg-primary")}
      >
        {t(link.key)}
      </SheetClose>
    </li>
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="size-11 hover:bg-current/10 hover:text-current xl:hidden"
            aria-label={t("openMenu")}
          />
        }
      >
        <MenuIcon className="size-6" />
      </SheetTrigger>
      <SheetContent side="right" showCloseButton={false} className="w-full max-w-sm gap-0 overflow-y-auto sm:max-w-sm">
        {/* Same height as the site header, with the close button where the menu button was. */}
        <SheetHeader className="sticky top-0 z-10 h-(--header-h-compact) shrink-0 flex-row items-center justify-between border-b bg-popover px-4 py-0">
          <SheetTitle className="font-heading text-base">{t("menu")}</SheetTitle>
          <SheetClose render={<Button variant="ghost" size="icon" className="size-11" aria-label={t("closeMenu")} />}>
            <XIcon className="size-6" />
          </SheetClose>
        </SheetHeader>
        <nav aria-label={t("mainNav")} className="flex flex-col gap-4 p-4">
          <ul className="flex flex-col gap-0.5">
            {item({ key: "home", href: "/" })}
            {[admissionsLink, newsLink, galleryLink, contactLink].map(item)}
          </ul>
          {(
            [
              ["department", departmentLinks],
              ["students", studentLinks],
            ] as const
          ).map(([key, links]) => (
            <div key={key} className="flex flex-col gap-4">
              <Separator />
              <div>
                <p className="px-3 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  {t(key)}
                </p>
                <ul className="flex flex-col gap-0.5">
                  {links.map(item)}
                  {key === "students"
                    ? studentServices.map((service) => (
                        <li key={service.href}>
                          <SheetClose
                            nativeButton={false}
                            render={<a href={service.href} target="_blank" rel="noopener noreferrer" />}
                            className={cn(rowClass, "justify-between gap-3")}
                          >
                            {service.title[locale]}
                            <ArrowUpRightIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                            <span className="sr-only">{tc("opensInNewTab")}</span>
                          </SheetClose>
                        </li>
                      ))
                    : null}
                </ul>
              </div>
            </div>
          ))}
          <Separator />
          <div className="flex items-center justify-between px-1">
            <SocialLinks itemClassName="rounded-sm hover:bg-muted" />
            <LanguageSwitch className="h-11 rounded-sm px-2 hover:bg-muted" />
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
