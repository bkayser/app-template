import { requireAdmin } from "@/lib/session";

/** Closes the whole /admin tree to non-admins. Each admin action still calls requireAdmin itself. */
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  return <div className="space-y-6">{children}</div>;
}
