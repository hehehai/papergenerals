import {
  PIECE_TYPE_LABELS,
  type PieceDesign,
  type PieceType,
  type Side,
} from "@papergenerals/game";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { drawStrokes } from "@/game/draw-strokes";
import { client, getErrorMessage, orpc } from "@/lib/orpc";

type AiStyle = "pencil" | "crayon" | "ink";
type AiQuality = "fast" | "fine";

const STYLES: [AiStyle, string, string][] = [
  ["pencil", "彩铅", "软软的彩色铅笔，看得见笔触"],
  ["crayon", "蜡笔", "粗粗的蜡笔，颜色鲜亮"],
  ["ink", "钢笔淡彩", "圆珠笔线条 + 淡淡水彩"],
];

/** Default subject for the hint, per piece type. */
export const PIECE_SUBJECTS: Record<PieceType, string> = {
  K: "小将军",
  A: "小卫士",
  B: "小象",
  N: "小马",
  R: "小车",
  C: "小火炮",
  P: "小兵",
};

const WAIT_LINES = [
  "AI 画师正在描线…",
  "削一削彩铅…",
  "一点一点涂上颜色…",
  "沿着边边剪下来…",
];

const INPUT_PX = 512;

/** The doodle as the model sees it: strokes in their colours on white. */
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
  url: string;
  cutout: string | null;
  /** The piece it was drawn for (the player may switch pieces meanwhile). */
  type: PieceType;
}

type Phase =
  | { kind: "idle" }
  | { kind: "generating"; startedAt: number }
  | { kind: "result"; result: Result }
  | { kind: "error"; message: string; upgrade: boolean };

export interface AiPolishPanelProps {
  signedIn: boolean;
  type: PieceType;
  side: Side;
  design: PieceDesign | null;
  /** Use a generated picture for a piece (paper standee). */
  onUse: (type: PieceType, art: { id: string; url: string }) => void;
  /** Forget the current piece's picture. */
  onRemoveArt: () => void;
}

export function AiPolishPanel({
  signedIn,
  type,
  side,
  design,
  onUse,
  onRemoveArt,
}: AiPolishPanelProps) {
  const queryClient = useQueryClient();
  const quotaOptions = orpc.app.ai.quota.queryOptions();
  const quota = useQuery({ ...quotaOptions, enabled: signedIn });
  const [style, setStyle] = useState<AiStyle>("pencil");
  const [quality, setQuality] = useState<AiQuality>("fast");
  const [hint, setHint] = useState(PIECE_SUBJECTS[type]);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const busy = useRef(false);
  // Another piece selected: its own default subject; a finished result or
  // error is dropped (a running generation keeps going for its piece).
  const [hintFor, setHintFor] = useState(type);
  if (hintFor !== type) {
    setHintFor(type);
    setHint(PIECE_SUBJECTS[type]);
    if (phase.kind !== "generating") setPhase({ kind: "idle" });
  }

  if (!signedIn)
    return (
      <section className="pg-card mt-4 p-4" data-testid="ai-panel">
        <PanelTitle />
        <p className="pg-hand mt-2 text-lg">
          AI
          画师会照着你的线稿，重新画成一张彩铅插画，剪下来立在棋子上，像纸片手办一样。
        </p>
        <Link
          to="/login"
          className="pg-btn mt-3"
          data-tone="primary"
          data-testid="ai-login"
        >
          登录后可用 AI 润色 →
        </Link>
      </section>
    );

  const strokes = design?.strokes ?? [];
  const costs = quota.data?.costs ?? { fast: 1, fine: 3 };
  const cost = costs[quality];
  const remaining = quota.data?.remaining;
  const fineOk = quota.data?.fineQuality ?? false;
  const noQuota = remaining !== undefined && remaining < cost;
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
        image: renderPolishInput(design, side),
        style,
        quality,
        hint: hint.trim() || undefined,
        seed: Math.floor(Math.random() * 2_147_483_647),
      });
      queryClient.setQueryData(quotaOptions.queryKey, (q) =>
        q
          ? { ...q, remaining: out.remaining, used: q.limit - out.remaining }
          : q
      );
      // Prepare the cut-out now: the card shows it, and the 3D preview gets
      // it from the cache without flashing the wire figure.
      let cutout: string | null = null;
      try {
        const { loadPaperArt } = await import("@/game/paper3d");
        cutout = (await loadPaperArt(out.url)).cutout.front.toDataURL();
      } catch {
        cutout = null;
      }
      setPhase({
        kind: "result",
        result: { id: out.id, url: out.url, cutout, type: forType },
      });
    } catch (error) {
      const code = (error as { code?: string; status?: number } | null)?.code;
      const status = (error as { status?: number } | null)?.status;
      // A burst rate limit (try again in a minute) is not the daily quota.
      const rateLimited =
        (error as { data?: { reason?: string } } | null)?.data?.reason ===
        "rate_limited";
      const quotaOut =
        !rateLimited && (code === "TOO_MANY_REQUESTS" || status === 429);
      setPhase({
        kind: "error",
        message: quotaOut
          ? getErrorMessage(error, "今天的 AI 润色次数用完啦，明天再来吧")
          : code === "FORBIDDEN"
            ? getErrorMessage(error, "精绘是会员功能")
            : getErrorMessage(error, "AI 画师走神了，请稍后再试"),
        upgrade: quotaOut || code === "FORBIDDEN",
      });
      void quota.refetch();
    } finally {
      busy.current = false;
    }
  };

  return (
    <section className="pg-card mt-4 p-4" data-testid="ai-panel">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <PanelTitle />
        <span
          className="pg-hand text-lg text-[var(--pg-muted)]"
          data-testid="ai-quota"
        >
          {remaining === undefined
            ? "查看今天的次数…"
            : remaining > 0
              ? `今天还能润色 ${remaining} 次`
              : "今天的次数用完啦"}
        </span>
      </div>

      {phase.kind === "generating" ? (
        <Sketching startedAt={phase.startedAt} />
      ) : phase.kind === "result" ? (
        <ResultCard
          result={phase.result}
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
          <p className="pg-hand mt-1 text-lg text-[var(--pg-muted)]">
            照着你的线稿重新画成插画，剪下来立在「{PIECE_TYPE_LABELS[type]}
            」的底座上。
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="pg-hand w-14 shrink-0 text-lg">画风</span>
            {STYLES.map(([s, label, title]) => (
              <button
                key={s}
                type="button"
                title={title}
                className="pg-btn"
                data-size="sm"
                data-tone={style === s ? "primary" : undefined}
                aria-pressed={style === s}
                onClick={() => setStyle(s)}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="mt-2 flex items-center gap-2">
            <span className="pg-hand w-14 shrink-0 text-lg">画的是</span>
            <input
              className="pg-input min-w-0 flex-1"
              value={hint}
              maxLength={40}
              placeholder={PIECE_SUBJECTS[type]}
              onChange={(e) => setHint(e.target.value)}
              data-testid="ai-hint"
            />
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="pg-hand w-14 shrink-0 text-lg">画质</span>
            <button
              type="button"
              className="pg-btn"
              data-size="sm"
              data-tone={quality === "fast" ? "primary" : undefined}
              aria-pressed={quality === "fast"}
              onClick={() => setQuality("fast")}
            >
              普通
            </button>
            <button
              type="button"
              className="pg-btn"
              data-size="sm"
              data-tone={quality === "fine" ? "primary" : undefined}
              aria-pressed={quality === "fine"}
              disabled={!fineOk}
              title={
                fineOk
                  ? `更细致，消耗 ${costs.fine} 次`
                  : "会员可用：更细致的大模型"
              }
              onClick={() => setQuality("fine")}
            >
              精绘（会员）
            </button>
            {!fineOk && quota.data && (
              <Link to="/prices" className="pg-hand text-base underline">
                升级会员解锁
              </Link>
            )}
            {quality === "fine" && (
              <span className="pg-hand text-base text-[var(--pg-muted)]">
                每张消耗 {costs.fine} 次
              </span>
            )}
          </div>

          {phase.kind === "error" && (
            <div
              className="pg-sticky mt-3 text-lg"
              data-tone="pink"
              data-testid="ai-error"
              style={{ transform: "rotate(-0.6deg)" }}
            >
              {phase.message}
              {phase.upgrade && (
                <Link
                  to="/prices"
                  className="pg-btn ml-2"
                  data-size="sm"
                  data-tone="red"
                >
                  升级会员
                </Link>
              )}
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="pg-btn"
              data-tone="red"
              data-testid="ai-polish"
              disabled={!strokes.length || noQuota || generating}
              onClick={generate}
            >
              ✨ AI 润色
            </button>
            <span className="pg-hand text-base text-[var(--pg-muted)]">
              {!strokes.length
                ? "先在画布上画几笔，AI 才知道要画什么"
                : noQuota
                  ? "今天的次数不够了，明天再来或升级会员"
                  : `大约要 3–10 秒 · 消耗 ${cost} 次`}
            </span>
            {noQuota && strokes.length > 0 && phase.kind !== "error" && (
              <Link
                to="/prices"
                className="pg-btn"
                data-size="sm"
                data-tone="red"
              >
                升级会员
              </Link>
            )}
          </div>
          {hasArt && (
            <div className="pg-hand mt-3 flex flex-wrap items-center gap-2 text-base text-[var(--pg-muted)]">
              <span>
                这只棋子已经有一张 AI 纸片图了，可以在上面的棋子格里切换角色 /
                自绘 / AI。
              </span>
              <button
                type="button"
                className="pg-btn"
                data-size="sm"
                onClick={onRemoveArt}
              >
                删掉 AI 图
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function PanelTitle() {
  return (
    <h3 className="pg-hand text-2xl">
      ✨ AI 润色
      <span className="ml-2 text-base text-[var(--pg-muted)]">
        线稿 → 纸片立牌
      </span>
    </h3>
  );
}

function Sketching({ startedAt }: { startedAt: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);
  const secs = Math.max(0, Math.floor((now - startedAt) / 1000));
  const line =
    WAIT_LINES[Math.floor((now - startedAt) / 1900) % WAIT_LINES.length];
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
      <p className="pg-hand text-2xl">{line}</p>
      <p className="pg-hand text-base text-[var(--pg-muted)]">
        已经画了 {secs} 秒，一般 3–10 秒就好
      </p>
    </div>
  );
}

function ResultCard({
  result,
  cost,
  canRetry,
  onUse,
  onRetry,
  onDismiss,
}: {
  result: Result;
  cost: number;
  canRetry: boolean;
  onUse: () => void;
  onRetry: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="pg-pop-in mt-4" data-testid="ai-result">
      <div
        className="pg-card pg-tape mx-auto w-full max-w-[280px] p-3"
        style={{
          transform: "rotate(-1.5deg)",
          background:
            "radial-gradient(circle at 50% 40%, #fffdf6, #f1e9d6 90%)",
        }}
      >
        <img
          src={result.cutout ?? result.url}
          alt="AI 润色结果"
          className="mx-auto aspect-square w-full object-contain drop-shadow-[2px_4px_3px_rgba(43,36,32,0.25)]"
          draggable={false}
        />
      </div>
      <p className="pg-hand mt-3 text-center text-lg text-[var(--pg-muted)]">
        「{PIECE_TYPE_LABELS[result.type]}
        」剪好啦！用上它，棋子就会变成这张纸片立牌。
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          className="pg-btn"
          data-tone="primary"
          data-testid="ai-use"
          onClick={onUse}
        >
          用这张
        </button>
        <button
          type="button"
          className="pg-btn"
          data-testid="ai-retry"
          disabled={!canRetry}
          title={`换个随机种子再画一张，消耗 ${cost} 次`}
          onClick={onRetry}
        >
          再来一张
        </button>
        <button
          type="button"
          className="pg-btn"
          data-testid="ai-dismiss"
          onClick={onDismiss}
        >
          不用了
        </button>
      </div>
    </div>
  );
}
