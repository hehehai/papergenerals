/**
 * 回看棋步: shown while looking at an earlier move (this page only) —
 * which move, step back / forward, and 「回到最新」 (with a dot when new
 * moves came in meanwhile).
 */
import { useIntlayer } from "react-intlayer";
import { DoodleButton, RoughBox } from "@/components/doodle";

export function ReplayBar({
  ply,
  total,
  behind,
  onView,
}: {
  /** The move looked at (0: the start position). */
  ply: number;
  total: number;
  /** New moves came in while looking back. */
  behind: boolean;
  onView: (ply: number | null) => void;
}) {
  const c = useIntlayer("room-focus").replay;
  return (
    <div
      className="pointer-events-auto relative isolate flex items-center gap-2 px-3 py-1.5"
      data-testid="replay-bar"
    >
      <RoughBox bg="#fff8d6" radius={12} stroke="#a88a3a" strokeWidth={1.5} />
      <button
        aria-label={c.prev.value}
        className="px-1 font-cute text-[18px] text-ink disabled:opacity-30"
        disabled={ply <= 0}
        onClick={() => onView(ply - 1)}
        type="button"
      >
        ◀
      </button>
      <span className="font-hand text-[18px] whitespace-nowrap text-ink">
        {ply === 0 ? c.start : c.viewing({ n: ply })}
      </span>
      <button
        aria-label={c.next.value}
        className="px-1 font-cute text-[18px] text-ink disabled:opacity-30"
        disabled={ply >= total}
        onClick={() => onView(ply + 1)}
        type="button"
      >
        ▶
      </button>
      <DoodleButton
        data-testid="replay-live"
        onClick={() => onView(null)}
        size="xs"
        tone={behind ? "red" : "yellow"}
      >
        {c.back}
        {behind && (
          <span className="ml-1 font-cute text-[12px]">· {c.newMoves}</span>
        )}
      </DoodleButton>
    </div>
  );
}
