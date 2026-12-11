import {
  DEFAULT_VARIANT,
  type Side,
  type Square,
  type Variant,
} from "@papergenerals/game";
import { useEffect, useRef, useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { PageLoader } from "@/components/doodle/page-loader";
import { loadGameFonts } from "@/game/art";
import type { BoardScene } from "@/game/board-scene";
import type { BoardSurface } from "@/game/board-surface";
import { toCanvasLocale } from "@/game/canvas-fonts";
import {
  frameReports,
  getQuality,
  qualityProfile,
  reportFrameTimes,
  reportGpu,
  reportNo3d,
  type Tier3d,
} from "@/game/quality";
import { useBoardQuality } from "@/game/use-board-quality";
import { webglAvailable } from "@/game/webgl-support";
import { viewport } from "@/game/view-framing";
import { exposeTestHook } from "@/lib/test-hooks";
import { cn } from "@/lib/utils";
import { useBoardInsets } from "./board-insets";
import { BoardNudgeHint, useBoardNudgeHint } from "./board-nudge-hint";
import { FlatBoardNote } from "./flat-board-note";
import { usePaperLabels } from "./paper-labels";

interface BoardViewProps {
  /** 棋种: the board drawn (a new scene when it changes). */
  variant?: Variant;
  orientation: Side;
  onReady: (scene: BoardSurface) => void;
  onSquareClick: (square: Square) => void;
  className?: string;
  /**
   * Game screens: frame the board around the HUD panels marked with
   * `boardInset(...)`, and let the player nudge (pan) it a little.
   */
  game?: boolean;
  /** Show the one-time 「右键拖动可以挪棋盘」 hint now (HUD visible). */
  hint?: boolean;
  /** Say so when the page switched to the 2D board by itself (not on the home demo). */
  note?: boolean;
  /**
   * This board instead of the 画质 setting's (content pages: the reader's
   * 3D / 2D choice). Without WebGL it is the 2D board anyway.
   */
  kind?: "2d" | "3d";
}

/**
 * Mounts the board (client only, lazy-loaded): the 3D BoardScene at the
 * 画质 tier of game/quality.ts, or the 2D board (画质 2D, no WebGL, a lost
 * context, 自动 found it far too slow). Pages get a BoardSurface either way.
 */
export function BoardView({
  variant = DEFAULT_VARIANT,
  orientation,
  onReady,
  onSquareClick,
  className,
  game = false,
  hint = false,
  note = true,
  kind: preferred,
}: BoardViewProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<BoardSurface | null>(null);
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
  const quality = useBoardQuality();
  const no3d =
    quality.tier === "2d" &&
    (quality.reason === "no-webgl" || quality.reason === "context-lost");
  const kind =
    preferred && !no3d ? preferred : quality.tier === "2d" ? "2d" : "3d";
  // (Read when a 3D scene is built; later changes go through setQuality.)
  const qualityRef = useRef(quality);
  qualityRef.current = quality;
  const [showHint, dismissHint] = useBoardNudgeHint(
    game && hint && !loading && !failed && kind === "3d"
  );
  const dismissRef = useRef(dismissHint);
  dismissRef.current = dismissHint;
  const c = useIntlayer("board");
  const flat = useIntlayer("flat-board");
  const { locale } = useLocale();
  const canvasLocale = toCanvasLocale(locale);
  // Read when the scene is created (once per variant).
  const labels = usePaperLabels()[variant];
  const paperRef = useRef({
    locale: canvasLocale,
    labels,
    aria: c.ariaBoard.value,
    aria2d: flat.aria.value,
  });
  paperRef.current.locale = canvasLocale;
  paperRef.current.labels = labels;
  paperRef.current.aria = c.ariaBoard.value;
  paperRef.current.aria2d = flat.aria.value;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    (async () => {
      const { labels } = paperRef.current;
      const fonts = loadGameFonts(
        paperRef.current.locale,
        labels.title + labels.motto + labels.redFirst
      );
      const container = containerRef.current;
      let scene: BoardSurface;
      if (kind === "2d") {
        // No three.js: the 2D board is its own small chunk.
        const [{ FlatBoard }] = await Promise.all([
          import("@/game/flat-board"),
          fonts,
        ]);
        if (cancelled || !containerRef.current) return;
        scene = new FlatBoard(containerRef.current, {
          variant,
          orientation: orientationRef.current,
          onSquareClick: (sq) => clickRef.current(sq),
          game,
          insets: insetsRef.current,
          locale: paperRef.current.locale,
          labels: paperRef.current.labels,
          ariaLabel: paperRef.current.aria2d,
        });
      } else {
        // No WebGL here (a crawler without a GPU, WebGL turned off): the 2D
        // board, without downloading three.js first (this effect runs again
        // for it).
        if (!webglAvailable()) {
          reportNo3d("no-webgl");
          return;
        }
        let BoardSceneClass: typeof BoardScene;
        try {
          // The fonts and the 3D code (three.js) download side by side.
          [{ BoardScene: BoardSceneClass }] = await Promise.all([
            import("@/game/board-scene"),
            fonts,
          ]);
        } catch (error) {
          // The chunk did not load (offline without it, a broken network).
          console.error(error);
          if (!cancelled) setFailed(true);
          return;
        }
        if (cancelled || !container || !containerRef.current) return;
        const q = qualityRef.current;
        let built: BoardScene;
        try {
          built = new BoardSceneClass(containerRef.current, {
            variant,
            orientation: orientationRef.current,
            onSquareClick: (sq) => clickRef.current(sq),
            nudge: game,
            insets: insetsRef.current,
            locale: paperRef.current.locale,
            labels: paperRef.current.labels,
            ariaLabel: paperRef.current.aria,
            quality: qualityProfile(
              q.tier === "2d" ? "low" : q.tier,
              q.reducedMotion
            ),
            onFrameTimes: reportFrameTimes,
            onContextLost: () => reportNo3d("context-lost"),
          });
        } catch (error) {
          // No WebGL here: the 2D board (this effect runs again for it).
          console.warn("3D board unavailable, using the 2D board", error);
          containerRef.current.replaceChildren();
          reportNo3d("no-webgl");
          return;
        }
        reportGpu(built.gpu);
        // Panning once is proof enough that the player found it.
        built.onNudge = () => dismissRef.current();
        scene = built;
      }
      sceneRef.current = scene;
      readyRef.current(scene);
      // 「正在削铅笔…」 until the board is drawn (its shaders compile in the
      // background first).
      void scene.firstFrame.then(() => {
        if (!cancelled) setLoading(false);
      });
    })();
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
    // The scene is created once per variant and kind of board; orientation,
    // insets and the 3D tier are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, kind]);

  // 画质 changed between 3D tiers (the setting, or 自动 stepped down).
  useEffect(() => {
    const scene = sceneRef.current;
    if (scene?.kind !== "3d" || quality.tier === "2d") return;
    (scene as BoardScene).setQuality(
      qualityProfile(quality.tier as Tier3d, quality.reducedMotion)
    );
  }, [quality.tier, quality.reducedMotion]);

  useEffect(
    () =>
      exposeTestHook("__pgQuality", () => ({
        ...getQuality(),
        board: sceneRef.current?.kind ?? null,
        frames: [...frameReports],
      })),
    []
  );

  useEffect(() => {
    sceneRef.current?.setOrientation(orientation);
  }, [orientation]);

  useEffect(() => {
    sceneRef.current?.setSafeInsets(insets);
  }, [insets]);

  // The hint sits at the bottom of the area left free by the HUD: in its
  // bottom-right corner on wide screens (clear of the rank labels), centred
  // on narrow ones.
  const bottomOf = (show: boolean) => {
    if (!show || !width || !height) return null;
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
  };
  const hintAt = bottomOf(showHint);
  // (Boards without HUD panels are not measured: centred at the bottom.)
  const noteAt =
    kind !== "2d" || loading
      ? null
      : game
        ? bottomOf(true)
        : { className: "bottom-3 left-1/2 -translate-x-1/2", style: {} };

  return (
    <div
      className={cn("relative h-full w-full overflow-hidden", className)}
      data-board-kind={kind}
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
          {flat.loadFailed}
        </div>
      )}
      {hintAt && (
        <BoardNudgeHint
          className={hintAt.className}
          onDismiss={dismissHint}
          style={hintAt.style}
        />
      )}
      {noteAt && note && (
        <FlatBoardNote
          className={noteAt.className}
          reason={quality.reason}
          style={noteAt.style}
        />
      )}
    </div>
  );
}
