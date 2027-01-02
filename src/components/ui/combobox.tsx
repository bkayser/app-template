"use client";

import * as React from "react";
import { Combobox as C } from "@base-ui/react/combobox";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

// 16px below md and 44px tall on a touch screen, for the same reasons as Input.
const inputCls =
  "w-full rounded-lg border border-input bg-card px-3 py-1.5 pr-8 text-base md:text-sm pointer-coarse:min-h-11 " +
  " outline-none focus:ring-2 focus:ring-ring/50" +
  " disabled:pointer-events-none disabled:opacity-50";

// The var fallback matters: before base-ui sets --available-height on first
// open, an unfallbacked min() is invalid, so the popup is measured at its full
// natural height. Inside a short dialog that makes floating-ui flip the popup
// above the input and shove it to the top of the viewport. A bounded fallback
// keeps it anchored to the input and scrolling internally.
const popupCls =
  "max-h-[min(16rem,var(--available-height,16rem))] w-[var(--anchor-width)] overflow-auto rounded-lg border border-edge bg-popover py-1 text-popover-foreground shadow-window outline-none";

const itemCls =
  "flex cursor-default select-none items-center justify-between gap-2 px-3 py-1.5 text-base outline-none md:text-sm pointer-coarse:min-h-11" +
  " hover:bg-muted data-[highlighted]:bg-muted data-[disabled]:opacity-50 data-[disabled]:pointer-events-none";

interface ComboboxItemProps {
  value: string;
  children?: React.ReactNode;
  disabled?: boolean;
  /** Optional decoration shown after the label in the dropdown list only. */
  badge?: React.ReactNode;
}

export const ComboboxItem: React.FC<ComboboxItemProps> = () => null;

interface ComboboxProps {
  value?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function Combobox({
  value,
  onValueChange,
  placeholder = "Select…",
  disabled,
  className,
  children,
}: ComboboxProps) {
  const entries = React.useMemo(() => {
    const out: { value: string; label: string; disabled: boolean; badge?: React.ReactNode }[] = [];
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement<ComboboxItemProps>(child)) return;
      const p = child.props;
      if (p.value === undefined) return;
      out.push({
        value: p.value,
        label: typeof p.children === "string" ? p.children : String(p.children ?? p.value),
        disabled: Boolean(p.disabled),
        badge: p.badge,
      });
    });
    return out;
  }, [children]);

  const items = React.useMemo(() => entries.map((e) => e.value), [entries]);

  const labelMap = React.useMemo(() => {
    const m = new Map<string, string>();
    for (const e of entries) m.set(e.value, e.label);
    return m;
  }, [entries]);

  const disabledSet = React.useMemo(
    () => new Set(entries.filter((e) => e.disabled).map((e) => e.value)),
    [entries],
  );

  const badgeMap = React.useMemo(() => {
    const m = new Map<string, React.ReactNode>();
    for (const e of entries) if (e.badge != null) m.set(e.value, e.badge);
    return m;
  }, [entries]);

  const itemToStringLabel = React.useCallback(
    (v: string) => labelMap.get(v) ?? v,
    [labelMap],
  );

  return (
    <C.Root
      items={items}
      value={value ?? null}
      onValueChange={(v) => onValueChange?.(v ?? null)}
      disabled={disabled}
      autoHighlight
      itemToStringLabel={itemToStringLabel}
    >
      <C.InputGroup className="relative block">
        <C.Input placeholder={placeholder} className={cn(inputCls, className)} disabled={disabled} />
        <C.Trigger
          disabled={disabled}
          className="absolute inset-y-0 right-0 flex items-center px-2 text-muted-foreground disabled:opacity-50"
        >
          <ChevronDown className="h-4 w-4" />
        </C.Trigger>
      </C.InputGroup>
      <C.Portal>
        {/* z on the positioner (not the popup): z-index only ranks within a
            stacking context, so the popup's own z can't lift it above a
            dialog overlay unless the positioner wrapper outranks it. z-[60]
            clears ConfirmDialog's z-50. */}
        <C.Positioner sideOffset={4} align="start" className="z-[60]">
          <C.Popup className={popupCls}>
            <C.Empty className="px-3 py-2 text-sm text-muted-foreground">No matches</C.Empty>
            <C.List>
              {(itemValue: string) => (
                <C.Item
                  key={itemValue}
                  value={itemValue}
                  disabled={disabledSet.has(itemValue)}
                  className={itemCls}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="truncate">{itemToStringLabel(itemValue)}</span>
                    {badgeMap.get(itemValue)}
                  </span>
                  <C.ItemIndicator>
                    <Check className="h-3.5 w-3.5" />
                  </C.ItemIndicator>
                </C.Item>
              )}
            </C.List>
          </C.Popup>
        </C.Positioner>
      </C.Portal>
    </C.Root>
  );
}
