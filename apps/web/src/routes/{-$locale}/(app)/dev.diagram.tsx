import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useLocale } from "react-intlayer";
import { ALL_FIGURES } from "@/content/figures";
import { FIGURE_SIZE, type Figure, figureKey } from "@/content/types";
import { createGame } from "@papergenerals/game";
import { loadGameFonts } from "@/game/art";
import { toCanvasLocale } from "@/game/canvas-fonts";
import type { FlatBoard } from "@/game/flat-board";

/**
 * Unlisted: every diagram of the content pages drawn by the 2D board, for
 * authors and for the export script (scripts/content-diagrams.mjs saves
 * each canvas as public/images/content/<id>-<locale>.webp). `?id=` shows
 * one. docs/内容页开发.md.
 */
export const Route = createFileRoute("/{-$locale}/(app)/dev/diagram")({
  // Internal tool: only available in development builds.
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
  },
  validateSearch: (s: Record<string, unknown>) => ({
    id: typeof s.id === "string" ? s.id : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Content diagrams · Paper Generals" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: DiagramPage,
});

interface DiagramHook {
  ids: string[];
  /** Resolves when the diagram is drawn. */
  ready: Record<string, Promise<void>>;
  /** The drawn canvas as a data URL. */
  image: (id: string, type: string, quality: number) => string | null;
  /** Its size (CSS px) and what it draws (`figureKey`). */
  spec: (
    id: string
  ) => { width: number; height: number; key: string; variant: string } | null;
}

declare global {
  interface Window {
    __pgDiagrams?: DiagramHook;
  }
}

const hook: DiagramHook = {
  ids: [],
  ready: {},
  image: () => null,
  spec: () => null,
};
const boards = new Map<string, FlatBoard>();

function DiagramPage() {
  const { id } = Route.useSearch();
  const only = id?.split(",");
  const figures = only
    ? ALL_FIGURES.filter((f) => only.includes(f.id))
    : ALL_FIGURES;
  useEffect(() => {
    hook.ids = figures.map((f) => f.id);
    hook.image = (fid, type, quality) =>
      boards.get(fid)?.snapshot().toDataURL(type, quality) ?? null;
    hook.spec = (fid) => {
      const f = ALL_FIGURES.find((x) => x.id === fid);
      return f
        ? { ...FIGURE_SIZE[f.variant], key: figureKey(f), variant: f.variant }
        : null;
    };
    window.__pgDiagrams = hook;
  }, [figures]);
  return (
    <div className="flex flex-wrap gap-6 p-6">
      {figures.map((f) => (
        <Diagram figure={f} key={f.id} />
      ))}
    </div>
  );
}

function Diagram({ figure }: { figure: Figure }) {
  const ref = useRef<HTMLDivElement>(null);
  const { locale } = useLocale();
  useEffect(() => {
    let done!: () => void;
    hook.ready[figure.id] = new Promise((r) => (done = r));
    let board: FlatBoard | null = null;
    let cancelled = false;
    void (async () => {
      const canvasLocale = toCanvasLocale(locale);
      const [{ FlatBoard }] = await Promise.all([
        import("@/game/flat-board"),
        loadGameFonts(canvasLocale),
      ]);
      if (cancelled || !ref.current) return;
      board = new FlatBoard(ref.current, {
        variant: figure.variant,
        orientation: figure.orientation ?? "r",
        locale: canvasLocale,
      });
      boards.set(figure.id, board);
      const game = createGame(figure.variant, figure.fen);
      board.setPosition(game.board);
      if (figure.lastMove && figure.lastMove.from) {
        const mover =
          game.board[figure.lastMove.to[1]]?.[figure.lastMove.to[0]];
        board.markLastMove(
          figure.lastMove.from,
          figure.lastMove.to,
          mover?.side ?? "r"
        );
      }
      board.setMarks(figure.marks ?? []);
      await board.firstFrame;
      done();
    })();
    return () => {
      cancelled = true;
      board?.dispose();
      boards.delete(figure.id);
    };
  }, [figure, locale]);
  const size = FIGURE_SIZE[figure.variant];
  return (
    <figure>
      <div
        ref={ref}
        data-diagram={figure.id}
        style={{ width: size.width, height: size.height }}
      />
      <figcaption className="font-mono text-sm">{figure.id}</figcaption>
    </figure>
  );
}
