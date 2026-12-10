/**
 * What happens in one lesson step: the position and the player's moves,
 * judging them (practice), scripted answers and the teaching computer
 * (battle), quiz answers, the demo (explain), hints, the teachers' lines
 * and the board (marks, clicks, animations). LessonStep draws the card.
 */
import { useRouteContext } from "@tanstack/react-router";
import {
  at,
  type Board,
  type Move,
  type Piece,
  type PieceType,
  type PromotionPieceType,
  ShogiGame,
  type ShogiHandPieceType,
  type Side,
  type Square,
  tutorMove,
  legalMovesOf,
  type VariantGame,
} from "@papergenerals/game";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { playCue } from "@/game/audio";
import type { BoardMark } from "@/game/board-scene";
import { EngineCancelledError, EngineClient } from "@/game/engine-client";
import { getGuestIdentity } from "@/game/guest";
import {
  goalReached,
  judgePractice,
  quizRight,
  stepGame,
  whyIllegal,
} from "@/game/learn/judge";
import type { Line } from "@/game/learn/text";
import type { LessonStep as Step, PracticeStep } from "@/game/learn/types";
import type { LessonContext } from "./lesson-context";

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

export type Feedback = { line: Line; tone: "bad" | "good" };

export function useLessonStep(ctx: LessonContext, step: Step) {
  const { variant, text } = ctx;
  const t = text.steps[step.id]!;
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
  /** A Shogi move into/out of enemy camp waiting for promote / keep choice. */
  const [shogiPromo, setShogiPromo] = useState<{
    from: Square;
    to: Square;
    pieceType: PieceType;
  } | null>(null);
  /** A Shogi hand piece selected to drop onto the board. */
  const [selectedDrop, setSelectedDropState] =
    useState<ShogiHandPieceType | null>(null);
  const selectedDropRef = useRef<ShogiHandPieceType | null>(null);
  const setSelectedDrop = useCallback((piece: ShogiHandPieceType | null) => {
    selectedDropRef.current = piece;
    setSelectedDropState(piece);
  }, []);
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
      setSelectedDrop(null);
      const last = g.moves[g.moves.length - 1];
      if (last)
        scene.markLastMove(
          last.from,
          last.to,
          at(g.board, last.to)?.side ?? "r"
        );
    },
    [scene, startGame, setSelectedDrop]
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
      variant === "chess" || variant === "shogi"
        ? stepGame(variant, step, [...before.moves, move]).board
        : undefined;
    const captures =
      !!victim ||
      (after !== undefined &&
        after.flat().filter(Boolean).length <
          before.board.flat().filter(Boolean).length);
    if (move.from) {
      await scene.playMove(
        move.from,
        move.to,
        () => playCue(captures ? "capture" : "land"),
        after
      );
    } else if (after) {
      if (scene.playDrop) {
        await scene.playDrop(move.to, after, () => playCue("land"));
      } else {
        scene.setPosition(after, lostOf(startGame.board, after));
        scene.markLastMove(null, move.to, before.turn);
        playCue("land");
      }
    }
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
  // The signed-in person (the (app) layout reads the session on every
  // navigation): the certificate's default name. Not the auth client's
  // session hook, which would bring better-auth into the lesson's chunk.
  const user = useRouteContext({
    strict: false,
    select: (c) => (c as { session?: { name?: string } | null }).session,
  });

  const endBattle = (g: VariantGame) => {
    if (step.kind !== "battle") return;
    const win = g.result === step.side;
    setResult(win ? "win" : "lose");
    if (win) {
      const name =
        user?.name || ctx.progress.graduated?.name || getGuestIdentity().name;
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
    setShogiPromo(null);
    setSelectedDrop(null);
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
    setShogiPromo(null);
    setSelectedDrop(null);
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
          ...(move.from
            ? [
                {
                  kind: "arrow" as const,
                  from: move.from,
                  to: move.to,
                  color: "green" as const,
                },
              ]
            : []),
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
            ...(r.move.from
              ? [
                  {
                    kind: "arrow" as const,
                    from: r.move.from,
                    to: r.move.to,
                    color: "green" as const,
                  },
                ]
              : []),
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
        variant === "chess" || variant === "shogi"
          ? stepGame(variant, step, [...played, m]).board
          : undefined;
      if (m.from) {
        await scene.playMove(
          m.from,
          m.to,
          () => playCue(victim ? "capture" : "land"),
          after
        );
      } else if (after) {
        if (scene.playDrop) {
          await scene.playDrop(m.to, after, () => playCue("land"));
        } else {
          scene.setPosition(after, lostOf(startGame.board, after));
          scene.markLastMove(null, m.to, g.turn);
          playCue("land");
        }
      }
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

  const selectDrop = (piece: ShogiHandPieceType | null) => {
    if (busy) return;
    if (step.kind === "explain" || step.kind === "quiz") return;
    if ((step.kind === "practice" && done) || result) return;
    if (!piece || piece === selectedDropRef.current) {
      setSelectedDrop(null);
      scene?.setSelection(null);
      return;
    }
    selected.current = null;
    setSelectedDrop(piece);
    const targets = game.legalDropTargets?.(piece) ?? [];
    scene?.setSelection(null, targets, game.turn);
    playCue("select");
  };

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
    const dropPiece = selectedDropRef.current;
    if (dropPiece) {
      setSelectedDrop(null);
      scene?.setSelection(null);
      play({ from: null, drop: dropPiece, to: sq });
      return;
    }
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
      if (variant === "shogi") {
        const mode = g.promotionModeAt?.(from, sq);
        if (mode === "forced") {
          play({ ...move, promote: true });
          return;
        }
        if (mode === "optional") {
          const pieceType = at(g.board, from)?.type;
          if (pieceType) {
            setShogiPromo({ from, to: sq, pieceType });
            return;
          }
        }
      } else if (g.needsPromotion(from, sq)) {
        // A chess pawn reaching the last rank: pick its piece first.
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
  const pickShogiPromotion = (promote: boolean) => {
    const p = shogiPromo;
    setShogiPromo(null);
    if (p)
      play({
        from: p.from,
        to: p.to,
        ...(promote ? { promote: true } : {}),
      });
  };
  const clickRef = useRef(onClick);
  clickRef.current = onClick;
  useEffect(() => {
    ctx.setBoardClick((sq) => clickRef.current(sq));
    return () => ctx.setBoardClick(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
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
    shogiHands: game instanceof ShogiGame ? game.hands : null,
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
  };
}
