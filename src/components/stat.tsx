import { cn } from "@/lib/utils";

/**
 * One headline number. `tone="attention"` marks the one figure on the page that needs
 * action; use it for at most one stat in a row.
 */
export function Stat({ label, value, note, tone = "default", className }: { label: string; value: React.ReactNode; note?: React.ReactNode; tone?: "default" | "attention"; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-lg border px-4 py-3",
        tone === "attention" ? "border-warning-edge bg-warning shadow-[inset_0_-3px_0_color-mix(in_srgb,var(--warning-edge)_35%,transparent)]" : "border-input bg-card shadow-well",
        className,
      )}
    >
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className={cn("num mt-0.5 text-3xl leading-tight font-semibold tracking-tight", tone === "attention" && "text-warning-foreground")}>{value}</div>
      {note && <div className="text-xs text-muted-foreground">{note}</div>}
    </div>
  );
}

/** A labelled progress bar for "x of y" figures. */
export function Meter({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-16 shrink-0">{label}</span>
      <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
        <span className="block h-full bg-brand-mark" style={{ width: `${max ? Math.round((value / max) * 100) : 0}%` }} />
      </span>
      <span className="num shrink-0 text-right font-medium whitespace-nowrap">
        {value} of {max}
      </span>
    </div>
  );
}
