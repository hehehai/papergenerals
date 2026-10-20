/**
 * The 贴图 button: opens the picker (its code and the sprite sheets load
 * on first open), remembers the pick for 「常用」, and waits 3 seconds
 * before the next one (the room's limit, MESSAGE_LIMITS.emote).
 */
import type { EmoteId } from "@papergenerals/game";
import { lazy, Suspense, useEffect, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleLoader, RoughBox } from "@/components/doodle";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { rememberEmote } from "@/game/emotes/recent";

const EmotePicker = lazy(() => import("./emote-picker"));

/** One emote every this long (the room refuses faster ones). */
const COOLDOWN_MS = 3000;

export function EmoteButton({
  onSend,
  label,
  size = "xs",
  testId = "emote-button",
  disabled,
}: {
  onSend: (id: EmoteId) => void;
  /** Button text (default 🙂). */
  label?: string;
  size?: "xs" | "sm";
  testId?: string;
  disabled?: boolean;
}) {
  const c = useIntlayer("emote-picker");
  const [open, setOpen] = useState(false);
  const [until, setUntil] = useState(0);
  const [, tick] = useState(0);
  const left = Math.max(0, until - Date.now());
  useEffect(() => {
    if (!left) return;
    const t = setTimeout(() => tick((n) => n + 1), Math.min(left, 500));
    return () => clearTimeout(t);
  }, [left]);
  const pick = (id: EmoteId) => {
    setOpen(false);
    rememberEmote(id);
    setUntil(Date.now() + COOLDOWN_MS);
    onSend(id);
  };
  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        render={
          <DoodleButton
            aria-label={
              left ? c.wait({ s: Math.ceil(left / 1000) }).value : c.react.value
            }
            data-testid={testId}
            disabled={disabled || left > 0}
            size={size}
            title={c.react.value}
          />
        }
      >
        {left ? `${Math.ceil(left / 1000)}s` : (label ?? "🙂")}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="relative isolate w-auto gap-0 bg-transparent p-3 shadow-none ring-0"
        side="top"
        sideOffset={8}
      >
        <RoughBox bg="#fffdf6" radius={14} strokeWidth={1.8} />
        <Suspense fallback={<DoodleLoader delay={false} />}>
          <EmotePicker onPick={pick} />
        </Suspense>
      </PopoverContent>
    </Popover>
  );
}
