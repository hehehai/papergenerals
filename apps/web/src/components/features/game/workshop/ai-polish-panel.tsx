import {
  AI_POLISH_HINT_MAX,
  type AiPolishStyle,
  type PieceDesign,
  type SetPieceType,
  type Side,
} from "@papergenerals/game";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { useMemo, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { useOnline } from "@/hooks/use-online";
import { OfflineNotice } from "../../pwa/lazy";
import {
  DoodleButton,
  DoodleLoader,
  DoodleInput,
  DoodleSegmented,
  StickyNote,
} from "@/components/doodle";
import { useGameVariant } from "@/game/game-variant";
import { client, getErrorMessage, orpc } from "@/lib/orpc";
import { renderPolishInput } from "@/game/ai-polish-input";
import { useSlotName } from "./piece-labels";
import {
  type PolishResult as Result,
  PanelFrame,
  PanelTitle,
  ResultCard,
  Row,
  Sketching,
} from "./ai-polish-parts";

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
      G: s.G.value,
      S: s.S.value,
      L: s.L.value,
    }),
    [s, subjectKingChess, chess]
  );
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
  const online = useOnline();
  const subjects = usePieceSubjects();
  const pieceName = useSlotName();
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
          const { loadPaperCutout } = await import("@/game/paper-cutout");
          return (await loadPaperCutout(url)).front.toDataURL();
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
            ? online && <DoodleLoader label={c.quota.loading.value} />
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

          <OfflineNotice className="mt-3" what="polish" />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <DoodleButton
              tone="purple"
              data-testid="ai-polish"
              disabled={
                !online || !strokes.length || noQuota || generating || otherBusy
              }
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
