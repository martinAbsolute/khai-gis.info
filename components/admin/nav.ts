import {
  GaugeIcon,
  ImagesIcon,
  LandmarkIcon,
  NewspaperIcon,
  UserRoundCogIcon,
  UsersRoundIcon,
  type LucideIcon,
} from "lucide-react";

export type AdminNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  /** Only admins see it. */
  adminOnly?: boolean;
  /** Where "new" goes, for the quick-add menu on the overview. */
  createHref?: string;
  createLabel?: string;
};

/**
 * The admin's sections. Add a future section (e.g. diploma showcase) by
 * adding an entry here and a folder under app/admin/(panel).
 */
export const adminNav: Array<{ label?: string; items: AdminNavItem[] }> = [
  { items: [{ title: "Огляд", href: "/admin", icon: GaugeIcon }] },
  {
    label: "Вміст сайту",
    items: [
      {
        title: "Новини",
        href: "/admin/news",
        icon: NewspaperIcon,
        createHref: "/admin/news/new",
        createLabel: "Новина",
      },
      {
        title: "Галереї",
        href: "/admin/galleries",
        icon: ImagesIcon,
        createHref: "/admin/galleries/new",
        createLabel: "Галерея",
      },
      {
        title: "Музей",
        href: "/admin/museum",
        icon: LandmarkIcon,
        createHref: "/admin/museum/new",
        createLabel: "Колекція музею",
      },
      { title: "Викладачі", href: "/admin/staff", icon: UsersRoundIcon },
    ],
  },
  {
    label: "Адміністрування",
    items: [{ title: "Користувачі", href: "/admin/users", icon: UserRoundCogIcon, adminOnly: true }],
  },
];

export function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}
