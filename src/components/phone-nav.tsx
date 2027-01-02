"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { SignOutButton } from "@/app/_components/sign-out-button";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { APP_NAME } from "@/lib/app";
import { NavLinks } from "./nav-links";

/** Tailwind's `md`, where the sidebar takes over from the drawer. */
const SIDEBAR_WIDTH = "(min-width: 48rem)";

/** Below `md`: the menu button in the top bar, and the drawer it opens with what the sidebar holds. */
export function PhoneNav({ member }: { member: { name: string; role: string } }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // The layout outlives a navigation, so the drawer has to close itself, on the back button too.
  const [openedOn, setOpenedOn] = useState(pathname);
  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    setOpen(false);
  }

  // Turning a phone sideways can cross `md`. Hiding an open drawer with CSS would leave the
  // page behind it unscrollable, so close it.
  useEffect(() => {
    const wide = window.matchMedia(SIDEBAR_WIDTH);
    const close = () => wide.matches && setOpen(false);
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="outline" size="icon" className="size-11" aria-label="Menu" />}>
        <Menu className="size-5" aria-hidden />
      </SheetTrigger>
      <SheetContent side="left" showCloseButton={false} className="gap-0 overflow-y-auto border-edge bg-desk px-3 pt-2 pb-5 text-desk-foreground">
        <div className="flex items-center gap-2 pb-2 pl-3">
          <SheetTitle className="min-w-0 flex-1 text-lg leading-tight font-bold text-desk-foreground">{APP_NAME}</SheetTitle>
          {/* The sheet's own close button is 28px, small for a thumb. */}
          <SheetClose render={<Button variant="ghost" size="icon" className="size-11" aria-label="Close" />}>
            <X className="size-5" aria-hidden />
          </SheetClose>
        </div>
        <nav aria-label="Main" className="flex flex-col gap-1">
          <NavLinks isAdmin={member.role === "admin"} onNavigate={() => setOpen(false)} />
        </nav>
        <div className="mt-auto flex items-center gap-2 px-3 pt-6 text-[0.9375rem] font-medium">
          <span className="min-w-0 flex-1 truncate">{member.name}</span>
          <SignOutButton />
        </div>
      </SheetContent>
    </Sheet>
  );
}
