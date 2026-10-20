/**
 * /learn/<game>: the lessons. Left: the step list (desktop) and the card of
 * the step on screen (lesson-step.tsx); right: the 3D board (BoardScene).
 * Phones: board on top, card below, the step list in a drawer.
 *
 * This file owns what lives across steps: the board scene, progress
 * (localStorage, per game), the voice player (narrator.ts) and the
 * address (`?step=`). Each step's own state lives in <LessonStep>, keyed by
 * the step, so moving to another step starts it fresh.
 */
import { DEFAULT_SET, type Square, type Variant } from "@papergenerals/game";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { DoodleButton, DoodleCard } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { useAudioSettings, useGameAudio } from "@/game/audio";
import { busGain } from "@/game/audio/settings";
import type { BoardScene } from "@/game/board-scene";
import { GameVariantProvider } from "@/game/game-variant";
import { COURSES, type CourseEntry, lineUrl } from "@/game/learn/courses";
import { Narrator, type NarratorLine } from "@/game/learn/narrator";
import {
  clearProgress,
  DEFAULT_PREFS,
  EMPTY_PROGRESS,
  type LessonPrefs,
  type LessonProgress,
  loadPrefs,
  loadProgress,
  saveProgress,
  savePrefs,
} from "@/game/learn/progress";
import { type CourseText, courseText, type Line } from "@/game/learn/text";
import type { AudioManifest, LessonLocale } from "@/game/learn/voices";
import { cn } from "@/lib/utils";
import { BoardView } from "../game/board/board-view";
import { LessonStep } from "./lesson-step";
import { LessonSteps } from "./lesson-steps";
import { testHooks } from "@/lib/test-hooks";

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

const IDLE_NARRATION: NarratorLine = {
  playing: false,
  key: null,
  blocked: false,
};

/** Everything a step needs from the page. */
export interface LessonContext {
  variant: Variant;
  entry: CourseEntry;
  text: CourseText;
  index: number;
  total: number;
  scene: BoardScene | null;
  /** The board's box: overlays over the board (the promotion picker) go here. */
  boardEl: HTMLDivElement | null;
  /** Bumped when a (new) scene is ready: steps re-sync the board. */
  sceneVersion: number;
  /** The step's handler for clicks on the board. */
  setBoardClick: (fn: ((sq: Square) => void) | null) => void;
  /** Which line plays (not how far: TeacherLine follows `narrator` for that). */
  narration: NarratorLine;
  narrator: Narrator;
  /** Speak these lines now (stops what was playing). */
  speak: (lines: Line[]) => void;
  /** A step opened: speak its lines if auto-play is on and allowed. */
  intro: (lines: Line[]) => void;
  stopSpeech: () => void;
  /** No sound: lesson voices off or everything muted. */
  muted: boolean;
  /** The browser wants a click before the first line. */
  needsTap: boolean;
  prefs: LessonPrefs;
  setPrefs: (p: LessonPrefs) => void;
  progress: LessonProgress;
  markDone: (id: string) => void;
  graduate: (name: string) => void;
  go: (index: number) => void;
  openSteps: () => void;
  /** Phones: the card shows only the title, task and buttons. */
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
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
  const ids = useMemo(() => course.steps.map((s) => s.id), [course]);
  const navigate = useLocalizedNavigate();
  const { locale } = useLocale();
  const lessonLocale: LessonLocale = String(locale).startsWith("en")
    ? "en"
    : "zh";

  // ------------------------------------------------------------ progress
  const [progress, setProgressState] = useState<LessonProgress | null>(null);
  useEffect(() => setProgressState(loadProgress(variant, ids)), [variant, ids]);
  const setProgress = useCallback(
    (fn: (p: LessonProgress) => LessonProgress) =>
      setProgressState((prev) => {
        const next = fn(prev ?? { ...EMPTY_PROGRESS, done: [] });
        saveProgress(variant, next);
        return next;
      }),
    [variant]
  );

  const paramIndex = stepParam ? ids.indexOf(stepParam) : -1;
  const savedIndex = progress?.step ? ids.indexOf(progress.step) : -1;
  const index = paramIndex >= 0 ? paramIndex : Math.max(0, savedIndex);
  const step = course.steps[index]!;

  // The address names the step on screen (refresh / share).
  useEffect(() => {
    if (!progress) return;
    if (stepParam !== step.id)
      void navigate({
        to: "/learn/$variant",
        params: { variant },
        search: { step: step.id },
        replace: true,
      });
    if (progress.step !== step.id)
      setProgress((p) => ({ ...p, step: step.id }));
  }, [progress, stepParam, step.id, navigate, variant, setProgress]);

  const go = useCallback(
    (i: number) => {
      const target =
        course.steps[Math.max(0, Math.min(course.steps.length - 1, i))]!;
      void navigate({
        to: "/learn/$variant",
        params: { variant },
        search: { step: target.id },
      });
    },
    [course, navigate, variant]
  );
  const markDone = useCallback(
    (id: string) =>
      setProgress((p) =>
        p.done.includes(id) ? p : { ...p, done: [...p.done, id] }
      ),
    [setProgress]
  );
  const graduate = useCallback(
    (name: string) =>
      setProgress((p) => ({ ...p, graduated: { at: Date.now(), name } })),
    [setProgress]
  );
  const startOver = useCallback(() => {
    clearProgress(variant);
    setProgressState({ ...EMPTY_PROGRESS, done: [] });
    go(0);
  }, [variant, go]);

  // ------------------------------------------------------------ voices
  const [manifest, setManifest] = useState<AudioManifest | null>(null);
  useEffect(() => {
    let live = true;
    void entry.manifest().then((m) => live && setManifest(m));
    return () => {
      live = false;
    };
  }, [entry]);
  const narrator = useMemo(() => new Narrator(), []);
  useEffect(() => () => narrator.dispose(), [narrator]);
  const narration = useSyncExternalStore(
    narrator.subscribe,
    narrator.getLine,
    () => IDLE_NARRATION
  );
  const settings = useAudioSettings();
  const volume = busGain(settings, "tutor");
  const muted = volume <= 0;
  useEffect(() => narrator.setVolume(volume), [narrator, volume]);
  useGameAudio(false);
  const [prefs, setPrefsState] = useState<LessonPrefs>(DEFAULT_PREFS);
  useEffect(() => setPrefsState(loadPrefs()), []);
  const setPrefs = useCallback((p: LessonPrefs) => {
    setPrefsState(p);
    savePrefs(p);
  }, []);
  const [needsTap, setNeedsTap] = useState(false);
  const manifestRef = useRef(manifest);
  useEffect(() => {
    manifestRef.current = manifest;
  }, [manifest]);
  const pendingIntro = useRef<Line[] | null>(null);

  const speak = useCallback(
    (lines: Line[]) => {
      const m = manifestRef.current;
      if (!m) {
        pendingIntro.current = lines;
        return;
      }
      const items = lines.map((l) => ({
        key: l.key,
        src: lineUrl(m, variant, lessonLocale, l.key),
      }));
      void narrator.play(items).then((r) => {
        if (r === "blocked") setNeedsTap(true);
        else setNeedsTap(false);
      });
    },
    [narrator, variant, lessonLocale]
  );
  // Lines asked for before the manifest arrived.
  useEffect(() => {
    if (manifest && pendingIntro.current) {
      const lines = pendingIntro.current;
      pendingIntro.current = null;
      speak(lines);
    }
  }, [manifest, speak]);
  const intro = useCallback(
    (lines: Line[]) => {
      narrator.stop();
      if (!prefs.autoplay || muted || !lines.length) return;
      // Before any click the browser refuses to play: offer the button.
      const active =
        typeof navigator !== "undefined" &&
        (navigator as { userActivation?: { hasBeenActive: boolean } })
          .userActivation?.hasBeenActive;
      if (active === false) {
        setNeedsTap(true);
        return;
      }
      speak(lines);
    },
    [narrator, prefs.autoplay, muted, speak]
  );
  const stopSpeech = useCallback(() => narrator.stop(), [narrator]);

  // ------------------------------------------------------------ board
  const sceneRef = useRef<BoardScene | null>(null);
  const [scene, setScene] = useState<BoardScene | null>(null);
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
  const onReady = useCallback((ready: BoardScene) => {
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
  useEffect(() => {
    if (testHooks())
      (window as unknown as { __pgLesson?: unknown }).__pgLesson = {
        scene: () => sceneRef.current,
        narrator,
      };
  }, [narrator]);

  const [boardEl, setBoardEl] = useState<HTMLDivElement | null>(null);
  const [stepsOpen, setStepsOpen] = useState(false);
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
            <DoodleButton
              aria-pressed={!prefs.classic}
              data-testid="lesson-pieces"
              onClick={() => setPrefs({ ...prefs, classic: !prefs.classic })}
              size="xs"
              title={l.pieces.value}
            >
              {prefs.classic ? l.piecesClassic : l.piecesFigures}
            </DoodleButton>
          </div>
        </div>
        <Sheet onOpenChange={setStepsOpen} open={stepsOpen}>
          <SheetContent
            className="w-[min(20rem,86vw)] overflow-y-auto bg-paper p-0 xl:hidden"
            data-testid="lesson-steps-drawer"
            side="left"
          >
            <SheetHeader className="px-4 pt-4 pb-0">
              <SheetTitle className="font-brush text-[26px]">
                {l.stepsTitle}
              </SheetTitle>
              <SheetDescription className="sr-only">
                {variant === "chess"
                  ? l.courseName.chess
                  : l.courseName.xiangqi}
              </SheetDescription>
            </SheetHeader>
            <div className="px-3 pb-6">{list}</div>
          </SheetContent>
        </Sheet>
      </div>
    </GameVariantProvider>
  );
}
