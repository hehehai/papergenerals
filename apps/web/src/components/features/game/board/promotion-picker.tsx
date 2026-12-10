import {
  type PieceType,
  PROMOTION_PIECE_TYPES,
  type PromotionPieceType,
  promoteShogiPiece,
  type ShogiPieceType,
  type Side,
} from "@papergenerals/game";
import { useEffect, useRef } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleCard, RoughBox } from "@/components/doodle";
import { useGameWords } from "@/game/game-words";
import { cn } from "@/lib/utils";
import { ChessGlyphIcon } from "../common/chess-glyph-icon";
import { ShogiPieceIcon } from "../common/shogi-piece-icon";

/**
 * 升变选子: a pawn reached the last rank — pick 后 / 车 / 象 / 马 (Q R B
 * N). A paper card over the board, big targets for fingers; Esc, the
 * backdrop or 「再想想」 cancel (the pawn stays). Rooms and 人机 both use it.
 */
export function PromotionPicker({
  side,
  onPick,
  onCancel,
  compact,
}: {
  side: Side;
  onPick: (type: PromotionPieceType) => void;
  onCancel: () => void;
  compact?: boolean;
}) {
  const c = useIntlayer("promotion-picker");
  const words = useGameWords();
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);
  return (
    <div
      className="absolute inset-0 z-40 grid place-items-center bg-[rgb(244_239_227/0.35)] p-3 animate-in fade-in duration-200"
      data-testid="promotion-picker"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <DoodleCard
        aria-label={c.title.value}
        className={cn(
          "w-[min(26rem,100%)] animate-in zoom-in-90 duration-200",
          compact ? "px-3 pt-4 pb-3" : "px-6 pt-6 pb-5"
        )}
        role="dialog"
        rotate={-1}
        tape="top-left"
        tone="white"
      >
        <h2
          className={cn(
            "font-hand leading-tight text-ink",
            compact ? "text-[24px]" : "text-[30px]"
          )}
        >
          {c.title}
        </h2>
        <p className="font-hand text-[17px] text-faint">{c.hint}</p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {PROMOTION_PIECE_TYPES.map((type, i) => (
            <button
              className="group dd-focus relative isolate flex flex-col items-center gap-0.5 px-1 pt-2 pb-1.5 transition-transform hover:-rotate-3 active:scale-95"
              data-promotion={type}
              key={type}
              onClick={() => onPick(type)}
              ref={i === 0 ? first : undefined}
              type="button"
            >
              <RoughBox
                bg={i === 0 ? "#fff4d4" : "#fffdf6"}
                fill={i === 0 ? "#f3c24a" : undefined}
                hachureGap={8}
                stroke={i === 0 ? "#8a6a10" : "#9a93a0"}
                strokeWidth={i === 0 ? 2.2 : 1.5}
              />
              <ChessGlyphIcon
                className={compact ? "size-12" : "size-16"}
                side={side}
                type={type}
              />
              <span className="font-cute text-[16px] text-ink">
                {words.piece(type)}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-3 flex justify-end">
          <DoodleButton onClick={onCancel} size="sm" tone="ghost">
            {c.cancel}
          </DoodleButton>
        </div>
      </DoodleCard>
    </div>
  );
}

/**
 * Shogi optional promotion picker: Promote (highlighted) vs Keep unpromoted.
 * Static paper card (0 FPS eye-friendly), Esc / backdrop cancels.
 */
export function ShogiPromotionPicker({
  side,
  pieceType,
  onPick,
  onCancel,
  compact,
}: {
  side: Side;
  pieceType: PieceType;
  onPick: (promote: boolean) => void;
  onCancel: () => void;
  compact?: boolean;
}) {
  const c = useIntlayer("promotion-picker");
  const words = useGameWords();
  const first = useRef<HTMLButtonElement>(null);
  const promotedType = promoteShogiPiece(pieceType as ShogiPieceType);

  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      className="absolute inset-0 z-40 grid place-items-center bg-[rgb(244_239_227/0.35)] p-3"
      data-testid="shogi-promotion-picker"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <DoodleCard
        aria-label={c.shogiTitle.value}
        className={cn(
          "w-[min(22rem,100%)]",
          compact ? "px-3 pt-4 pb-3" : "px-6 pt-5 pb-4"
        )}
        role="dialog"
        rotate={-0.8}
        tape="top-left"
        tone="white"
      >
        <h2
          className={cn(
            "font-hand leading-tight text-ink",
            compact ? "text-[24px]" : "text-[28px]"
          )}
        >
          {c.shogiTitle}
        </h2>
        <p className="font-hand text-[16px] text-faint">{c.shogiHint}</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button
            className="group dd-focus relative isolate flex flex-col items-center gap-1 px-2 pt-3 pb-2 transition-transform hover:-translate-y-0.5 active:scale-95"
            data-shogi-promote="yes"
            onClick={() => onPick(true)}
            ref={first}
            type="button"
          >
            <RoughBox
              bg="#fff4d4"
              fill="#f3c24a"
              hachureGap={8}
              stroke="#8a6a10"
              strokeWidth={2.2}
            />
            <ShogiPieceIcon
              className={compact ? "size-14" : "size-16"}
              side={side}
              type={promotedType}
            />
            <span className="font-cute text-[16px] text-ink">
              {c.shogiPromote} · {words.piece(promotedType)}
            </span>
          </button>
          <button
            className="group dd-focus relative isolate flex flex-col items-center gap-1 px-2 pt-3 pb-2 transition-transform hover:-translate-y-0.5 active:scale-95"
            data-shogi-promote="no"
            onClick={() => onPick(false)}
            type="button"
          >
            <RoughBox
              bg="#fffdf6"
              hachureGap={8}
              stroke="#9a93a0"
              strokeWidth={1.5}
            />
            <ShogiPieceIcon
              className={compact ? "size-14" : "size-16"}
              side={side}
              type={pieceType}
            />
            <span className="font-cute text-[16px] text-ink">
              {c.shogiKeep} · {words.piece(pieceType)}
            </span>
          </button>
        </div>
        <div className="mt-3 flex justify-end">
          <DoodleButton onClick={onCancel} size="sm" tone="ghost">
            {c.cancel}
          </DoodleButton>
        </div>
      </DoodleCard>
    </div>
  );
}
