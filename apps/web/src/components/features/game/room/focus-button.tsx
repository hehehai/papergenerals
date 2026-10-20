/**
 * ⚙ 专注设置 in the room's top-right tools: a popover with the card,
 * whose code loads on first open.
 */
import { lazy, Suspense, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleLoader, RoughBox } from "@/components/doodle";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { Focus, FocusPrefs } from "@/game/focus-prefs";

const FocusCard = lazy(() => import("./focus-card"));

export function FocusButton(props: {
  prefs: FocusPrefs;
  focus: Focus;
  onChange: (change: Partial<FocusPrefs>) => void;
  player: boolean;
  wide: boolean;
  /** Show the 观众的贴图 row. */
  emotes?: boolean;
  size?: "xs" | "sm";
  block?: boolean;
}) {
  const c = useIntlayer("room-focus").focus;
  const [open, setOpen] = useState(false);
  const { size = "xs", block, ...card } = props;
  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        render={
          <DoodleButton
            aria-label={c.button.value}
            block={block}
            data-testid="focus-button"
            size={size}
            title={c.button.value}
            tone={card.player && card.prefs.focus ? "green" : "plain"}
          />
        }
      >
        ⚙{block ? ` ${c.button.value}` : ""}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="relative isolate w-auto gap-0 bg-transparent p-4 shadow-none ring-0"
        side="bottom"
        sideOffset={8}
      >
        <RoughBox bg="#fffdf6" radius={14} strokeWidth={1.8} />
        <Suspense fallback={<DoodleLoader delay={false} />}>
          <FocusCard {...card} />
        </Suspense>
      </PopoverContent>
    </Popover>
  );
}
