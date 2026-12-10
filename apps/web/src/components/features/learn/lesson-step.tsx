/**
 * One lesson step's card: title, the teachers' lines with subtitles
 * following the voice, the task, quiz options and buttons; its logic is in
 * use-lesson-step.ts. Mounted fresh for every step (keyed by the step).
 */
import { lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  DoodleLoader,
  DoodleToggle,
  StickyNote,
} from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import type { LessonStep as Step } from "@/game/learn/types";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import {
  PromotionPicker,
  ShogiPromotionPicker,
} from "../game/board/promotion-picker";
import { SoundButton } from "../game/common/sound-settings";
import { ShogiHandRack } from "../game/hud/shogi-hand-rack";
import type { LessonContext } from "./lesson-context";
import { stepMore } from "./step-more";
import { useGroupNames } from "./lesson-steps";
import { TeacherLine } from "./teacher-line";
import { useLessonStep } from "./use-lesson-step";

// The graduation certificate (date formatting, the canvas export) loads
// when it is opened: the lesson's first screen doesn't need it.
const LessonCertificate = lazy(() =>
  import("./lesson-certificate").then((m) => ({
    default: m.LessonCertificate,
  }))
);

export function LessonStep({ ctx, step }: { ctx: LessonContext; step: Step }) {
  const { variant } = ctx;
  const { lesson: l, kinds } = useIntlayer("learn");
  const groupNames = useGroupNames();
  const wide = useMediaQuery("(min-width: 1024px)", true);
  const {
    t,
    game,
    moves,
    stage,
    done,
    extra,
    feedback,
    busy,
    wrongPicks,
    picked,
    result,
    certOpen,
    setCertOpen,
    thinking,
    promo,
    setPromo,
    shogiPromo,
    setShogiPromo,
    pickShogiPromotion,
    selectedDrop,
    selectDrop,
    shogiHands,
    batch,
    say,
    showHint,
    undo,
    restart,
    answer,
    runDemo,
    demoRuns,
    setDemoRuns,
    pickPromotion,
  } = useLessonStep(ctx, step);

  // ------------------------------------------------------------ card
  const lines = [...t.say, ...extra];
  const task =
    step.kind === "practice" && stage > 0
      ? (t.stages[stage - 1]?.task ?? t.task)
      : t.task;
  const finished = done || result === "win";
  const isLast = ctx.index === ctx.total - 1;
  const next = () => {
    if (step.kind === "explain") ctx.markDone(step.id);
    ctx.go(ctx.index + 1);
  };
  const narr = ctx.narration;
  const more = stepMore(variant, step.id);
  const speakingHere = narr.playing && lines.some((x) => x.key === narr.key);

  return (
    <div
      className="flex flex-col gap-4 px-4 py-4 sm:px-5"
      data-busy={busy || undefined}
      data-done={finished || undefined}
      data-kind={step.kind}
      data-moves={JSON.stringify(
        moves.map((m) => (m.from ? [...m.from, ...m.to] : [m.drop, ...m.to]))
      )}
      data-result={result ?? undefined}
      data-stage={stage}
      data-testid="lesson-card"
    >
      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-2 font-hand text-[17px] text-pencil">
          <span>{groupNames[step.group]}</span>
          <span aria-hidden>·</span>
          <span className="rounded-full bg-crayon-yellow-light px-2 font-cute text-[13px] text-ink">
            {
              {
                explain: kinds.explain,
                practice: kinds.practice,
                quiz: kinds.quiz,
                battle: kinds.battle,
              }[step.kind]
            }
          </span>
          <span className="ml-auto" data-testid="lesson-step-of">
            {l.stepOf({ n: ctx.index + 1, total: ctx.total })}
          </span>
          <button
            aria-expanded={!ctx.collapsed}
            className="dd-focus rounded-full border border-[rgba(47,43,58,.35)] px-2 font-cute text-[13px] text-ink-soft lg:hidden"
            data-testid="lesson-collapse"
            onClick={() => ctx.setCollapsed(!ctx.collapsed)}
            type="button"
          >
            {ctx.collapsed ? l.expand : l.collapse}
          </button>
        </div>
        <h1
          className="font-brush text-[30px] leading-tight text-ink sm:text-[34px]"
          data-testid="lesson-title"
        >
          {t.title}
          {finished && (
            <span
              className="ml-2 align-middle font-cute text-[16px] text-crayon-green-text"
              data-testid="lesson-done"
            >
              ✓ {l.taskDone}
            </span>
          )}
        </h1>
      </header>

      <div
        className="flex flex-wrap items-center gap-2"
        data-testid="lesson-audio"
      >
        {ctx.needsTap && !ctx.muted && !narr.playing ? (
          <DoodleButton
            data-testid="lesson-tap"
            onClick={() => say(batch)}
            size="sm"
            tone="yellow"
          >
            {l.tapToHear}
          </DoodleButton>
        ) : speakingHere || narr.playing ? (
          <DoodleButton
            data-testid="lesson-pause"
            onClick={() => ctx.stopSpeech()}
            size="xs"
          >
            {l.pause}
          </DoodleButton>
        ) : (
          <DoodleButton
            data-testid="lesson-play"
            disabled={ctx.muted}
            onClick={() => say(batch)}
            size="xs"
          >
            {l.play}
          </DoodleButton>
        )}
        <DoodleButton
          data-testid="lesson-replay"
          disabled={ctx.muted}
          onClick={() => say(lines.length ? [...t.say, ...extra] : batch)}
          size="xs"
        >
          {l.replay}
        </DoodleButton>
        <DoodleToggle
          checked={ctx.prefs.autoplay}
          data-testid="lesson-autoplay"
          label={<span className="font-cute text-[14px]">{l.autoplay}</span>}
          onCheckedChange={(on) => ctx.setPrefs({ ...ctx.prefs, autoplay: on })}
          size="sm"
          title={l.autoplayHint.value}
        />
        <div className="ml-auto">
          <SoundButton size="xs" />
        </div>
        {ctx.muted && (
          <p
            className="w-full font-hand text-[16px] text-faint"
            data-testid="lesson-muted"
          >
            {l.muted}
          </p>
        )}
      </div>

      <ol
        className={cn(
          "flex flex-col gap-2.5",
          ctx.collapsed && "max-lg:hidden"
        )}
        data-testid="lesson-lines"
      >
        {lines.map((line) => (
          <TeacherLine
            key={line.key}
            line={line}
            narrator={ctx.narrator}
            speaking={narr.key === line.key}
          />
        ))}
      </ol>

      {feedback && (
        <ul data-testid="lesson-feedback" data-tone={feedback.tone}>
          <TeacherLine
            line={feedback.line}
            narrator={ctx.narrator}
            speaking={narr.key === feedback.line.key}
            tone={feedback.tone}
          />
        </ul>
      )}

      {task && (
        <StickyNote
          className="self-start"
          data-testid="lesson-task"
          rotate={-1.2}
          tone={finished ? "green" : "yellow"}
        >
          <p className="font-hand text-[15px] text-pencil">{l.task}</p>
          <p className="font-cute text-[18px] leading-snug text-ink">
            {finished ? "✓ " : ""}
            {task}
          </p>
          {step.kind === "battle" && (
            <p
              className="mt-1 font-hand text-[16px] text-pencil"
              data-testid="lesson-battle-status"
            >
              {result === "win" ? (
                l.won
              ) : result === "lose" ? (
                l.lost
              ) : thinking ? (
                <DoodleLoader delay={false} label={l.thinking.value} />
              ) : variant === "chess" ? (
                l.yourMoveWhite
              ) : variant === "shogi" ? (
                l.yourMoveSente
              ) : (
                l.yourMove
              )}
            </p>
          )}
        </StickyNote>
      )}

      {step.kind === "quiz" && t.options.length > 0 && (
        <div className="grid gap-2" data-testid="lesson-options">
          {t.options.map((o, i) => {
            const wrong = wrongPicks.includes(i);
            const right = picked === i;
            return (
              <DoodleButton
                align="start"
                block
                data-option={i}
                disabled={done && !right}
                key={o}
                onClick={() => answer({ choice: i })}
                size="sm"
                tone={right ? "green" : wrong ? "red" : "plain"}
              >
                {right ? "✓ " : wrong ? "✗ " : ""}
                {o}
              </DoodleButton>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap gap-2" data-testid="lesson-actions">
        {t.hint && !finished && step.kind !== "explain" && (
          <DoodleButton
            data-testid="lesson-hint"
            onClick={() => void showHint()}
            size="sm"
            tone="yellow"
          >
            {l.hint}
          </DoodleButton>
        )}
        {step.kind === "practice" && (moves.length > 0 || done) && (
          <DoodleButton
            data-testid="lesson-retry"
            disabled={busy}
            onClick={restart}
            size="sm"
          >
            {l.retry}
          </DoodleButton>
        )}
        {step.kind === "battle" && (
          <>
            <DoodleButton
              data-testid="lesson-undo"
              disabled={busy || !moves.length}
              onClick={undo}
              size="sm"
            >
              {l.undo}
            </DoodleButton>
            <DoodleButton
              data-testid="lesson-restart"
              disabled={busy || !moves.length}
              onClick={restart}
              size="sm"
            >
              {l.restart}
            </DoodleButton>
          </>
        )}
        {step.kind === "battle" && ctx.progress.graduated && (
          <DoodleButton
            data-testid="lesson-cert"
            onClick={() => setCertOpen(true)}
            size="sm"
            tone="green"
          >
            {l.certificate}
          </DoodleButton>
        )}
        {step.kind === "explain" && step.demo && (
          <DoodleButton
            data-testid="lesson-demo"
            disabled={busy}
            onClick={() => {
              setDemoRuns(demoRuns + 1);
              void runDemo();
            }}
            size="sm"
          >
            {l.watchAgain}
          </DoodleButton>
        )}
      </div>

      {more && (
        <LocalizedLink
          className="dd-focus self-start font-hand text-[17px] text-crayon-blue underline decoration-dashed underline-offset-4 hover:text-ink"
          data-testid="lesson-more"
          hash={more.hash}
          to={more.to}
        >
          {more.kind === "rules"
            ? l.more.rules
            : more.kind === "mates"
              ? l.more.mates
              : more.kind === "xqGame"
                ? l.more.xqGame
                : l.more.game}
        </LocalizedLink>
      )}
      <nav className="mt-2 flex items-center gap-2 border-t border-dashed border-[rgba(47,43,58,.25)] pt-4">
        <DoodleButton
          data-testid="lesson-prev"
          disabled={ctx.index === 0}
          onClick={() => ctx.go(ctx.index - 1)}
          size="sm"
        >
          {l.prev}
        </DoodleButton>
        {!isLast && (
          <DoodleButton
            className="ml-auto"
            data-testid="lesson-next"
            onClick={next}
            size="md"
            tone={finished || step.kind === "explain" ? "red" : "plain"}
          >
            {ctx.text.steps[ctx.entry.course.steps[ctx.index + 1]!.id] &&
            ctx.entry.course.steps[ctx.index + 1]!.kind === "battle"
              ? l.toGraduation
              : l.next}
          </DoodleButton>
        )}
      </nav>
      {promo &&
        ctx.boardEl &&
        createPortal(
          <PromotionPicker
            compact={!wide}
            onCancel={() => setPromo(null)}
            onPick={pickPromotion}
            side={game.turn}
          />,
          ctx.boardEl
        )}
      {shogiPromo &&
        ctx.boardEl &&
        createPortal(
          <ShogiPromotionPicker
            compact={!wide}
            onCancel={() => setShogiPromo(null)}
            onPick={pickShogiPromotion}
            pieceType={shogiPromo.pieceType}
            side={game.turn}
          />,
          ctx.boardEl
        )}
      {variant === "shogi" &&
        shogiHands &&
        ctx.boardEl &&
        createPortal(
          <div className="pointer-events-none absolute inset-x-2 bottom-2 z-20 flex items-end justify-between gap-2">
            <ShogiHandRack
              compact={!wide}
              hand={shogiHands.r}
              interactive={
                !busy &&
                !done &&
                !result &&
                step.kind !== "explain" &&
                step.kind !== "quiz"
              }
              onSelect={(piece) => selectDrop(piece)}
              selected={selectedDrop}
              showFaceToggle
              side="r"
            />
          </div>,
          ctx.boardEl
        )}
      {certOpen && ctx.progress.graduated && (
        <Suspense fallback={null}>
          <LessonCertificate
            variant={variant}
            date={ctx.progress.graduated.at}
            name={ctx.progress.graduated.name}
            onClose={() => setCertOpen(false)}
            onRename={(name) => ctx.graduate(name)}
          />
        </Suspense>
      )}
    </div>
  );
}
