import {
  DEFAULT_VARIANT,
  type Side,
  type Square,
  type Variant,
} from "@papergenerals/game";
import { useEffect, useRef, useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { PageLoader } from "@/components/doodle/page-loader";
import type { BoardScene } from "@/game/board-scene";
import { loadGameFonts } from "@/game/art";
import { toCanvasLocale } from "@/game/canvas-fonts";
import { viewport } from "@/game/view-framing";
import { cn } from "@/lib/utils";
import { useBoardInsets } from "./board-insets";
import { BoardNudgeHint, useBoardNudgeHint } from "./board-nudge-hint";

interface BoardViewProps {
  /** 棋种: the board drawn (a new scene when it changes). */
  variant?: Variant;
  orientation: Side;
  onReady: (scene: BoardScene) => void;
  onSquareClick: (square: Square) => void;
  className?: string;
  /**
   * Game screens: frame the board around the HUD panels marked with
   * `boardInset(...)`, and let the player nudge (pan) it a little.
   */
  game?: boolean;
  /** Show the one-time 「右键拖动可以挪棋盘」 hint now (HUD visible). */
  hint?: boolean;
}

/** Mounts the Three.js board (client only, lazy-loaded). */
export function BoardView({
  variant = DEFAULT_VARIANT,
  orientation,
  onReady,
  onSquareClick,
  className,
  game = false,
  hint = false,
}: BoardViewProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<BoardScene | null>(null);
  const clickRef = useRef(onSquareClick);
  clickRef.current = onSquareClick;
  const readyRef = useRef(onReady);
  readyRef.current = onReady;
  // The scene loads asynchronously: use the orientation current at that time.
  const orientationRef = useRef(orientation);
  orientationRef.current = orientation;
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const { insets, width, height } = useBoardInsets(rootRef, game);
  const insetsRef = useRef(insets);
  insetsRef.current = insets;
  const [showHint, dismissHint] = useBoardNudgeHint(
    game && hint && !loading && !failed
  );
  const dismissRef = useRef(dismissHint);
  dismissRef.current = dismissHint;
  const c = useIntlayer("board");
  const { locale } = useLocale();
  const canvasLocale = toCanvasLocale(locale);
  // Read when the scene is created (once per variant).
  const paper = variant === "chess" ? c.paperChess : c.paper;
  const paperRef = useRef({
    locale: canvasLocale,
    labels: { title: "", motto: "", redFirst: "" },
    aria: c.ariaBoard.value,
  });
  paperRef.current.labels = {
    title: paper.title.value,
    motto: paper.motto.value,
    redFirst: paper.redFirst.value,
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { labels } = paperRef.current;
        // The fonts and the 3D code (three.js) download side by side.
        const [{ BoardScene }] = await Promise.all([
          import("@/game/board-scene"),
          loadGameFonts(
            paperRef.current.locale,
            labels.title + labels.motto + labels.redFirst
          ),
        ]);
        if (cancelled || !containerRef.current) return;
        const scene = new BoardScene(containerRef.current, {
          variant,
          orientation: orientationRef.current,
          onSquareClick: (sq) => clickRef.current(sq),
          nudge: game,
          insets: insetsRef.current,
          locale: paperRef.current.locale,
          labels: paperRef.current.labels,
          ariaLabel: paperRef.current.aria,
        });
        // Panning once is proof enough that the player found it.
        scene.onNudge = () => dismissRef.current();
        sceneRef.current = scene;
        readyRef.current(scene);
        // 「正在削铅笔…」 until the board is drawn (its shaders compile in the
        // background first).
        void scene.firstFrame.then(() => {
          if (!cancelled) setLoading(false);
        });
      } catch (error) {
        console.error(error);
        setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
    // The scene is created once per variant; orientation / insets are
    // applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  useEffect(() => {
    sceneRef.current?.setOrientation(orientation);
  }, [orientation]);

  useEffect(() => {
    sceneRef.current?.setSafeInsets(insets);
  }, [insets]);

  // The hint sits at the bottom of the area left free by the HUD: in its
  // bottom-right corner on wide screens (clear of the rank labels), centred
  // on narrow ones.
  const hintAt = (() => {
    if (!showHint || !width || !height) return null;
    const vp = viewport(width, height, insets);
    const bottom = (height - vp.h) / 2 + vp.shiftY + 14;
    if (vp.w >= 640)
      return {
        className: "",
        style: { right: (width - vp.w) / 2 + vp.shiftX + 16, bottom },
      };
    return {
      className: "-translate-x-1/2",
      style: { left: width / 2 - vp.shiftX, bottom },
    };
  })();

  return (
    <div
      className={cn("relative h-full w-full overflow-hidden", className)}
      ref={rootRef}
    >
      <div ref={containerRef} className="absolute inset-0" />
      {loading && !failed && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <PageLoader />
        </div>
      )}
      {failed && (
        <div className="pg-hand absolute inset-0 grid place-items-center p-6 text-center text-2xl">
          {c.noWebgl}
        </div>
      )}
      {hintAt && (
        <BoardNudgeHint
          className={hintAt.className}
          onDismiss={dismissHint}
          style={hintAt.style}
        />
      )}
    </div>
  );
}
