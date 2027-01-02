"use client";

import * as React from "react";
import { Select as S } from "@base-ui/react/select";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

// 16px below md and 44px tall on a touch screen, as in input.tsx.
const triggerCls =
  "rounded-lg border border-control-edge bg-card px-3 py-1.5 text-base shadow-press md:text-sm pointer-coarse:min-h-11 " +
  " flex items-center justify-between gap-2 text-left outline-none" +
  " focus-visible:ring-2 focus-visible:ring-ring/50" +
  " disabled:pointer-events-none disabled:opacity-50";

const popupCls =
  "min-w-[var(--anchor-width)] overflow-auto rounded-lg border border-edge bg-popover py-1 text-popover-foreground shadow-window" +
  " outline-none";

const itemCls =
  "flex cursor-default select-none items-center justify-between gap-2 rounded px-3 py-1.5 text-base outline-none md:text-sm pointer-coarse:min-h-11" +
  " hover:bg-muted data-[highlighted]:bg-muted data-[disabled]:opacity-50 data-[disabled]:pointer-events-none";

interface SelectProps {
  value?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  name?: string;
  /** id of the visible label, so the trigger is announced with it. */
  ariaLabelledBy?: string;
  children?: React.ReactNode;
}

export function Select({
  value,
  onValueChange,
  placeholder = "Select…",
  disabled,
  className,
  name,
  ariaLabelledBy,
  children,
}: SelectProps) {
  const items = React.useMemo(() => {
    const out: { value: string; label: React.ReactNode }[] = [];
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement<SelectItemProps>(child)) return;
      if (child.props.value === undefined) return;
      out.push({ value: child.props.value, label: child.props.children });
    });
    return out;
  }, [children]);

  return (
    <S.Root items={items} value={value ?? null} onValueChange={onValueChange} disabled={disabled} name={name}>
      <S.Trigger className={cn(triggerCls, className)} aria-labelledby={ariaLabelledBy}>
        <S.Value placeholder={placeholder} />
        <S.Icon>
          <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
        </S.Icon>
      </S.Trigger>
      <S.Portal>
        {/* z-index belongs on the Positioner: its transform creates a stacking
            context, so a z-index on the Popup can't escape it. z-50 clears the
            sticky mobile group headers (z-20) and header bar (z-30). */}
        <S.Positioner sideOffset={4} align="start" className="z-50">
          <S.Popup className={popupCls}>
            <S.List>{children}</S.List>
          </S.Popup>
        </S.Positioner>
      </S.Portal>
    </S.Root>
  );
}

interface SelectItemProps {
  value: string;
  children?: React.ReactNode;
  disabled?: boolean;
}

export function SelectItem({ value, children, disabled }: SelectItemProps) {
  return (
    <S.Item value={value} disabled={disabled} className={itemCls}>
      <S.ItemText>{children}</S.ItemText>
      <S.ItemIndicator>
        <Check className="h-3.5 w-3.5" />
      </S.ItemIndicator>
    </S.Item>
  );
}
