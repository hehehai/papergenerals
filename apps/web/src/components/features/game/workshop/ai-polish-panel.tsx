import {
  AI_POLISH_HINT_MAX,
  type AiPolishStyle,
  type PieceDesign,
  type SetPieceType,
  type Side,
} from "@papergenerals/game";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  DoodleCard,
  DoodleInput,
  DoodleSegmented,
  StickyNote,
} from "@/components/doodle";
import { sideColor } from "@/game/art";
import { drawStrokes } from "@/game/draw-strokes";
import { useGameVariant } from "@/game/game-variant";
import { client, getErrorMessage, orpc } from "@/lib/orpc";
import { usePieceLabel } from "./workshop-set-card";

const STYLES: AiPolishStyle[] = ["pencil", "crayon", "ink"];

/**
 * Default subject for the hint per piece type, in the page's language (and
 * the workshop's game: the chess king is a little king).
 */
function usePieceSubjects(): Record<SetPieceType, string> {
  const { subjects: s, subjectKingChess } = useIntlayer("ai-polish");
  const chess = useGameVariant() === "chess";
  return useMemo(
    () => ({
      K: chess ? subjectKingChess.value : s.K.value,
      A: s.A.value,
      B: s.B.value,
      N: s.N.value,
      R: s.R.value,
      C: s.C.value,
      P: s.P.value,
      Q: s.Q.value,
    }),
    [s, subjectKingChess, chess]
  );
}

const INPUT_PX = 512;

/**
 * The doodle as the model sees it: strokes in their colours on white, the
 * "auto" ones in `side`'s colour (one picture is drawn per side).
 */
export function renderPolishInput(design: PieceDesign, side: Side) {
  const c = document.createElement("canvas");
  c.width = c.height = INPUT_PX;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, INPUT_PX, INPUT_PX);
  drawStrokes(ctx, design, side, INPUT_PX, 1.4);
  return c.toDataURL("image/png");
}

interface Result {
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

type Phase =
  | { kind: "idle" }
  | { kind: "generating"; startedAt: number }
  | { kind: "result"; result: Result }
  | { kind: "error"; message: string };

export interface AiPolishPanelProps {
  signedIn: boolean;
  type: SetPieceType;
  side: Side;
  design: PieceDesign | null;
  /** Use a generated pair of pictures for a piece (paper standee). */
  onUse: (
    type: SetPieceType,
    art: { id: string; url: string; urlB?: string }
  ) => void;
  /** Forget the current piece's picture. */
  onRemoveArt: () => void;
  /** Close the sheet (shows a ✕ in the title). */
  onClose?: () => void;
}

export function AiPolishPanel({
  signedIn,
  type,
  side,
  design,
  onUse,
  onRemoveArt,
  onClose,
}: AiPolishPanelProps) {
  const queryClient = useQueryClient();
  const quotaOptions = orpc.app.ai.quota.queryOptions();
  const quota = useQuery({
    ...quotaOptions,
    enabled: signedIn,
    // Another tab's polish is running: look again until it is done.
    refetchInterval: (q) => (q.state.data?.busy ? 5000 : false),
  });
  const c = useIntlayer("ai-polish");
  const subjects = usePieceSubjects();
  const pieceName = usePieceLabel();
  const [style, setStyle] = useState<AiPolishStyle>("pencil");
  const [hint, setHint] = useState<string>(subjects[type]);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const busy = useRef(false);
  // Another piece selected: its own default subject; a finished result or
  // error is dropped (a running generation keeps going for its piece).
  const [hintFor, setHintFor] = useState(type);
  if (hintFor !== type) {
    setHintFor(type);
    setHint(subjects[type]);
    if (phase.kind !== "generating") setPhase({ kind: "idle" });
  }

  if (!signedIn)
    return (
      <PanelFrame onClose={onClose}>
        <PanelTitle />
        <p className="mt-2 font-read text-base leading-relaxed">{c.intro}</p>
        <DoodleButton
          render={<LocalizedLink to="/signin" />}
          tone="purple"
          className="mt-4"
          data-testid="ai-login"
        >
          {c.login}
        </DoodleButton>
      </PanelFrame>
    );

  const strokes = design?.strokes ?? [];
  const cost = 1;
  const limit = quota.data?.limit;
  const remaining = quota.data?.remaining;
  const noQuota =
    (remaining !== undefined && remaining < cost) ||
    quota.data?.globalExhausted === true;
  // A polish from another tab or device is still running.
  const otherBusy = quota.data?.busy === true && phase.kind !== "generating";
  const generating = phase.kind === "generating";
  // Only an AI picture can be removed here (not a built-in character).
  const hasArt = design?.art?.kind === "paper";

  const generate = async () => {
    if (!design || !strokes.length || busy.current) return;
    busy.current = true;
    const forType = type;
    setPhase({ kind: "generating", startedAt: Date.now() });
    try {
      const out = await client.app.ai.polish({
        pieceType: forType,
        // one picture per side: the doodle in red ink, then in blue ink
        image: renderPolishInput(design, "r"),
        imageB: renderPolishInput(design, "b"),
        sideColored: strokes.some((s) => s.color === "auto"),
        style,
        hint: hint.trim() || undefined,
      });
      queryClient.setQueryData(quotaOptions.queryKey, (q) =>
        q
          ? {
              ...q,
              remaining: out.remaining,
              used: q.limit - out.remaining,
              busy: false,
            }
          : q
      );
      // Prepare the cut-out now: the card shows it, and the 3D preview gets
      // it from the cache without flashing the wire figure.
      const cut = async (url: string | undefined) => {
        if (!url) return null;
        try {
          const { loadPaperArt } = await import("@/game/paper3d");
          return (await loadPaperArt(url)).cutout.front.toDataURL();
        } catch {
          return null;
        }
      };
      const [cutout, cutoutB] = await Promise.all([
        cut(out.url),
        cut(out.urlB),
      ]);
      setPhase({
        kind: "result",
        result: {
          id: out.id,
          url: out.url,
          urlB: out.urlB,
          cutout,
          cutoutB,
          type: forType,
        },
      });
    } catch (error) {
      // Known refusals carry a code (data.code) that getErrorMessage
      // translates; these fallbacks cover anything else.
      const code = (error as { code?: string; status?: number } | null)?.code;
      const status = (error as { status?: number } | null)?.status;
      setPhase({
        kind: "error",
        message: getErrorMessage(
          error,
          code === "TOO_MANY_REQUESTS" || status === 429
            ? c.errors.quota.value
            : code === "CONFLICT"
              ? c.errors.busy.value
              : c.errors.failed.value
        ),
      });
      void quota.refetch();
    } finally {
      busy.current = false;
    }
  };

  return (
    <PanelFrame onClose={onClose}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pr-8">
        <PanelTitle />
        <span className="font-hand text-lg text-pencil" data-testid="ai-quota">
          {remaining === undefined
            ? c.quota.loading
            : remaining > 0
              ? c.quota.left({ remaining, limit: limit ?? remaining })
              : quota.data?.globalExhausted
                ? c.quota.globalOut
                : c.quota.out}
        </span>
      </div>

      {phase.kind === "generating" ? (
        <Sketching startedAt={phase.startedAt} />
      ) : phase.kind === "result" ? (
        <ResultCard
          result={phase.result}
          side={side}
          cost={cost}
          canRetry={!noQuota && strokes.length > 0}
          onUse={() => {
            onUse(phase.result.type, phase.result);
            setPhase({ kind: "idle" });
          }}
          onRetry={generate}
          onDismiss={() => setPhase({ kind: "idle" })}
        />
      ) : (
        <>
          <p className="mt-1 text-base text-pencil">
            {c.explain({ piece: pieceName(type) })}
          </p>
          <Row label={c.style.value}>
            <DoodleSegmented
              aria-label={c.style.value}
              size="sm"
              tone="purple"
              value={style}
              onValueChange={setStyle}
              options={STYLES.map((s) => ({
                value: s,
                label: (
                  <span
                    title={
                      s === "pencil"
                        ? c.styles.pencilHint.value
                        : s === "crayon"
                          ? c.styles.crayonHint.value
                          : c.styles.inkHint.value
                    }
                  >
                    {c.styles[s]}
                  </span>
                ),
              }))}
            />
          </Row>
          <Row label={c.subject.value}>
            <DoodleInput
              size="sm"
              frameClassName="min-w-0 flex-1"
              value={hint}
              maxLength={AI_POLISH_HINT_MAX}
              placeholder={subjects[type]}
              onChange={(e) => setHint(e.target.value)}
              data-testid="ai-hint"
            />
          </Row>

          {phase.kind === "error" && (
            <StickyNote
              tone="pink"
              tape={false}
              rotate={-0.6}
              className="mt-3 text-lg"
              data-testid="ai-error"
            >
              {phase.message}
            </StickyNote>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <DoodleButton
              tone="purple"
              data-testid="ai-polish"
              disabled={!strokes.length || noQuota || generating || otherBusy}
              onClick={generate}
            >
              {c.start}
            </DoodleButton>
            <span className="font-hand text-lg text-pencil">
              {!strokes.length
                ? c.needStrokes
                : noQuota
                  ? c.noQuota
                  : otherBusy
                    ? c.busy
                    : c.eta({ cost })}
            </span>
          </div>
          {hasArt && (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-[15px] text-pencil">
              <span>{c.hasArt}</span>
              <DoodleButton size="xs" tone="ghost" onClick={onRemoveArt}>
                {c.removeArt}
              </DoodleButton>
            </div>
          )}
        </>
      )}
    </PanelFrame>
  );
}

/** The sheet: a white doodle card with an optional ✕. */
function PanelFrame({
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

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="w-[4.5rem] shrink-0 font-hand text-[22px] whitespace-nowrap text-ink-soft">
        {label}
      </span>
      {children}
    </div>
  );
}

function PanelTitle() {
  const { title, subtitle } = useIntlayer("ai-polish");
  return (
    <h3 className="font-hand text-[32px] leading-tight">
      {title}
      <span className="ml-2 font-cute text-[15px] text-faint">{subtitle}</span>
    </h3>
  );
}

function Sketching({ startedAt }: { startedAt: number }) {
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

function ResultCard({
  result,
  side,
  cost,
  canRetry,
  onUse,
  onRetry,
  onDismiss,
}: {
  result: Result;
  /** The side shown in the workshop now (its picture is marked). */
  side: Side;
  cost: number;
  canRetry: boolean;
  onUse: () => void;
  onRetry: () => void;
  onDismiss: () => void;
}) {
  const { result: c } = useIntlayer("ai-polish");
  const pieceName = usePieceLabel();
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
