/**
 * One lesson step: its card (title, the teachers' lines with subtitles
 * following the voice, the task, quiz options, buttons) and what happens
 * on the board (position, marks, the player's moves, scripted answers, the
 * teaching computer). Mounted fresh for every step (keyed by the step).
 */
import {
  at,
  type Board,
  type Move,
  type Piece,
  type PromotionPieceType,
  type Side,
  type Square,
  tutorMove,
  legalMovesOf,
  type VariantGame,
} from "@papergenerals/game";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleToggle, StickyNote } from "@/components/doodle";
import { playCue } from "@/game/audio";
import type { BoardMark } from "@/game/board-scene";
import { EngineCancelledError, EngineClient } from "@/game/engine-client";
import { getGuestIdentity } from "@/game/guest";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  goalReached,
  judgePractice,
  quizRight,
  stepGame,
  whyIllegal,
} from "@/game/learn/judge";
import type { Narrator } from "@/game/learn/narrator";
import type { Line } from "@/game/learn/text";
import type { LessonStep as Step, PracticeStep } from "@/game/learn/types";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { PromotionPicker } from "../game/board/promotion-picker";
import { SoundButton } from "../game/common/sound-settings";
import { LessonCertificate } from "./lesson-certificate";
import { useGroupNames } from "./lesson-steps";
import type { LessonContext } from "./lesson-view";
import { TeacherAvatar, useTeacherNames } from "./teachers";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Captured pieces per owner: ids of the start position missing now. */
function lostOf(start: Board, now: Board): Record<Side, number[]> {
  const alive = new Set(now.flat().flatMap((p) => (p ? [p.id] : [])));
  const lost: Record<Side, number[]> = { r: [], b: [] };
  for (const p of start.flat())
    if (p && !alive.has(p.id)) lost[p.side].push(p.id);
  return lost;
}

const NO_MARKS: BoardMark[] = [];

type Feedback = { line: Line; tone: "bad" | "good" };

export function LessonStep({ ctx, step }: { ctx: LessonContext; step: Step }) {
  const { variant, text } = ctx;
  const t = text.steps[step.id]!;
  const { lesson: l, kinds } = useIntlayer("learn");
  const groupNames = useGroupNames();
  const scene = ctx.scene;

  const [moves, setMoves] = useState<Move[]>([]);
  const [stage, setStage] = useState(0);
  const [done, setDone] = useState(
    ctx.progress.done.includes(step.id) && step.kind === "explain"
  );
  const [extra, setExtra] = useState<Line[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState<BoardMark[] | null>(null);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<"win" | "lose" | null>(null);
  const [certOpen, setCertOpen] = useState(false);
  const [thinking, setThinking] = useState(false);
  /** A pawn move to the last rank waiting for its piece (升变选子). */
  const [promo, setPromo] = useState<Move | null>(null);
  const wide = useMediaQuery("(min-width: 1024px)", true);
  /** The lines last spoken (not counting feedback): 「再听一遍」 replays them. */
  const [batch, setBatch] = useState<Line[]>(t.say);
  const [reset, setReset] = useState(0);
  const selected = useRef<Square | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const startGame = useMemo(() => stepGame(variant, step), [variant, step]);
  const game = useMemo(
    () => stepGame(variant, step, moves),
    [variant, step, moves]
  );
  const gameRef = useRef(game);
  gameRef.current = game;

  const stageMarks = useMemo((): BoardMark[] => {
    if (step.kind === "practice")
      return step.stages[stage]?.marks ?? step.marks ?? [];
    return step.marks ?? [];
  }, [step, stage]);
  const marks = useMemo(
    () => hint ?? (done && step.kind === "practice" ? NO_MARKS : stageMarks),
    [hint, done, step.kind, stageMarks]
  );

  // ------------------------------------------------------------ board sync
  const syncBoard = useCallback(
    (g: VariantGame) => {
      if (!scene) return;
      scene.setPosition(g.board, lostOf(startGame.board, g.board));
      scene.clearTrails();
      scene.setSelection(null);
      selected.current = null;
      const last = g.moves[g.moves.length - 1];
      if (last)
        scene.markLastMove(
          last.from,
          last.to,
          at(g.board, last.to)?.side ?? "r"
        );
    },
    [scene, startGame]
  );
  useEffect(() => {
    syncBoard(gameRef.current);
    // On a new scene and on 「重来」 / 「悔棋」 (reset), not on every move: moves animate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.sceneVersion, reset, syncBoard]);
  useEffect(() => {
    scene?.setMarks(marks);
  }, [scene, marks]);
  useEffect(() => () => ctx.scene?.setMarks([]), [ctx.scene]);

  // ------------------------------------------------------------ voices
  const say = useCallback(
    (lines: Line[], asBatch = true) => {
      if (asBatch) setBatch(lines);
      ctx.speak(lines);
    },
    [ctx]
  );
  useEffect(() => {
    ctx.intro(t.say);
    return () => ctx.stopSpeech();
    // Once per step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lineFor = (reason: string): Line =>
    t.wrong[reason] ??
    (reason === "not_mate"
      ? text.notMate
      : reason === "not_check"
        ? text.notCheck
        : text.why[reason]) ??
    text.why.not_task!;

  const mistake = (reason: string, from: Square | null) => {
    const line = lineFor(reason);
    setFeedback({ line, tone: "bad" });
    say([line], false);
    playCue("invalid");
    if (from) scene?.shake(from);
  };

  /**
   * Animate a move. Chess passes the board after it, so castling moves the
   * rook too, en passant takes the pawn beside and a promoted pawn turns
   * into its new piece (the scene compares piece ids).
   */
  const animate = async (move: Move, before: VariantGame) => {
    if (!scene) return;
    const victim = at(before.board, move.to);
    const after =
      variant === "chess"
        ? stepGame(variant, step, [...before.moves, move]).board
        : undefined;
    const captures =
      !!victim ||
      (after !== undefined &&
        after.flat().filter(Boolean).length <
          before.board.flat().filter(Boolean).length);
    await scene.playMove(
      move.from,
      move.to,
      () => playCue(captures ? "capture" : "land"),
      after
    );
  };

  // ------------------------------------------------------------ practice
  const finishPractice = (move: Move, before: Board) => {
    const s = step as PracticeStep;
    const key = s.outcome?.(move, before);
    const outcome = key ? t.outcomes[key] : undefined;
    const lines = [...(outcome ? [outcome] : []), ...t.done];
    const spoken = lines.length ? lines : [text.cheer[0]!];
    setExtra((e) => [...e, ...lines]);
    setDone(true);
    setFeedback(null);
    ctx.markDone(step.id);
    say(spoken);
  };

  const practiceMove = async (move: Move) => {
    const s = step as PracticeStep;
    const verdict = judgePractice(variant, s, stage, game, move);
    if (!verdict.ok) return mistake(verdict.reason, move.from);
    setBusy(true);
    setFeedback(null);
    setHint(null);
    scene?.setMarks([]);
    await animate(move, game);
    let next = [...moves, move];
    const reply = s.stages[stage]!.reply;
    if (reply) {
      await wait(450);
      if (!alive.current) return;
      await animate(reply, stepGame(variant, step, next));
      next = [...next, reply];
    }
    if (!alive.current) return;
    setMoves(next);
    setBusy(false);
    if (stage + 1 < s.stages.length) {
      const lines = t.stages[stage]?.say ?? [];
      setStage(stage + 1);
      setExtra((e) => [...e, ...lines]);
      if (lines.length) say(lines);
      else {
        setFeedback({
          line: text.cheer[stage % text.cheer.length]!,
          tone: "good",
        });
        say([text.cheer[stage % text.cheer.length]!], false);
      }
    } else finishPractice(move, game.board);
  };

  // ------------------------------------------------------------ battle
  const engine = useMemo(
    () => (step.kind === "battle" ? new EngineClient() : null),
    [step.kind]
  );
  useEffect(() => () => engine?.dispose(), [engine]);
  const { data: session } = authClient.useSession();

  const endBattle = (g: VariantGame) => {
    if (step.kind !== "battle") return;
    const win = g.result === step.side;
    setResult(win ? "win" : "lose");
    if (win) {
      const name =
        session?.user?.name ||
        ctx.progress.graduated?.name ||
        getGuestIdentity().name;
      ctx.graduate(name);
      ctx.markDone(step.id);
      setExtra((e) => [...e, ...text.battle.win]);
      say(text.battle.win);
      playCue("win");
      setTimeout(() => alive.current && setCertOpen(true), 1600);
    } else {
      // Chess: a draw (逼和…) has its own words.
      const line =
        g.result === "draw" && text.battle.draw
          ? text.battle.draw
          : text.battle.lose;
      setFeedback({ line, tone: "bad" });
      say([line], false);
      playCue("lose");
    }
  };

  const battleMove = async (move: Move) => {
    if (step.kind !== "battle") return;
    const reason = whyIllegal(variant, game, move);
    if (reason) return mistake(reason, move.from);
    engine?.cancel();
    setBusy(true);
    setFeedback(null);
    setHint(null);
    await animate(move, game);
    let next = [...moves, move];
    let g = stepGame(variant, step, next);
    setMoves(next);
    if (g.over) {
      setBusy(false);
      return endBattle(g);
    }
    setThinking(true);
    await wait(500);
    if (!alive.current) return;
    const reply = tutorMove(variant, step.fen, next);
    setThinking(false);
    if (reply) {
      const captured = at(g.board, reply.to);
      await animate(reply, g);
      if (!alive.current) return;
      next = [...next, reply];
      g = stepGame(variant, step, next);
      setMoves(next);
      if (captured && !g.over) {
        setFeedback({ line: text.battle.lostPiece, tone: "bad" });
        say([text.battle.lostPiece], false);
      }
    }
    setBusy(false);
    if (g.over) endBattle(g);
  };

  const undo = () => {
    if (busy || step.kind !== "battle" || !moves.length) return;
    engine?.cancel();
    let next = moves.slice(0, -1);
    // Back to a position where it is the player's move.
    while (next.length && stepGame(variant, step, next).turn !== step.side)
      next = next.slice(0, -1);
    setMoves(next);
    setResult(null);
    setHint(null);
    setFeedback(null);
    setPromo(null);
    gameRef.current = stepGame(variant, step, next);
    setReset((n) => n + 1);
  };

  const restart = () => {
    if (busy) return;
    engine?.cancel();
    setMoves([]);
    setStage(0);
    setResult(null);
    setHint(null);
    setFeedback(null);
    setPicked(null);
    setWrongPicks([]);
    setPromo(null);
    if (step.kind !== "explain") {
      setDone(false);
      setExtra([]);
    }
    gameRef.current = startGame;
    setReset((n) => n + 1);
  };

  // ------------------------------------------------------------ hints
  const showHint = async () => {
    if (busy) return;
    if (t.hint) say([t.hint], false);
    if (t.hint) setFeedback({ line: t.hint, tone: "good" });
    if (step.kind === "practice" && !done) {
      const goal = step.stages[stage]!.goal;
      let move: Move | undefined = step.stages[stage]!.hint;
      if (move) {
        // The stage names its hint.
      } else if ("moves" in goal) move = goal.moves[0];
      else
        move = legalMovesOf(game).find((m) =>
          goalReached(goal, m, stepGame(variant, step, [...moves, m]))
        );
      if (move)
        setHint([
          ...stageMarks.filter((m) => m.kind !== "glow"),
          { kind: "glow", at: [move.to] },
          { kind: "arrow", from: move.from, to: move.to, color: "green" },
        ]);
    } else if (step.kind === "battle" && engine && !result) {
      try {
        const r = await engine.search(
          variant,
          moves,
          { level: "expert", timeMs: 900 },
          { fen: step.fen }
        );
        if (r.move && alive.current)
          setHint([
            { kind: "glow", at: [r.move.to] },
            { kind: "arrow", from: r.move.from, to: r.move.to, color: "green" },
          ]);
      } catch (error) {
        if (!(error instanceof EngineCancelledError)) console.warn(error);
      }
    }
  };

  // ------------------------------------------------------------ quiz
  const answer = (a: { choice: number } | { square: Square }) => {
    if (step.kind !== "quiz" || done) return;
    if (quizRight(step, a)) {
      if ("choice" in a) setPicked(a.choice);
      if ("square" in a)
        setHint([
          { kind: "ring", at: [a.square], color: "green" },
          ...stageMarks,
        ]);
      setExtra((e) => [...e, ...t.done]);
      setDone(true);
      setFeedback(null);
      ctx.markDone(step.id);
      say(t.done);
      playCue("select");
    } else {
      if ("choice" in a) setWrongPicks((w) => [...w, a.choice]);
      const line = "choice" in a ? text.quizWrong : text.squareWrong;
      setFeedback({ line, tone: "bad" });
      say([line], false);
      playCue("invalid");
      if ("square" in a) scene?.shake(a.square);
    }
  };

  // ------------------------------------------------------------ demo (explain)
  const [demoRuns, setDemoRuns] = useState(0);
  const runDemo = useCallback(async () => {
    if (step.kind !== "explain" || !step.demo || !scene) return;
    setBusy(true);
    let g = startGame;
    syncBoard(g);
    await wait(500);
    const played: Move[] = [];
    for (const m of step.demo) {
      if (!alive.current) return;
      const victim = at(g.board, m.to);
      const after =
        variant === "chess"
          ? stepGame(variant, step, [...played, m]).board
          : undefined;
      await scene.playMove(
        m.from,
        m.to,
        () => playCue(victim ? "capture" : "land"),
        after
      );
      played.push(m);
      g = stepGame(variant, step, played);
      await wait(550);
    }
    if (!alive.current) return;
    gameRef.current = g;
    setBusy(false);
  }, [step, scene, startGame, syncBoard, variant]);
  const lastSayKey = t.say[t.say.length - 1]?.key;
  const demoStarted = useRef(false);
  useEffect(() => {
    if (step.kind !== "explain" || !step.demo || demoStarted.current || !scene)
      return;
    if (ctx.narration.key === lastSayKey) {
      demoStarted.current = true;
      void runDemo();
      return;
    }
    // Not narrating (muted, waiting for a click): show it after a moment.
    const timer = setTimeout(() => {
      if (!demoStarted.current && !ctx.narration.playing) {
        demoStarted.current = true;
        void runDemo();
      }
    }, 2600);
    return () => clearTimeout(timer);
  }, [
    ctx.narration.key,
    ctx.narration.playing,
    lastSayKey,
    runDemo,
    scene,
    step,
  ]);

  // ------------------------------------------------------------ board clicks
  const onClick = (sq: Square) => {
    if (busy) return;
    if (step.kind === "quiz") {
      if ("squares" in step.answer) answer({ square: sq });
      return;
    }
    if (step.kind === "explain") return;
    if ((step.kind === "practice" && done) || result) return;
    const g = game;
    const piece: Piece | null = at(g.board, sq);
    const from = selected.current;
    if (piece && piece.side === g.turn) {
      if (from && from[0] === sq[0] && from[1] === sq[1]) {
        selected.current = null;
        scene?.setSelection(null);
        return;
      }
      selected.current = sq;
      scene?.setSelection(sq, g.legalTargets(sq), piece.side);
      playCue("select");
      return;
    }
    if (from) {
      selected.current = null;
      scene?.setSelection(null);
      const move = { from, to: sq };
      // A pawn reaching the last rank: pick its piece first.
      if (g.needsPromotion(from, sq)) {
        setPromo(move);
        return;
      }
      play(move);
      return;
    }
    if (piece) mistake("not_your_piece", sq);
  };
  const play = (move: Move) =>
    void (step.kind === "battle" ? battleMove(move) : practiceMove(move));
  const pickPromotion = (type: PromotionPieceType) => {
    const move = promo;
    setPromo(null);
    if (move) play({ ...move, promotion: type });
  };
  const clickRef = useRef(onClick);
  clickRef.current = onClick;
  useEffect(() => {
    ctx.setBoardClick((sq) => clickRef.current(sq));
    return () => ctx.setBoardClick(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
  const speakingHere = narr.playing && lines.some((x) => x.key === narr.key);

  return (
    <div
      className="flex flex-col gap-4 px-4 py-4 sm:px-5"
      data-busy={busy || undefined}
      data-done={finished || undefined}
      data-kind={step.kind}
      data-moves={JSON.stringify(moves.map((m) => [...m.from, ...m.to]))}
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
              {result === "win"
                ? l.won
                : result === "lose"
                  ? l.lost
                  : thinking
                    ? l.thinking
                    : variant === "chess"
                      ? l.yourMoveWhite
                      : l.yourMove}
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
      {certOpen && ctx.progress.graduated && (
        <LessonCertificate
          variant={variant}
          date={ctx.progress.graduated.at}
          name={ctx.progress.graduated.name}
          onClose={() => setCertOpen(false)}
          onRename={(name) => ctx.graduate(name)}
        />
      )}
    </div>
  );
}

/** A teacher's speech bubble; the part already spoken is highlighted. */
function TeacherLine({
  line,
  narrator,
  speaking,
  tone,
}: {
  line: Line;
  narrator: Narrator;
  /** This line is the one being spoken. */
  speaking: boolean;
  tone?: "bad" | "good";
}) {
  const names = useTeacherNames();
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (speaking)
      ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [speaking]);
  // Subtitles: the part already spoken is marked (by characters, as the
  // voice goes). Only this line re-renders, when one more character is said.
  const chars = Array.from(line.text);
  const said = useSyncExternalStore(
    narrator.subscribe,
    () =>
      speaking && narrator.state.key === line.key
        ? Math.round(chars.length * narrator.state.progress)
        : 0,
    () => 0
  );
  return (
    <li
      className={cn(
        "flex items-start gap-2.5",
        line.who === "b" && "flex-row-reverse"
      )}
      data-line={line.key}
      data-speaking={speaking || undefined}
      ref={ref}
    >
      <TeacherAvatar
        className={cn(
          "transition-transform",
          speaking && "-rotate-6 scale-110"
        )}
        size={42}
        who={line.who}
      />
      <div
        className={cn(
          "relative min-w-0 flex-1 rounded-[14px_16px_15px_13px] border-[1.5px] px-3 py-2",
          tone === "bad"
            ? "border-crayon-red bg-crayon-red-light"
            : tone === "good"
              ? "border-crayon-green bg-crayon-green-light"
              : speaking
                ? "border-ink bg-white"
                : "border-[rgba(47,43,58,.35)] bg-paper-white"
        )}
      >
        <p
          className={cn(
            "font-hand text-[14px] text-pencil",
            line.who === "b" && "text-right"
          )}
        >
          {names[line.who]}
        </p>
        <p className="font-read text-[16px] leading-relaxed text-ink">
          {speaking ? (
            <>
              <span className="rounded-sm bg-[rgba(255,212,59,.55)]">
                {chars.slice(0, said).join("")}
              </span>
              {chars.slice(said).join("")}
            </>
          ) : (
            line.text
          )}
        </p>
      </div>
    </li>
  );
}
