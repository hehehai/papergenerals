import type { MoveRecord, Side } from "@papergenerals/game";
import { type ReactNode, useEffect, useRef } from "react";
import { useIntlayer } from "react-intlayer";
import { Scribble } from "@/components/doodle";
import { useGameWords } from "@/game/game-words";
import { cn } from "@/lib/utils";
import { PAPER_INK } from "./layout";

export function MoveStrip({
  records,
  ongoing,
  className,
  title = true,
  onPick,
  viewPly = null,
}: {
  records: readonly MoveRecord[];
  /** Show the 「N. ✎ …」 row for the next move. */
  ongoing: boolean;
  className?: string;
  title?: boolean;
  /** 回看: a move was clicked (the position after it, 1-based ply). */
  onPick?: (ply: number) => void;
  /** The ply looked at (null: the latest). */
  viewPly?: number | null;
}) {
  const ref = useRef<HTMLOListElement>(null);
  const { moves: c } = useIntlayer("game-hud");
  const words = useGameWords();
  useEffect(() => {
    if (viewPly === null)
      ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [records.length, viewPly]);
  const last = records.length - 1;
  const cell = (i: number) => {
    const m = records[i];
    if (!m) {
      return i === records.length && ongoing ? (
        <span className="text-faint">✎ …</span>
      ) : (
        <span />
      );
    }
    const side: Side = i % 2 === 0 ? "r" : "b";
    const viewed = viewPly === i + 1;
    const text = onPick ? (
      <button
        aria-current={viewed ? "step" : undefined}
        className={cn(
          "-mx-1 rounded px-1 text-left whitespace-nowrap hover:bg-[#f6e7b8]",
          viewed && "bg-[#fde38e]"
        )}
        data-ply={i + 1}
        onClick={() => onPick(i + 1)}
        style={{ color: PAPER_INK[side] }}
        type="button"
      >
        {words.move(m)}
      </button>
    ) : (
      <span className="whitespace-nowrap" style={{ color: PAPER_INK[side] }}>
        {words.move(m)}
      </span>
    );
    return i === last && !viewPly ? (
      <Scribble color={PAPER_INK[side]} seed={i + 3}>
        {text}
      </Scribble>
    ) : (
      text
    );
  };
  const rows: ReactNode[] = [];
  const total = records.length + (ongoing ? 1 : 0);
  for (let i = 0; i < total; i += 2)
    rows.push(
      <li
        className="grid grid-cols-[1.9rem_1fr_1fr] items-center whitespace-nowrap"
        key={i}
      >
        <i className="font-cute text-[13px] text-faint not-italic">
          {i / 2 + 1}.
        </i>
        {cell(i)}
        {cell(i + 1)}
      </li>
    );
  return (
    <div
      className={cn(
        "pointer-events-auto flex min-h-0 flex-col drop-shadow-[2px_5px_6px_rgb(80_60_30/0.18)]",
        className
      )}
      data-testid="move-strip"
    >
      <div className="paper-torn flex min-h-0 flex-1 flex-col px-4 pt-5 pb-3">
        {title && (
          <h3 className="font-hand text-[26px] leading-[30px] text-ink">
            {c.title}
          </h3>
        )}
        <ol
          className="min-h-0 flex-1 overflow-y-auto font-hand text-[19px] leading-[30px] [scrollbar-width:thin]"
          ref={ref}
        >
          {rows.length ? rows : <li className="text-faint">{c.empty}</li>}
        </ol>
      </div>
    </div>
  );
}
