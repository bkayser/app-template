import { Home, Palette, Users, type LucideIcon } from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Shown to admins only. The page still authorizes itself; this only hides the link. */
  adminOnly?: boolean;
};

/** NEW APP: the sidebar. The first item whose href prefixes the current path is highlighted. */
export const NAV: NavItem[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/admin", label: "Admin", icon: Users, adminOnly: true },
  { href: "/styleguide", label: "Style guide", icon: Palette, adminOnly: true },
];
