import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function HudHeadline({
  title,
  sub,
  className,
}: {
  title: ReactNode;
  sub?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none text-center [text-shadow:0_0_6px_#f4efe3,0_0_12px_#f4efe3]",
        className
      )}
      data-board-inset="top"
      data-testid="hud-headline"
    >
      <div className="whitespace-nowrap font-hand text-[28px] leading-tight text-ink lg:text-[40px]">
        {title}
      </div>
      {sub && (
        <div className="mt-0.5 whitespace-nowrap font-cute text-[15px] text-pencil">
          {sub}
        </div>
      )}
    </div>
  );
}
