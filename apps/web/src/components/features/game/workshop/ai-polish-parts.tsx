/** Pieces of the AI polish sheet: its frame and title, a row, the sketching animation, the result card. */
import { type SetPieceType, type Side } from "@papergenerals/game";
import { type ReactNode, useEffect, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleCard } from "@/components/doodle";
import { sideColor } from "@/game/art";
import { useSlotName } from "./piece-labels";

/** One polish: the pair of pictures and their cut-outs. */
export interface PolishResult {
  id: string;
  /** The red side's picture. */
  url: string;
  /** The black side's picture (missing only from an older server). */
  urlB?: string;
  /** Cut-outs (data URLs) of the red / black picture, if they could be made. */
  cutout: string | null;
  cutoutB: string | null;
  /** The piece it was drawn for (the player may switch pieces meanwhile). */
  type: SetPieceType;
}

/** The sheet: a white doodle card with an optional ✕. */
export function PanelFrame({
  onClose,
  children,
}: {
  onClose?: () => void;
  children: ReactNode;
}) {
  const { close } = useIntlayer("ai-polish");
  return (
    <DoodleCard
      tone="white"
      tape
      render={<section />}
      className="h-full overflow-y-auto p-5"
      data-testid="ai-panel"
    >
      {onClose && (
        <button
          type="button"
          aria-label={close.value}
          onClick={onClose}
          className="dd-focus absolute top-3 right-3 z-10 grid size-8 place-items-center rounded-full font-hand text-2xl text-pencil hover:rotate-12 hover:text-ink"
        >
          ✕
        </button>
      )}
      {children}
    </DoodleCard>
  );
}

export function Row({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="w-[4.5rem] shrink-0 font-hand text-[22px] whitespace-nowrap text-ink-soft">
        {label}
      </span>
      {children}
    </div>
  );
}

export function PanelTitle() {
  const { title, subtitle } = useIntlayer("ai-polish");
  return (
    <h3 className="font-hand text-[32px] leading-tight">
      {title}
      <span className="ml-2 font-cute text-[15px] text-faint">{subtitle}</span>
    </h3>
  );
}

export function Sketching({ startedAt }: { startedAt: number }) {
  const [now, setNow] = useState(() => Date.now());
  const { waitLines: w, elapsed } = useIntlayer("ai-polish");
  const lines = [w.a, w.b, w.c, w.d];
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const elapsed = Date.now() - startedAt;
      const untilSecond = 1000 - (elapsed % 1000);
      const untilLine = 1900 - (elapsed % 1900);
      timer = setTimeout(
        () => {
          setNow(Date.now());
          schedule();
        },
        Math.max(1, Math.ceil(Math.min(untilSecond, untilLine)))
      );
    };
    schedule();
    return () => clearTimeout(timer);
  }, [startedAt]);
  const elapsedMs = now - startedAt;
  const secs = Math.max(0, Math.floor(elapsedMs / 1000));
  const line = lines[Math.floor(elapsedMs / 1900) % lines.length];
  return (
    <div
      className="mt-3 flex flex-col items-center gap-1"
      data-testid="ai-generating"
      aria-live="polite"
    >
      <div className="relative h-[160px] w-[200px]">
        <svg viewBox="0 0 200 160" className="absolute inset-0 h-full w-full">
          <path
            className="pg-ai-hatch"
            d="M66 118 L 80 64 L 88 116 L 102 58 L 110 114 L 124 60 L 130 112 L 142 80"
            fill="none"
            stroke="#ffa94d"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.85"
            pathLength={100}
          />
          <path
            className="pg-ai-outline"
            d="M62 128 C 40 126, 34 96, 52 84 C 42 62, 58 40, 82 46 C 88 24, 120 24, 126 46 C 150 40, 166 62, 152 84 C 170 96, 164 126, 142 128 Z"
            fill="none"
            stroke="var(--pg-ink)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
          />
          <g className="pg-ai-eyes" fill="var(--pg-ink)">
            <circle cx="88" cy="82" r="4.5" />
            <circle cx="116" cy="82" r="4.5" />
            <path
              d="M94 96 q 8 7 16 0"
              fill="none"
              stroke="var(--pg-ink)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
        </svg>
        <div className="pg-ai-pencil-track absolute top-0 left-0">
          <svg
            viewBox="0 0 40 110"
            overflow="visible"
            className="pg-pencil h-[99px] w-[36px]"
            style={{ transformOrigin: "56% 91%" }}
          >
            <g
              stroke="var(--pg-ink)"
              strokeWidth="2.4"
              strokeLinejoin="round"
              transform="rotate(28 20 105)"
            >
              <rect x="11" y="4" width="18" height="12" rx="3" fill="#ffa8a8" />
              <rect x="10.5" y="15" width="19" height="7" fill="#ced4da" />
              <path d="M11 22 h18 v56 h-18 z" fill="#74c0fc" />
              <path d="M20 22 v56" strokeWidth="1.2" opacity="0.5" />
              <path d="M11 78 L20 100 L29 78 Z" fill="#f4d9b0" />
              <path d="M17.3 93.5 L20 100 L22.7 93.5 Z" fill="#ffa94d" />
            </g>
          </svg>
        </div>
      </div>
      <p className="font-hand text-2xl">{line}</p>
      <p className="text-[15px] text-faint">{elapsed({ secs })}</p>
    </div>
  );
}

export function ResultCard({
  result,
  side,
  cost,
  canRetry,
  onUse,
  onRetry,
  onDismiss,
}: {
  result: PolishResult;
  /** The side shown in the workshop now (its picture is marked). */
  side: Side;
  cost: number;
  canRetry: boolean;
  onUse: () => void;
  onRetry: () => void;
  onDismiss: () => void;
}) {
  const { result: c } = useIntlayer("ai-polish");
  const pieceName = useSlotName();
  const pictures: {
    side: Side;
    label: string;
    src: string;
    rotate: number;
  }[] = [
    {
      side: "r",
      label: c.red.value,
      src: result.cutout ?? result.url,
      rotate: -1.5,
    },
  ];
  if (result.urlB)
    pictures.push({
      side: "b",
      label: c.black.value,
      src: result.cutoutB ?? result.urlB,
      rotate: 1.2,
    });
  const pair = pictures.length > 1;
  return (
    <div className="pg-pop-in mt-4" data-testid="ai-result">
      <div className="mx-auto flex max-w-[360px] justify-center gap-3">
        {pictures.map((p) => (
          <figure
            key={p.side}
            className="min-w-0 flex-1"
            style={{ maxWidth: pair ? 170 : 260 }}
            data-testid={`ai-result-${p.side}`}
          >
            <DoodleCard
              tape={p.side === "r"}
              rotate={p.rotate}
              className="w-full p-2"
              style={{
                background:
                  "radial-gradient(circle at 50% 40%, #fffdf6, #f1e9d6 90%)",
                outline:
                  pair && p.side === side
                    ? `2px dashed ${sideColor(p.side)}`
                    : undefined,
                outlineOffset: 3,
              }}
            >
              <img
                src={p.src}
                alt={c.alt({ side: p.label }).value}
                className="mx-auto aspect-square w-full object-contain drop-shadow-[2px_4px_3px_rgba(43,36,32,0.25)]"
                draggable={false}
              />
            </DoodleCard>
            {pair && (
              <figcaption
                className="mt-1.5 text-center font-hand text-lg"
                style={{ color: sideColor(p.side) }}
              >
                {p.label}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
      <p className="mt-3 text-center font-hand text-xl text-pencil">
        {(pair ? c.donePair : c.doneOne)({ piece: pieceName(result.type) })}
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <DoodleButton
          size="sm"
          tone="green"
          data-testid="ai-use"
          onClick={onUse}
        >
          {c.use}
        </DoodleButton>
        <DoodleButton
          size="sm"
          tone="purple"
          data-testid="ai-retry"
          disabled={!canRetry}
          title={c.retryHint({ cost }).value}
          onClick={onRetry}
        >
          {c.retry}
        </DoodleButton>
        <DoodleButton
          size="sm"
          tone="ghost"
          data-testid="ai-dismiss"
          onClick={onDismiss}
        >
          {c.dismiss}
        </DoodleButton>
      </div>
    </div>
  );
}
