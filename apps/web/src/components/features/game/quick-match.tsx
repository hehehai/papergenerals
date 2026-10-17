import {
  MATCH_TIME_CONTROL_KEYS,
  type MatchRequest,
  type MatchTimeControlKey,
} from "@papergenerals/game";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { type QueueInfo, useMatchmaking } from "@/game/use-matchmaking";
import { orpc } from "@/lib/orpc";

const PREFS_KEY = "pg-match-prefs";
/** After this long, offer to practise against the computer meanwhile. */
const OFFER_AI_AFTER_MS = 30_000;

const MODE_LABEL: Record<MatchRequest["mode"], string> = {
  friendly: "友谊赛",
  ranked: "积分赛",
};

function loadPrefs(signedIn: boolean): MatchRequest {
  try {
    const raw = JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}") as {
      mode?: unknown;
      tc?: unknown;
    };
    const tc = MATCH_TIME_CONTROL_KEYS.includes(raw.tc as MatchTimeControlKey)
      ? (raw.tc as MatchTimeControlKey)
      : "10+5";
    const mode = raw.mode === "ranked" && signedIn ? "ranked" : "friendly";
    return { mode, tc };
  } catch {
    return { mode: "friendly", tc: "10+5" };
  }
}

/** 「快速匹配」card for the home page, plus the waiting overlay. */
export function QuickMatchCard({ signedIn }: { signedIn: boolean }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<MatchRequest["mode"]>("friendly");
  const [tc, setTc] = useState<MatchTimeControlKey>("10+5");
  const match = useMatchmaking((code) => {
    void navigate({ to: "/r/$code", params: { code } });
  });

  useEffect(() => {
    const prefs = loadPrefs(signedIn);
    setMode(prefs.mode);
    setTc(prefs.tc);
  }, [signedIn]);

  const me = useQuery({
    ...orpc.app.game.me.queryOptions(),
    enabled: signedIn,
  });

  const go = () => {
    if (mode === "ranked" && !signedIn) return;
    localStorage.setItem(PREFS_KEY, JSON.stringify({ mode, tc }));
    match.start({ mode, tc });
  };

  return (
    <>
      <div
        className="pg-card pg-tape mt-8 p-5"
        style={{ transform: "rotate(0.5deg)" }}
        data-testid="quick-match"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="pg-hand shrink-0 text-3xl">快速匹配</h2>
          <span className="pg-hand hidden truncate text-lg text-[var(--pg-muted)] sm:inline">
            随手找个对手，马上开一盘
          </span>
        </div>
        <div className="pg-hand mt-3 space-y-3 text-xl">
          <Row label="对局">
            <Choice
              active={mode === "friendly"}
              onClick={() => setMode("friendly")}
            >
              友谊赛
            </Choice>
            <Choice
              active={mode === "ranked"}
              disabled={!signedIn}
              onClick={() => setMode("ranked")}
            >
              积分赛{!signedIn && "（需登录）"}
            </Choice>
          </Row>
          <Row label="计时">
            {MATCH_TIME_CONTROL_KEYS.map((k) => (
              <Choice key={k} active={tc === k} onClick={() => setTc(k)}>
                {k}
              </Choice>
            ))}
          </Row>
          <p className="text-lg text-[var(--pg-muted)]">
            {mode === "ranked" ? (
              <>
                按积分找水平相近的对手
                {me.data && <>（你现在 {Math.round(me.data.rating)} 分）</>}
                ，输赢计分。
              </>
            ) : signedIn ? (
              "不计积分，随机执红或执黑。"
            ) : (
              <>
                游客也能玩，不计积分。
                <Link to="/login" className="underline">
                  登录
                </Link>
                后可打积分赛。
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          className="pg-btn mt-4 w-full"
          data-tone="red"
          data-size="lg"
          disabled={match.active}
          onClick={go}
        >
          ⚔ 快速匹配
        </button>
        {match.error && !match.active && (
          <p
            role="alert"
            className="pg-hand mt-2 flex items-start justify-between gap-2 text-lg text-[var(--pg-red)]"
          >
            <span>{match.error}</span>
            <button
              type="button"
              className="shrink-0 text-[var(--pg-muted)] underline"
              onClick={match.clearError}
            >
              知道了
            </button>
          </p>
        )}
      </div>

      {match.active && match.request && match.startedAt !== null && (
        <SearchingOverlay
          request={match.request}
          startedAt={match.startedAt}
          queue={match.queue}
          phase={match.phase}
          onCancel={match.cancel}
        />
      )}
    </>
  );
}

function SearchingOverlay({
  request,
  startedAt,
  queue,
  phase,
  onCancel,
}: {
  request: MatchRequest;
  startedAt: number;
  queue: QueueInfo | null;
  phase: ReturnType<typeof useMatchmaking>["phase"];
  onCancel: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const elapsed = Math.max(0, now - startedAt);
  const secs = Math.floor(elapsed / 1000);
  const clock = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
  const matched = phase === "matched";

  let status: React.ReactNode;
  if (matched) status = "对手已就位，正在铺棋盘…";
  else if (phase === "reconnecting")
    status = (
      <span className="text-[var(--pg-red)]">网络断了一下，正在重连…</span>
    );
  else if (!queue) status = "正在连上匹配服务…";
  else
    status = (
      <>
        当前{" "}
        <span className="pg-cute text-2xl text-[var(--pg-red)]">
          {queue.waiting}
        </span>{" "}
        人在匹配
      </>
    );

  return (
    <dialog
      open
      className="fixed inset-0 z-50 m-0 grid h-dvh max-h-none w-full max-w-none place-items-center border-0 bg-[rgb(60_50_40/0.28)] p-4 text-[var(--pg-ink)] backdrop-blur-[1px]"
      aria-modal="true"
      aria-label="快速匹配中"
      data-testid="match-overlay"
    >
      <div
        className="pg-sticky pg-tape pg-hand w-full max-w-sm px-6 pt-7 pb-6 text-center"
        style={{ transform: "rotate(-1.5deg)" }}
      >
        <div className="text-lg text-[var(--pg-muted)]">
          {MODE_LABEL[request.mode]} · {request.tc}
        </div>
        <h2 className="pg-brush mt-1 text-4xl md:text-5xl">
          {matched ? "找到对手啦！" : "正在找对手…"}
        </h2>

        <PencilScribble done={matched} />

        <div
          className="pg-cute text-5xl tracking-wider"
          style={{ transform: "rotate(-2deg)" }}
          aria-label={`已等待 ${secs} 秒`}
        >
          {clock}
        </div>
        <p className="mt-2 text-xl" aria-live="polite">
          {status}
        </p>
        {request.mode === "ranked" && queue?.ratingWindow && !matched && (
          <p className="text-base text-[var(--pg-muted)]">
            积分差 ±{queue.ratingWindow} 以内，等得越久范围越宽
          </p>
        )}

        {!matched && (
          <div className="mt-5 flex flex-col items-center gap-2">
            <button
              ref={cancelRef}
              type="button"
              className="pg-btn w-40"
              onClick={onCancel}
            >
              取消
            </button>
            {elapsed >= OFFER_AI_AFTER_MS && (
              <Link
                to="/ai"
                className="pg-pop-in text-lg text-[var(--pg-blue)] underline decoration-wavy underline-offset-4"
              >
                人有点少？先和电脑练练 →
              </Link>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}

/** A pencil scribbling on the note while we wait. */
function PencilScribble({ done }: { done: boolean }) {
  return (
    <div
      className="relative mx-auto mt-9 mb-3 h-[90px] w-[220px]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 220 90" className="absolute inset-0 h-full w-full">
        <path
          className={done ? undefined : "pg-scribble"}
          d="M14 62 C 30 30, 44 78, 60 50 S 88 24, 100 56 S 128 80, 140 46 S 170 26, 180 58 S 200 70, 208 44"
          fill="none"
          stroke="var(--pg-ink)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={100}
        />
        {done && (
          <path
            d="M70 50 l22 20 l50 -46"
            fill="none"
            stroke="var(--pg-red)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
      {!done && (
        <div className="pg-pencil-track absolute top-0 left-0">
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
              <path d="M11 22 h18 v56 h-18 z" fill="#ffd43b" />
              <path d="M20 22 v56" strokeWidth="1.2" opacity="0.5" />
              <path d="M11 78 L20 100 L29 78 Z" fill="#f4d9b0" />
              <path d="M17.3 93.5 L20 100 L22.7 93.5 Z" fill="var(--pg-ink)" />
            </g>
          </svg>
        </div>
      )}
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-12 text-[var(--pg-muted)]">{label}</span>
      {children}
    </div>
  );
}

function Choice({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className="pg-btn"
      data-size="sm"
      data-tone={active ? "primary" : undefined}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
    >
      {active ? "✓ " : ""}
      {children}
    </button>
  );
}
