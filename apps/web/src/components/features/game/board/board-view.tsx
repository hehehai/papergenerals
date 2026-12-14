import {
  DEFAULT_VARIANT,
  type Side,
  type Square,
  type Variant,
} from "@papergenerals/game";
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { PageLoader } from "@/components/doodle/page-loader";
import { loadGameFonts } from "@/game/art";
import type { BoardScene } from "@/game/board-scene";
import type { FlatBoard } from "@/game/flat-board";
import type { BoardSurface } from "@/game/board-surface";
import { toCanvasLocale } from "@/game/canvas-fonts";
import {
  frameReports,
  getQuality,
  qualityProfile,
  type QualityState,
  reportFrameTimes,
  reportGpu,
  reportNo3d,
} from "@/game/quality";
import { useBoardQuality } from "@/game/use-board-quality";
import { withWebgl } from "@/game/webgl-support";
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
  /** Start fetching art specific to this 3D scene alongside its code. */
  onLoad3d?: () => Promise<void>;
  /** Optional home-page timing. Independent of scene setup and the loader. */
  opening?: {
    attach(scene: BoardScene | FlatBoard, canvas: HTMLCanvasElement): void;
    detach(): void;
    uncovered(): void;
  };
  /** Optional cleanup runs before this particular scene is disposed. */
  onReady: (scene: BoardSurface) => void | (() => void);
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

function boardKind(quality: QualityState, preferred: BoardViewProps["kind"]) {
  const no3d =
    quality.tier === "2d" &&
    (quality.reason === "no-webgl" || quality.reason === "context-lost");
  return preferred && !no3d ? preferred : quality.tier === "2d" ? "2d" : "3d";
}

/**
 * Mounts the board (client only, lazy-loaded): the 3D BoardScene at the
 * 画质 tier of game/quality.ts, or the 2D board (画质 2D, no WebGL, a lost
 * context, 自动 found it far too slow). Pages get a BoardSurface either way.
 */
export function BoardView({
  variant = DEFAULT_VARIANT,
  orientation,
  onLoad3d,
  opening,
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
  const sceneRef = useRef<BoardScene | FlatBoard | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading"
  );
  const { insets, width, height } = useBoardInsets(rootRef, game);
  const quality = useBoardQuality();
  const kind = boardKind(quality, preferred);
  const [showHint, dismissHint] = useBoardNudgeHint(
    game && hint && status === "ready" && kind === "3d"
  );
  const c = useIntlayer("board");
  const flat = useIntlayer("flat-board");
  const { locale } = useLocale();
  const labels = usePaperLabels()[variant];

  // Loading is asynchronous. Read current props both after the download and
  // on later input, without rebuilding the scene for each change.
  const click = useEffectEvent(onSquareClick);
  const ready = useEffectEvent(onReady);
  const nudge = useEffectEvent(dismissHint);
  const sceneOptions = useEffectEvent(() => ({
    variant,
    orientation,
    insets,
    locale: toCanvasLocale(locale),
    labels,
    ariaLabel: kind === "2d" ? flat.aria.value : c.ariaBoard.value,
    onSquareClick: (sq: Square) => click(sq),
  }));

  useEffect(() => {
    // Hydration still sees the server's 3D snapshot. If this device chose
    // 2D, let useBoardQuality rerun the effect before probing or importing.
    if (kind !== boardKind(getQuality(), preferred)) return;
    let cancelled = false;
    let cleanup: void | (() => void);
    setStatus("loading");
    const mount = async () => {
      // Both boards use the same fonts. Start them before the synchronous WebGL probe.
      const { locale, labels } = sceneOptions();
      const fonts = loadGameFonts(
        locale,
        labels.title + labels.motto + labels.redFirst
      );
      let scene: BoardScene | FlatBoard;
      let art: Promise<void> | undefined;
      if (kind === "2d") {
        const { FlatBoard } = await loadFlatBoard(fonts);
        const container = containerRef.current;
        if (cancelled || !container) return;
        scene = new FlatBoard(container, { ...sceneOptions(), game });
      } else {
        const loading = withWebgl(() => {
          art = onLoad3d?.();
          return loadBoardScene(fonts);
        });
        if (!loading) {
          reportNo3d("no-webgl");
          return;
        }
        const { BoardScene } = await loading;
        const container = containerRef.current;
        if (cancelled || !container) return;
        const { tier, reducedMotion } = getQuality();
        try {
          scene = new BoardScene(container, {
            ...sceneOptions(),
            nudge: game,
            quality: qualityProfile(
              tier === "2d" ? "low" : tier,
              reducedMotion
            ),
            onFrameTimes: reportFrameTimes,
            onContextLost: () => {
              opening?.detach();
              reportNo3d("context-lost");
            },
          });
        } catch (error) {
          console.warn("3D board unavailable, using the 2D board", error);
          container.replaceChildren();
          reportNo3d("no-webgl");
          return;
        }
        reportGpu(scene.gpu);
        scene.onNudge = () => nudge();
      }
      sceneRef.current = scene;
      opening?.attach(scene, containerRef.current!.querySelector("canvas")!);
      cleanup = ready(scene);
      // Compile the real position while its art loads. Only the loading
      // indicator needs to wait for both, not the scene or ready().
      await Promise.all([scene.firstFrame, art]);
      if (!cancelled) setStatus("ready");
    };
    void mount().catch((error) => {
      if (cancelled) return;
      console.error(error);
      setStatus("failed");
    });
    return () => {
      cancelled = true;
      opening?.detach();
      try {
        if (typeof cleanup === "function") cleanup();
      } finally {
        sceneRef.current?.dispose();
        sceneRef.current = null;
      }
    };
  }, [variant, kind, game, preferred, onLoad3d, opening]);

  useLayoutEffect(() => {
    if (status === "ready") opening?.uncovered();
  }, [status, opening]);

  // 画质 changed between 3D tiers (the setting, or 自动 stepped down).
  useEffect(() => {
    const scene = sceneRef.current;
    if (scene?.kind !== "3d" || quality.tier === "2d") return;
    scene.setQuality(qualityProfile(quality.tier, quality.reducedMotion));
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
    kind !== "2d" || status !== "ready"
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
      {status === "loading" && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <PageLoader />
        </div>
      )}
      {status === "failed" && (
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

// Keep these imports in separate loaders: Vite can merge their preload lists
// in a conditional expression, downloading three.js even for the flat board.
async function loadFlatBoard(fonts: Promise<void>) {
  const [renderer] = await Promise.all([import("@/game/flat-board"), fonts]);
  return renderer;
}

async function loadBoardScene(fonts: Promise<void>) {
  const [renderer] = await Promise.all([import("@/game/board-scene"), fonts]);
  return renderer;
}
