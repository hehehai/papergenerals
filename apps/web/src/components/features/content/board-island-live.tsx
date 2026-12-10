/**
 * The live part of a content page's board (board-island.tsx): the 3D or 2D
 * board over the diagram, and either
 * - a replay of a famous game (◀ ▶, jump to the start / end, autoplay, the
 *   move being shown, 「从这个局面和电脑接着下」 for the position on screen), or
 * - a 「试一试」 puzzle: the reader plays the side to move; the right move is
 *   answered (more moves) or praised (the mate), a wrong one is shown,
 *   explained and taken back; 「看答案」 plays the answer.
 * Loaded only when the page needs it (React.lazy), so it never weighs on
 * the page's first load.
 */
import {
  ChessGame,
  type Move,
  parsePgn,
  positionKey,
  sameSquare,
  ShogiGame,
  type Side,
  type Square,
  type VariantGame,
} from "@papergenerals/game";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { useVoicePreset } from "@/game/audio";
import type { Designs } from "@/game/board-scene";
import type { BoardSurface } from "@/game/board-surface";
import {
  type ContentBoardKind,
  setContentBoardKind,
  useContentBoardKind,
} from "@/game/content-board";
import { ReplayCache } from "@/game/replay-cache";
import { whyIllegal } from "@/game/why-illegal";
import { exposeTestHook } from "@/lib/test-hooks";
import { cn } from "@/lib/utils";
import { BoardView } from "../game/board/board-view";
import {
  PromotionPicker,
  ShogiPromotionPicker,
} from "../game/board/promotion-picker";
import { useGameBoard } from "../game/board/use-game-board";
import { ShogiHandRack } from "../game/hud/shogi-hand-rack";
import { FigureImage } from "./content-figure";
import { aiSideAfter } from "./ai-link";
import { IslandControls, type IslandProps, IslandFrame } from "./board-island";
import { useIllegalText } from "./illegal-text";

/**
 * Classic pieces (汉字 discs / chess silhouettes) on both boards, like the
 * diagrams: the reader compares the board with the picture and the text.
 */
const DESIGNS: Designs = { r: null, b: null };
const sameFromTo = (a: Move, b: Move) =>
  (a.from === null
    ? b.from === null && a.drop === b.drop
    : b.from !== null && sameSquare(a.from, b.from)) && sameSquare(a.to, b.to);
/** The move a puzzle expects: a promotion only to the piece it names. */
const isExpected = (expected: Move, move: Move) =>
  sameFromTo(expected, move) &&
  (!expected.promotion || expected.promotion === move.promotion) &&
  (expected.promote === undefined ||
    Boolean(expected.promote) === Boolean(move.promote));
/** Autoplay: one move this often (ms). */
const AUTOPLAY_MS = 1300;
/** A wrong puzzle move stays on the board this long before going back. */
const TAKE_BACK_MS = 1400;

export default function BoardIslandLive({
  active,
  ...props
}: IslandProps & {
  /** Near the viewport: keep a board (else only the picture). */
  active: boolean;
}) {
  const { variant, fen, mode } = props;
  // The replay's moves (a PGN is read here, in the lazy chunk).
  const gameMoves = useMemo(
    () =>
      mode.kind !== "replay"
        ? []
        : (mode.moves ?? (mode.pgn ? parsePgn(mode.pgn).moves : [])),
    [mode]
  );
  const ui = useIntlayer("content-ui");
  const c = ui.island;
  const colon = ui.colon.value;
  const chosen = useContentBoardKind();
  const kind = props.board ?? chosen;
  const cache = useMemo(() => new ReplayCache(), []);

  // The moves on the board (from `fen`), and what the reader is told.
  const [moves, setMoves] = useState<Move[]>([]);
  const movesRef = useRef(moves);
  movesRef.current = moves;
  const [note, setNote] = useState<
    | "turn"
    | "right"
    | "step"
    | "notMate"
    | "notCheck"
    | "notPiece"
    | "notStalemate"
    | "notMove"
    | "notMoveDraw"
    | "answer"
    | "illegal"
    | "defended"
    | "failed"
  >("turn");
  /** 「试一试」防守: why the reader's move holds or fails. */
  const [why, setWhy] = useState("");
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const noteRef = useRef(note);
  noteRef.current = note;
  const drawnRef = useRef(drawn);
  drawnRef.current = drawn;
  const start = cache.get([], variant, fen).game;
  const solver: Side = start.turn;
  const tries = mode.kind === "puzzle" || mode.kind === "defend";
  const solved =
    (mode.kind === "puzzle" && note === "right") ||
    (mode.kind === "defend" &&
      (note === "defended" || note === "failed" || note === "answer"));

  const voiceOf = useVoicePreset(DESIGNS, solver);
  const playRef = useRef<(move: Move) => void>(() => {});
  const refusedRef = useRef<(from: Square, to: Square) => void>(() => {});
  const [illegal, setIllegal] = useState<string | null>(null);
  const board = useGameBoard({
    cache,
    designs: DESIGNS,
    position: () => ({ moves: movesRef.current, variant, fen }),
    player: () => {
      if (!tries || busy || solved) return null;
      const m = movesRef.current;
      const g = cache.get(m, variant, fen).game;
      if (g.over || g.turn !== solver) return null;
      return { moves: m, variant, fen, side: solver };
    },
    play: (move) => playRef.current(move),
    // A move the rules don't allow: say why (蹩马腿, 没有炮架, 送将…).
    refused: (from, to) => refusedRef.current(from, to),
    voiceOf,
  });

  /** Show the position after `next` moves (animated when it is one more). */
  const goTo = useCallback(
    (next: Move[]) => {
      const before = movesRef.current;
      movesRef.current = next;
      setMoves(next);
      const added =
        next.length === before.length + 1 &&
        before.every((m, i) => sameFromTo(m, next[i]!));
      if (added) {
        const { game } = cache.get(next, variant, fen);
        board.animateMove(next[next.length - 1]!, game);
      } else board.resync();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cache, variant, fen]
  );

  // ------------------------------------------------------------ puzzle
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) =>
    timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  playRef.current = (move: Move) => {
    if (mode.kind === "defend") {
      const played = movesRef.current;
      const next = [...played, move];
      goTo(next);
      const group = mode.groups.find((g) =>
        g.moves.some((m) => sameFromTo(m, move))
      );
      setWhy(group?.why ?? "");
      if (!group || group.good) {
        setNote(group ? "defended" : "failed");
        if (group) props.onSolved?.();
        return;
      }
      setNote("failed");
      const reply = group.reply;
      if (reply) {
        setBusy(true);
        later(() => {
          goTo([...next, reply]);
          setBusy(false);
        }, 700);
      }
      return;
    }
    if (mode.kind !== "puzzle") return;
    const played = movesRef.current;
    const expected = mode.solution[played.length];
    const next = [...played, move];
    goTo(next);
    const after = cache.get(next, variant, fen).game;
    // A mate puzzle's last move: any mate will do (tests prove the earlier
    // moves are the only ones that win in time).
    const anyMate =
      (mode.goal ?? "mate") === "mate" &&
      played.length === mode.solution.length - 1 &&
      after.over &&
      after.result === solver;
    if ((expected && isExpected(expected, move)) || anyMate) {
      const reply = mode.solution[next.length];
      if (!reply || anyMate) {
        setNote("right");
        props.onSolved?.();
        return;
      }
      setNote("step");
      setBusy(true);
      later(() => {
        goTo([...next, reply]);
        setBusy(false);
        setNote("turn");
      }, 700);
      return;
    }
    // Legal (the board only allows legal moves) but not the answer.
    setNote(
      mode.goal === "material"
        ? "notPiece"
        : mode.goal === "move"
          ? after.over && after.reason === "stalemate"
            ? "notMoveDraw"
            : "notMove"
          : after.over && after.reason === "stalemate"
            ? "notStalemate"
            : after.inCheck
              ? "notMate"
              : "notCheck"
    );
    setBusy(true);
    later(() => {
      goTo(played);
      setBusy(false);
    }, TAKE_BACK_MS);
  };

  refusedRef.current = (from, to) => {
    if (!tries) return;
    const game = cache.get(movesRef.current, variant, fen).game;
    setIllegal(whyIllegal(variant, game, { from, to }));
    setNote("illegal");
  };

  const showAnswer = () => {
    if (mode.kind === "defend") {
      timers.current.forEach(clearTimeout);
      setNote("answer");
      setWhy(
        mode.groups.find((g) => g.moves.some((m) => sameFromTo(m, mode.best)))
          ?.why ?? ""
      );
      props.onAnswer?.();
      goTo([]);
      later(() => goTo([mode.best]), 600);
      return;
    }
    if (mode.kind !== "puzzle") return;
    timers.current.forEach(clearTimeout);
    setBusy(true);
    setNote("answer");
    props.onAnswer?.();
    goTo([]);
    mode.solution.forEach((_, i) =>
      later(
        () => {
          goTo(mode.solution.slice(0, i + 1));
          if (i === mode.solution.length - 1) setBusy(false);
        },
        600 + i * 900
      )
    );
  };

  const reset = () => {
    timers.current.forEach(clearTimeout);
    setBusy(false);
    setNote("turn");
    setWhy("");
    goTo([]);
  };

  // ------------------------------------------------------------ replay
  const total = gameMoves.length;
  const ply = moves.length;
  const show = (n: number) => {
    if (mode.kind !== "replay") return;
    goTo(gameMoves.slice(0, Math.max(0, Math.min(total, n))));
  };
  useEffect(() => {
    if (!playing || mode.kind !== "replay") return;
    if (ply >= total) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => show(ply + 1), AUTOPLAY_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, ply, total]);

  // Test hook: the boards of the page by diagram id.
  useEffect(() => {
    const w = window as unknown as {
      __pgIslands?: Record<string, unknown>;
    };
    const islands = { ...w.__pgIslands };
    islands[props.figure] = {
      click: board.onSquareClick,
      state: () => ({
        moves: movesRef.current.length,
        note: noteRef.current,
        board: board.sceneRef.current?.kind ?? null,
        drawn: drawnRef.current,
      }),
    };
    exposeTestHook("__pgIslands", islands);
  });

  // ------------------------------------------------------------ board
  const onReady = useCallback(
    (scene: BoardSurface) => {
      setDrawn(false);
      board.onReady(scene);
      void scene.firstFrame.then(() => setDrawn(true));
    },
    [board]
  );
  // A new board (3D ↔ 2D, back near the viewport) is drawn from scratch.
  useEffect(() => {
    if (!active) setDrawn(false);
  }, [active, kind]);

  const pick = (k: ContentBoardKind) => {
    setDrawn(false);
    setContentBoardKind(k);
  };

  const current = cache.get(moves, variant, fen).game;
  const sideName = (s: Side) => c.sides[s][variant].value;
  const illegalText = useIllegalText();

  const message =
    mode.kind === "defend"
      ? ({
          turn: `${c.yourMove({ side: sideName(solver) }).value} ${c.hintTap.value}`,
          // (「防住了！」 runs on in Chinese; English needs a space)
          defended: `${c.defended.value}${/[!.]$/.test(c.defended.value) ? " " : ""}${why}`,
          failed: why,
          answer: `${c.answer.value}${colon}${mode.answer}${why ? ` · ${why}` : ""}`,
          illegal: illegalText(variant, illegal) ?? c.illegal.value,
        }[note as "turn" | "defended" | "failed" | "answer" | "illegal"] ?? "")
      : mode.kind === "puzzle"
        ? {
            turn: props.tapOnly
              ? c.hintTap.value
              : `${c.yourMove({ side: sideName(solver) }).value} ${c.hintTap.value}`,
            right:
              mode.goal === "material"
                ? c.rightPiece.value
                : mode.goal === "move"
                  ? // (「对啦！」 runs on in Chinese; English needs a space)
                    `${c.rightMove.value}${mode.praise ? `${/[!.]$/.test(c.rightMove.value) ? " " : ""}${mode.praise}` : ""}`
                  : current.reason === "stalemate"
                    ? c.rightStuck.value
                    : c.right.value,
            step: c.rightStep.value,
            notMate: c.notMate.value,
            notCheck: c.notCheck.value,
            notPiece: c.notPiece.value,
            notStalemate: c.notStalemate.value,
            notMove: c.notMove.value,
            notMoveDraw: c.notMoveDraw.value,
            answer: `${c.answer.value}${colon}${mode.answer}`,
            illegal: illegalText(variant, illegal) ?? c.illegal.value,
          }[note as Exclude<typeof note, "defended" | "failed">]
        : ply === 0
          ? c.atStart.value
          : (() => {
              // Move numbers count both sides' turns (17. Rd8# is move 17),
              // from whoever moved first in the starting position.
              const k = ply - 1 + (solver === "b" ? 1 : 0);
              const mover: Side = k % 2 === 0 ? "r" : "b";
              const move = Math.floor(k / 2) + 1;
              return `${c.moveOf({ move, side: sideName(mover) }).value} · ${mode.labels[ply - 1]}`;
            })();

  return (
    <IslandFrame
      board={
        <>
          {props.picture ? (
            <div className={cn(drawn && active && "invisible")}>
              {props.picture}
            </div>
          ) : (
            <FigureImage
              alt={props.alt}
              className={cn(drawn && active && "invisible")}
              id={props.figure}
            />
          )}
          {active && (
            <div
              className={cn(
                "absolute inset-0 transition-opacity duration-300",
                drawn ? "opacity-100" : "opacity-0"
              )}
            >
              <BoardView
                key={kind}
                kind={kind}
                note={false}
                onReady={onReady}
                onSquareClick={board.onSquareClick}
                orientation={solver === "b" && tries ? "b" : "r"}
                variant={variant}
              />
            </div>
          )}
          {active &&
            board.promo &&
            (variant === "shogi" ? (
              <ShogiPromotionPicker
                compact
                onCancel={() => board.pickShogiPromotion(null)}
                onPick={(promote) => board.pickShogiPromotion(promote)}
                pieceType={board.promo.pieceType ?? "P"}
                side={solver}
              />
            ) : (
              // A pawn reached the last row (规则小题: 升变): which piece?
              <PromotionPicker
                compact
                onCancel={board.cancelPromotion}
                onPick={board.pickPromotion}
                side={solver}
              />
            ))}
          {!props.board && (
            <div className="absolute top-2 right-2 flex overflow-hidden rounded-md border-[1.5px] border-[rgb(47_43_58/0.45)] bg-white/85 font-cute text-[0.95rem]">
              {(["3d", "2d"] as const).map((k) => (
                <button
                  aria-pressed={kind === k}
                  className={cn(
                    "dd-focus px-2 py-0.5",
                    kind === k ? "bg-[#fff1b8] text-ink" : "text-pencil"
                  )}
                  key={k}
                  onClick={() => pick(k)}
                  title={c.boardSwitch.value}
                  type="button"
                >
                  {k === "3d" ? c.board3d : c.board2d}
                </button>
              ))}
            </div>
          )}
        </>
      }
      caption={props.caption}
      controls={
        <>
          {variant === "shogi" && current instanceof ShogiGame && (
            <div className="mb-2">
              <ShogiHandRack
                classicOnly={kind === "2d"}
                compact
                hand={current.hands[solver]}
                interactive={
                  tries && !busy && !solved && current.turn === solver
                }
                onSelect={board.selectDrop}
                selected={board.selectedDrop}
                showFaceToggle
                side={solver}
              />
            </div>
          )}
          <IslandControls
            ai={
              props.noAi
                ? false
                : current.over
                  ? null
                  : {
                      variant,
                      fen: positionFen(current),
                      // Puzzles and defences: the reader plays on with their own side.
                      side: aiSideAfter(mode.kind, solver, current.turn),
                    }
            }
            kind={mode.kind}
            message={message}
            newTab={props.newTab}
            puzzle={{
              canReset: moves.length > 0 || note !== "turn",
              canAnswer:
                mode.kind === "defend" ? note !== "answer" : !busy && !solved,
              reset,
              answer: showAnswer,
            }}
            replay={{
              ply,
              total,
              playing,
              show: (n) => {
                setPlaying(false);
                show(n);
              },
              toggle: () => setPlaying((p) => !p),
            }}
            success={note === "right" || note === "defended"}
          />
        </>
      }
      figure={props.figure}
      width={props.width}
    />
  );
}

/** The FEN of a game's position (xiangqi: our FEN with the side to move; shogi: SFEN). */
function positionFen(game: VariantGame): string {
  if (game instanceof ChessGame) return game.fen;
  if (game instanceof ShogiGame) return game.toSfen();
  return positionKey(game.board, game.turn);
}
