/**
 * /learn/<game>: the lessons. Left: the step list (desktop) and the card of
 * the step on screen (lesson-step.tsx); right: the board (3D BoardScene or the 2D board).
 * Phones: board on top, card below, the step list in a drawer.
 *
 * This file owns what lives across steps: the board scene, progress
 * (localStorage, per game), the voice player (narrator.ts) and the
 * address (`?step=`). Each step's own state lives in <LessonStep>, keyed by
 * the step, so moving to another step starts it fresh.
 */
import { DEFAULT_SET, type Square, type Variant } from "@papergenerals/game";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleCard } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import type { BoardSurface } from "@/game/board-surface";
import { GameVariantProvider } from "@/game/game-variant";
import { COURSES, type CourseEntry } from "@/game/learn/courses";
import {
  DEFAULT_PREFS,
  type LessonPrefs,
  loadPrefs,
  savePrefs,
} from "@/game/learn/progress";
import { type CourseText, courseText } from "@/game/learn/text";
import { exposeTestHook } from "@/lib/test-hooks";
import { cn } from "@/lib/utils";
import { BoardView } from "../game/board/board-view";
import type { LessonContext } from "./lesson-context";
import { LessonStep } from "./lesson-step";
import { LessonSteps } from "./lesson-steps";
import { useLessonProgress } from "./use-lesson-progress";
import { useLessonVoice } from "./use-lesson-voice";
import { useAfterLoad } from "@/hooks/use-after-load";

// The phones' step drawer (Base UI's dialog) mounts once the page is up.
const LessonStepsDrawer = lazy(() =>
  import("./lesson-steps-drawer").then((m) => ({
    default: m.LessonStepsDrawer,
  }))
);

/** The route's component: a course, or 「not available yet」. */
export function LessonPage({
  variant,
  step,
  known,
}: {
  variant: Variant;
  step?: string;
  known: boolean;
}) {
  const entry = known ? COURSES[variant] : undefined;
  if (!entry) return <NotAvailable />;
  if (variant === "chess") return <ChessLessons entry={entry} step={step} />;
  if (variant === "shogi") return <ShogiLessons entry={entry} step={step} />;
  return <XiangqiLessons entry={entry} step={step} />;
}

/** 中国象棋: its dictionary (`useIntlayer` needs a literal key per course). */
function XiangqiLessons({
  entry,
  step,
}: {
  entry: CourseEntry;
  step?: string;
}) {
  const raw = useIntlayer("learn-xiangqi");
  const text = useMemo(() => courseText(raw), [raw]);
  return <LessonView entry={entry} stepParam={step} text={text} />;
}

/** 国际象棋: its dictionary. */
function ChessLessons({ entry, step }: { entry: CourseEntry; step?: string }) {
  const raw = useIntlayer("learn-chess");
  const text = useMemo(() => courseText(raw), [raw]);
  return <LessonView entry={entry} stepParam={step} text={text} />;
}

/** 日本将棋: its dictionary. */
function ShogiLessons({ entry, step }: { entry: CourseEntry; step?: string }) {
  const raw = useIntlayer("learn-shogi");
  const text = useMemo(() => courseText(raw), [raw]);
  return <LessonView entry={entry} stepParam={step} text={text} />;
}

function NotAvailable() {
  const { lesson } = useIntlayer("learn");
  return (
    <div className="container mx-auto max-w-xl px-4 py-16">
      <DoodleCard className="flex flex-col items-start gap-4 p-6" tape>
        <p className="font-hand text-[24px] text-ink">{lesson.notAvailable}</p>
        <DoodleButton render={<LocalizedLink to="/learn" />} tone="red">
          {lesson.allSteps}
        </DoodleButton>
      </DoodleCard>
    </div>
  );
}

function LessonView({
  entry,
  text,
  stepParam,
}: {
  entry: CourseEntry;
  text: CourseText;
  stepParam?: string;
}) {
  const { course } = entry;
  const variant = course.variant;

  const { progress, index, step, go, markDone, graduate, startOver } =
    useLessonProgress(course, stepParam);

  const [prefs, setPrefsState] = useState<LessonPrefs>(DEFAULT_PREFS);
  useEffect(() => setPrefsState(loadPrefs()), []);
  const setPrefs = useCallback((p: LessonPrefs) => {
    setPrefsState(p);
    savePrefs(p);
  }, []);
  const { narrator, narration, muted, needsTap, speak, intro, stopSpeech } =
    useLessonVoice(entry, prefs.autoplay);

  // ------------------------------------------------------------ board
  const sceneRef = useRef<BoardSurface | null>(null);
  const [scene, setScene] = useState<BoardSurface | null>(null);
  const [sceneVersion, setSceneVersion] = useState(0);
  const clickRef = useRef<((sq: Square) => void) | null>(null);
  const setBoardClick = useCallback((fn: ((sq: Square) => void) | null) => {
    clickRef.current = fn;
  }, []);
  const designs = useMemo(
    () =>
      prefs.classic ? { r: null, b: null } : { r: DEFAULT_SET, b: DEFAULT_SET },
    [prefs.classic]
  );
  const designsRef = useRef(designs);
  useEffect(() => {
    designsRef.current = designs;
  }, [designs]);
  const onReady = useCallback((ready: BoardSurface) => {
    sceneRef.current = ready;
    ready.setDesigns(designsRef.current);
    setScene(ready);
    setSceneVersion((v) => v + 1);
  }, []);
  useEffect(() => {
    sceneRef.current?.setDesigns(designs);
  }, [designs]);
  const onSquareClick = useCallback((sq: Square) => clickRef.current?.(sq), []);
  // Dev hook for browser checks: where a point is on screen.
  useEffect(
    () =>
      exposeTestHook("__pgLesson", {
        scene: () => sceneRef.current,
        narrator,
      }),
    [narrator]
  );

  const [boardEl, setBoardEl] = useState<HTMLDivElement | null>(null);
  const [stepsOpen, setStepsOpen] = useState(false);
  const drawerReady = useAfterLoad();
  const [collapsed, setCollapsed] = useState(false);
  const { lesson: l } = useIntlayer("learn");

  if (!progress) return <div className="h-[calc(100svh-4rem)]" />;

  const ctx: LessonContext = {
    variant,
    entry,
    text,
    index,
    total: course.steps.length,
    scene,
    boardEl,
    sceneVersion,
    setBoardClick,
    narration,
    narrator,
    speak,
    intro,
    stopSpeech,
    muted,
    needsTap,
    prefs,
    setPrefs,
    progress,
    markDone,
    graduate,
    go,
    openSteps: () => setStepsOpen(true),
    collapsed,
    setCollapsed,
  };

  const list = (
    <LessonSteps
      current={index}
      done={progress.done}
      onPick={(i) => {
        setStepsOpen(false);
        go(i);
      }}
      onStartOver={startOver}
      steps={course.steps}
      text={text}
    />
  );

  return (
    // Game words below (the promotion picker's 后 / 象…) follow the course's game.
    <GameVariantProvider value={variant}>
      <div
        className="grid min-h-[calc(100svh-4rem)] grid-cols-1 lg:h-[calc(100svh-4rem)] lg:min-h-0 lg:grid-cols-[minmax(360px,410px)_1fr] xl:grid-cols-[250px_minmax(380px,420px)_1fr]"
        data-step={step.id}
        data-testid="lesson"
      >
        <aside
          className="hidden min-h-0 overflow-y-auto border-r border-dashed border-[rgba(47,43,58,.25)] px-3 py-4 xl:block"
          data-testid="lesson-steps"
        >
          {list}
        </aside>
        <section className="order-2 min-h-0 lg:order-none lg:overflow-y-auto">
          <LessonStep ctx={ctx} key={step.id} step={step} />
        </section>
        <div
          className={cn(
            "relative order-1 h-[46svh] min-h-[300px] lg:order-none lg:h-auto",
            "sticky top-16 z-10 bg-paper max-lg:border-b max-lg:border-dashed max-lg:border-[rgba(47,43,58,.25)] lg:relative lg:top-0"
          )}
          data-testid="lesson-board"
          ref={setBoardEl}
        >
          <BoardView
            onReady={onReady}
            onSquareClick={onSquareClick}
            orientation="r"
            variant={variant}
          />
          <div className="absolute top-2 right-2 flex items-center gap-1.5">
            <DoodleButton
              className="xl:hidden"
              data-testid="lesson-open-steps"
              onClick={() => setStepsOpen(true)}
              size="xs"
            >
              {l.openSteps}
            </DoodleButton>
            {variant !== "shogi" && (
              <DoodleButton
                aria-pressed={!prefs.classic}
                data-testid="lesson-pieces"
                onClick={() => setPrefs({ ...prefs, classic: !prefs.classic })}
                size="xs"
                title={l.pieces.value}
              >
                {prefs.classic ? l.piecesClassic : l.piecesFigures}
              </DoodleButton>
            )}
          </div>
        </div>
        {(drawerReady || stepsOpen) && (
          <Suspense fallback={null}>
            <LessonStepsDrawer
              description={
                variant === "chess"
                  ? l.courseName.chess
                  : variant === "shogi"
                    ? l.courseName.shogi
                    : l.courseName.xiangqi
              }
              onOpenChange={setStepsOpen}
              open={stepsOpen}
              title={l.stepsTitle}
            >
              {list}
            </LessonStepsDrawer>
          </Suspense>
        )}
      </div>
    </GameVariantProvider>
  );
}
