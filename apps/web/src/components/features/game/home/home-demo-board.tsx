/**
 * The home page's demo board: 中国象棋 and 国际象棋 take turns playing by
 * themselves (game/home-demo.ts), the page turning over between them; the
 * chips below switch the game. Paused while off screen or hidden.
 */
import { SHOGI_HAND_PIECE_TYPES, type Variant } from "@papergenerals/game";
import { useCallback, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { useIntlayer, useLocale } from "react-intlayer";
import { DoodleCard, Flower, Grass, Whale } from "@/components/doodle";
import type { Opening } from "@/game/board-scene";
import type { QualityTier } from "@/game/quality";
import type { BoardSurface } from "@/game/board-surface";
import { toCanvasLocale } from "@/game/canvas-fonts";
import { type HomeDemo, startHomeDemo } from "@/game/home-demo";
import { isHomePerf } from "@/lib/home-perf-entry";
import { exposeTestHook } from "@/lib/test-hooks";
import { BoardView } from "../board/board-view";
import { usePaperLabels } from "../board/paper-labels";
import { VariantChips } from "../common/variant-ui";
import { BoardDecor } from "./home-decor";

/** Representative demo game per site language: EN → chess, ZH → xiangqi, JA → shogi. */
export function defaultDemoVariant(locale: string | undefined): Variant {
  if (locale === "zh") return "xiangqi";
  if (locale === "ja") return "shogi";
  return "chess";
}

type DemoScene = Pick<BoardSurface, "variant" | "kind"> & { opening?: Opening };

/** Join the real draw, React commit and visibility in any order. The demo
 * can move before slow art arrives. A capture, reset or switch ends the
 * opening; ordinary non-capturing moves still show every piece. */
export class HomeBoardMarks implements Opening {
  readonly perSide: number;
  private scene?: DemoScene;
  private canvas?: HTMLCanvasElement;
  private quality?: QualityTier;
  private loaded = false;
  private visible = false;
  private seen = false;
  private done = false;
  private raf = 0;

  constructor(private variant: Variant) {
    this.perSide = variant === "shogi" ? 20 : 16;
  }

  attach(scene: DemoScene, canvas: HTMLCanvasElement) {
    if (this.done || scene.variant !== this.variant) return;
    this.scene = scene;
    this.canvas = canvas;
    scene.opening = this;
  }

  detach() {
    if (this.scene) this.scene.opening = undefined;
    this.scene = undefined;
    this.canvas = undefined;
    this.quality = undefined;
    this.loaded = false;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  stop() {
    this.done = true;
    this.detach();
  }

  get waiting() {
    return !this.quality;
  }

  submitted(quality: QualityTier) {
    this.quality = quality;
    this.schedule();
  }

  uncovered() {
    this.loaded = true;
    this.schedule();
  }

  visibility(visible: boolean) {
    if (this.done) return;
    this.visible = visible;
    if (visible && !this.seen) {
      this.seen = true;
      performance.mark("pg:home-board-visible");
    }
    this.schedule();
  }

  private schedule() {
    if (!this.visible || !this.quality || !this.loaded || this.raf) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      const { canvas, scene, quality, variant } = this;
      if (
        !this.visible ||
        document.hidden ||
        !canvas?.isConnected ||
        !canvas.width ||
        !canvas.height ||
        scene?.variant !== variant ||
        !quality
      )
        return;
      const rect = canvas.getBoundingClientRect();
      if (
        !rect.width ||
        !rect.height ||
        rect.bottom <= 0 ||
        rect.top >= innerHeight ||
        rect.right <= 0 ||
        rect.left >= innerWidth ||
        canvas.checkVisibility?.({
          opacityProperty: true,
          visibilityProperty: true,
        }) === false
      )
        return;
      performance.mark("pg:home-board-ready", {
        detail: { variant, kind: scene.kind, quality },
      });
      this.stop();
    });
  }
}

// Overlap with the 3D chunk, fonts and shader compilation. A slow or broken
// worker must not keep the loading indicator up indefinitely.
function preloadShogiStickers() {
  return import("@/game/shogi-stickers")
    .then(async ({ shogiStickerUrl, warmShogiSticker }) => {
      const jobs = [];
      for (const type of ["K", ...SHOGI_HAND_PIECE_TYPES] as const) {
        const job = warmShogiSticker(type);
        if (job) jobs.push(job);
        else preload(shogiStickerUrl(type)!, { as: "image" });
      }
      if (!jobs.length) return;
      let timer: ReturnType<typeof setTimeout>;
      const budget = new Promise<void>((resolve) => {
        timer = setTimeout(resolve, 2500);
      });
      // A late sticker invalidates the scene for the next display frame.
      // Give that redraw a turn within the same budget, without polling.
      const painted = Promise.allSettled(jobs).then(
        () => new Promise<number>((resolve) => requestAnimationFrame(resolve))
      );
      await Promise.race([painted, budget]).finally(() => clearTimeout(timer));
    })
    .catch(() => undefined);
}

export function DemoBoard() {
  const c = useIntlayer("home");
  const { locale } = useLocale();
  const defaultVariant = defaultDemoVariant(locale);
  const [opening] = useState(() =>
    isHomePerf() ? new HomeBoardMarks(defaultVariant) : undefined
  );
  const labels = usePaperLabels();
  const labelsRef = useRef(labels);
  useEffect(() => {
    labelsRef.current = labels;
  }, [labels]);
  // Representative game for the current language first, then they take turns.
  // Track which language-default the user's current selection belongs to so
  // switching locale resets cleanly without calling setState inside an effect.
  const [selection, setSelection] = useState<{
    base: Variant;
    variant: Variant;
  }>({ base: defaultVariant, variant: defaultVariant });
  const demoVariant =
    selection.base === defaultVariant ? selection.variant : defaultVariant;
  const setDemoVariant = useCallback(
    (variant: Variant) => setSelection({ base: defaultVariant, variant }),
    [defaultVariant]
  );
  const coverRef = useRef<HTMLCanvasElement>(null);
  const demo = useRef<HomeDemo | null>(null);
  const demoPaused = useRef(false);
  const onReady = useCallback(
    (scene: BoardSurface) => {
      if (!coverRef.current) return;
      // Reduced motion: no page turning and no switching by itself (the
      // chips still switch the game).
      const still = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      // Room for the chips at the bottom of the card.
      scene.setSafeInsets({ left: 0, right: 0, top: 0, bottom: 40 });
      const active = startHomeDemo({
        scene,
        cover: coverRef.current,
        labels: labelsRef.current,
        locale: toCanvasLocale(locale),
        auto: !still,
        animate: !still,
        onVariant: setDemoVariant,
      });
      demo.current = active;
      active.setPaused(demoPaused.current);
      exposeTestHook("__pgHomeDemo", active);
      return () => {
        active.stop();
        if (demo.current === active) demo.current = null;
      };
    },
    [locale, setDemoVariant]
  );
  useEffect(() => {
    // The grid section can still be visible long after the board scrolls out.
    const board = coverRef.current?.parentElement;
    if (!board) return;
    const update = () => {
      demoPaused.current = document.hidden || !visible;
      demo.current?.setPaused(demoPaused.current);
      opening?.visibility(!demoPaused.current);
    };
    const rect = board.getBoundingClientRect();
    let visible =
      rect.bottom > 0 &&
      rect.top < window.innerHeight &&
      rect.width > 0 &&
      rect.height > 0;
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      update();
    });
    observer.observe(board);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [opening]);

  return (
    <section
      aria-label={c.demo.value}
      className="relative flex min-w-0 flex-col max-lg:order-last max-lg:mt-4 lg:pt-36"
    >
      <BoardDecor variant={demoVariant} />
      <DoodleCard
        className="relative h-[clamp(340px,92vw,460px)] p-2 sm:h-[480px] lg:h-auto lg:max-h-[max(420px,calc(100dvh-19rem))] lg:w-full lg:max-w-[50rem] lg:self-center lg:aspect-[0.95] xl:aspect-[0.92]"
        rotate={0.8}
        seed="home-board"
        tape="corners"
        tone="white"
      >
        <div className="relative h-full overflow-hidden rounded-[6px]">
          <BoardView
            note={false}
            onLoad3d={
              defaultVariant === "shogi" ? preloadShogiStickers : undefined
            }
            opening={opening}
            onReady={onReady}
            onSquareClick={() => undefined}
            orientation="r"
            variant={defaultVariant}
          />
          {/* the page that turns over when the demo changes games */}
          <canvas
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
            hidden
            ref={coverRef}
          />
          <div className="absolute inset-x-0 bottom-1.5 z-10 flex justify-center px-1">
            <VariantChips
              aria-label={c.demoSwitch.value}
              className="flex-nowrap gap-1 [&_button]:px-2 [&_button]:py-1 [&_button]:text-[0.84rem] sm:gap-1.5 sm:[&_button]:px-2.5 sm:[&_button]:text-[0.9rem]"
              labels={{ shogi: c.demoShogiShort.value }}
              onValueChange={(v) => {
                opening?.stop();
                demo.current?.show(v);
              }}
              value={demoVariant}
            />
          </div>
        </div>
      </DoodleCard>
      <Whale className="pointer-events-none absolute -right-2 -bottom-10 z-10 w-28 sm:w-36 lg:-bottom-12 lg:w-40" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-8 left-2 z-10 flex items-end"
      >
        <Grass className="w-10" />
        <Flower className="-ml-1 w-8" />
      </div>
    </section>
  );
}
