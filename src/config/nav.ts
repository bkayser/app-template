import { Home, Palette, Users, type LucideIcon } from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Shown to admins only. The page still authorizes itself; this only hides the link. */
  adminOnly?: boolean;
  /** One of the links in a phone's bottom bar, when there are too many for all to fit. */
  phone?: boolean;
};

/** NEW APP: the sidebar. The first item whose href prefixes the current path is highlighted. */
export const NAV: NavItem[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/admin", label: "Admin", icon: Users, adminOnly: true },
  { href: "/styleguide", label: "Style guide", icon: Palette, adminOnly: true },
];

export function navFor(isAdmin: boolean): NavItem[] {
  return NAV.filter((item) => isAdmin || !item.adminOnly);
}

/** Whether a link is the current page or holds it. Home holds every page, so only its own path marks it. */
export function isCurrent(href: string, pathname: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** As many links as a phone's bottom bar holds, counting More. */
const BAR = 5;

/**
 * A phone's bottom bar: every link when they fit, otherwise the ones marked `phone`, with the
 * rest under More. NEW APP: with more than five links, mark the four that matter most on a phone.
 */
export function phoneNav(items: NavItem[]): { bar: NavItem[]; more: NavItem[] } {
  if (items.length <= BAR) return { bar: items, more: [] };
  const bar = items.filter((i) => i.phone).slice(0, BAR - 1);
  return { bar, more: items.filter((i) => !bar.includes(i)) };
}
