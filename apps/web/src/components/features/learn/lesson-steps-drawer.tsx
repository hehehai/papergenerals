/**
 * Phones: the lesson's step list in a drawer (Base UI's dialog). Its code
 * loads after the page (lesson-view.tsx), not with the lesson's first screen.
 */
import type { ReactNode } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function LessonStepsDrawer({
  children,
  description,
  onOpenChange,
  open,
  title,
}: {
  children: ReactNode;
  description: ReactNode;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  title: ReactNode;
}) {
  return (
    <Sheet onOpenChange={onOpenChange} open={open}>
      <SheetContent
        className="w-[min(20rem,86vw)] overflow-y-auto bg-paper p-0 xl:hidden"
        data-testid="lesson-steps-drawer"
        side="left"
      >
        <SheetHeader className="px-4 pt-4 pb-0">
          <SheetTitle className="font-brush text-[26px]">{title}</SheetTitle>
          <SheetDescription className="sr-only">{description}</SheetDescription>
        </SheetHeader>
        <div className="px-3 pb-6">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
