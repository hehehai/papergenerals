import { type ReactNode, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleCard, Underline } from "@/components/doodle";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------- mobile sheet

export type SheetTab = "moves" | "chat";

/**
 * Mobile bottom bar: 棋谱 / 聊天 open a bottom sheet; `actions` (求和、认输…)
 * sit on the right.
 */
export function MobileDock({
  moves,
  chat,
  chatCount = 0,
  chatBadge,
  tab,
  onTabChange,
  actions,
  className,
}: {
  moves: ReactNode;
  chat?: ReactNode;
  chatCount?: number;
  /** Shown on the chat tab instead of the unread count (rooms). */
  chatBadge?: ReactNode;
  /** Controlled open tab (rooms open the chat from a note). */
  tab?: SheetTab | null;
  onTabChange?: (tab: SheetTab | null) => void;
  actions?: ReactNode;
  className?: string;
}) {
  const [own, setOwn] = useState<SheetTab | null>(null);
  const open = tab === undefined ? own : tab;
  const [seen, setSeen] = useState(0);
  const { dock: c } = useIntlayer("game-hud");
  const unread = open === "chat" ? 0 : Math.max(0, chatCount - seen);
  const show = (next: SheetTab | null) => {
    // Lines read while the chat tab was open count as seen.
    if (open === "chat" || next === "chat") setSeen(chatCount);
    setOwn(next);
    onTabChange?.(next);
  };
  return (
    <>
      <div
        className={cn(
          "pointer-events-auto flex items-center gap-1.5",
          className
        )}
      >
        <DoodleButton
          onClick={() => show(open === "moves" ? null : "moves")}
          size="xs"
          tone={open === "moves" ? "yellow" : "plain"}
        >
          {c.moves}
        </DoodleButton>
        {chat && (
          <DoodleButton
            onClick={() => show(open === "chat" ? null : "chat")}
            size="xs"
            tone={open === "chat" ? "yellow" : "plain"}
          >
            {c.chat}
            {chatBadge !== undefined
              ? chatBadge
              : unread > 0 && (
                  <span className="ml-1 inline-grid size-4 place-items-center rounded-full bg-crayon-red text-[11px] text-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
          </DoodleButton>
        )}
        <span className="flex-1" />
        {actions}
      </div>
      {open && (
        <div
          className="pointer-events-auto fixed inset-x-0 bottom-0 z-40 flex h-[56dvh] flex-col px-3 pt-3 pb-[max(env(safe-area-inset-bottom),12px)] animate-in slide-in-from-bottom duration-200"
          data-testid="mobile-sheet"
        >
          <DoodleCard className="flex min-h-0 flex-1 flex-col p-3" tone="white">
            <div className="mb-1 flex items-center gap-4 px-1">
              <button
                className="font-cute text-[18px]"
                onClick={() => show("moves")}
                type="button"
              >
                <Underline hidden={open !== "moves"} single>
                  {c.moves}
                </Underline>
              </button>
              {chat && (
                <button
                  className="font-cute text-[18px]"
                  onClick={() => show("chat")}
                  type="button"
                >
                  <Underline hidden={open !== "chat"} single>
                    {c.chat}
                  </Underline>
                </button>
              )}
              <button
                aria-label={c.close.value}
                className="ml-auto px-2 font-cute text-[22px] text-pencil"
                onClick={() => show(null)}
                type="button"
              >
                ✕
              </button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
              {open === "moves" ? moves : chat}
            </div>
          </DoodleCard>
        </div>
      )}
    </>
  );
}

/** 「⋯」 menu for the mobile top bar (视角 / 只看经典棋子 / 邀请…). */
export function MoreMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { dock: c } = useIntlayer("game-hud");
  return (
    <div className="pointer-events-auto relative">
      <DoodleButton
        aria-expanded={open}
        aria-label={c.more.value}
        onClick={() => setOpen((v) => !v)}
        size="xs"
      >
        ⋯
      </DoodleButton>
      {open && (
        <>
          <button
            aria-hidden
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setOpen(false)}
            tabIndex={-1}
            type="button"
          />
          <DoodleCard
            className="absolute top-full right-0 z-40 mt-2 flex w-44 flex-col gap-2 p-3"
            onClick={() => setOpen(false)}
            tone="white"
          >
            {children}
          </DoodleCard>
        </>
      )}
    </div>
  );
}
