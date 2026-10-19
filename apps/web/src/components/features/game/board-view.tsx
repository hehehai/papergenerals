import {
  DEFAULT_VARIANT,
  type Side,
  type Square,
  type Variant,
} from "@papergenerals/game";
import { useEffect, useRef, useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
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
  // Read when the scene is created (once).
  const paperRef = useRef({
    locale: canvasLocale,
    labels: {
      title: c.paper.title.value,
      motto: c.paper.motto.value,
      redFirst: c.paper.redFirst.value,
    },
    aria: c.ariaBoard.value,
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadGameFonts(paperRef.current.locale);
        const { BoardScene } = await import("@/game/board-scene");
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
        setLoading(false);
        readyRef.current(scene);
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
        <div className="pg-hand absolute inset-0 grid place-items-center text-3xl text-[var(--pg-muted)]">
          {c.loading}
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
