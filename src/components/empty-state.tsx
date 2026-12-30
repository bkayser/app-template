import type { LucideIcon } from "lucide-react";

/** What a list shows when it has nothing: say why, and offer the one next step. */
export function EmptyState({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-input px-6 py-10 text-center">
      <span className="grid size-11 place-items-center rounded-lg border border-input bg-table-head shadow-well">
        <Icon className="size-5 text-muted-foreground" aria-hidden />
      </span>
      <p className="mt-1 font-semibold">{title}</p>
      {children && <p className="max-w-sm text-sm text-muted-foreground">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
