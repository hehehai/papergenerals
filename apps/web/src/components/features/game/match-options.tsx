import type { ReactNode, RefObject } from "react";
import { Tape } from "@/components/doodle";
import { PopoverContent } from "@/components/ui/popover";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

/**
 * Paper popover for the home page's 快速匹配 / 创建房间 options: opens to the
 * right of its button on wide screens, below it on phones.
 */
export function OptionsPopover({
  title,
  aside,
  className,
  initialFocus,
  children,
  ...rest
}: {
  title: ReactNode;
  aside?: ReactNode;
  className?: string;
  /** Element to focus when the popover opens (default: the popup itself). */
  initialFocus?: RefObject<HTMLElement | null>;
  children: ReactNode;
} & Record<`data-${string}`, string>) {
  const wide = useMediaQuery("(min-width: 1024px)");
  return (
    <PopoverContent
      align={wide ? "start" : "center"}
      initialFocus={initialFocus}
      className={cn(
        "relative w-[min(25rem,calc(100vw-1.5rem))] gap-3 overflow-visible px-5 pt-5 pb-5 font-cute text-base",
        className
      )}
      side={wide ? "right" : "bottom"}
      sideOffset={wide ? 18 : 8}
      {...rest}
    >
      <Tape position="top-left" />
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="shrink-0 font-hand text-3xl leading-none">{title}</h2>
        {aside && (
          <span className="truncate font-hand text-faint text-lg max-sm:hidden">
            {aside}
          </span>
        )}
      </div>
      {children}
    </PopoverContent>
  );
}

/** One labelled option line (对局 / 计时 / 执子 …). */
export function OptionRow({
  label,
  id,
  children,
}: {
  label: string;
  /** id for the label, to pass as the control's aria-labelledby. */
  id?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[3rem_1fr] items-center gap-x-2 gap-y-1">
      <span className="font-hand text-pencil text-xl" id={id}>
        {label}
      </span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
