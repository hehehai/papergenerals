import type { Variant } from "@papergenerals/game";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import {
  Cloud,
  DoodleButton,
  DoodleCard,
  Flower,
  Grass,
  Heart,
  PaperPage,
  PaperPlane,
  Pencil,
  Rainbow,
  Star,
  StarGarland,
  StickyNote,
  Sun,
  Whale,
} from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import type { BoardScene } from "@/game/board-scene";
import { toCanvasLocale } from "@/game/canvas-fonts";
import type { HomeDemo } from "@/game/home-demo";
import { orpc } from "@/lib/orpc";
import { cn } from "@/lib/utils";
import { BoardView } from "../board/board-view";
import { CreateRoomButton } from "../room/create-room";
import { GuestCard, LoginCard, PlayerCard } from "./home-cards";
import { JoinRoomButton } from "../room/join-room";
import { OpenRoomsList } from "../room/open-rooms";
import { PieceCharacter } from "../common/piece-character";
import { VariantChips } from "../common/variant-ui";
import { testHooks } from "@/lib/test-hooks";

export interface HomeUser {
  name: string;
  image?: string | null;
}

export function HomeView({ user }: { user: HomeUser | null }) {
  const c = useIntlayer("home");
  const { locale } = useLocale();
  const signedIn = Boolean(user);

  // 战绩 per 棋种.
  const meXiangqi = useQuery({
    ...orpc.app.game.me.queryOptions({ input: { variant: "xiangqi" } }),
    enabled: signedIn,
  });
  const meChess = useQuery({
    ...orpc.app.game.me.queryOptions({ input: { variant: "chess" } }),
    enabled: signedIn,
  });

  const playAsGuest = () => {
    document
      .getElementById("open-rooms")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Autoplaying demo board: 中国象棋 and 国际象棋 take turns (home-demo.ts).
  const board = useIntlayer("board");
  const labelsRef = useRef({
    xiangqi: {
      title: board.paper.title.value,
      motto: board.paper.motto.value,
      redFirst: board.paper.redFirst.value,
    },
    chess: {
      title: board.paperChess.title.value,
      motto: board.paperChess.motto.value,
      redFirst: board.paperChess.redFirst.value,
    },
  });
  useEffect(() => {
    labelsRef.current = {
      xiangqi: {
        title: board.paper.title.value,
        motto: board.paper.motto.value,
        redFirst: board.paper.redFirst.value,
      },
      chess: {
        title: board.paperChess.title.value,
        motto: board.paperChess.motto.value,
        redFirst: board.paperChess.redFirst.value,
      },
    };
  }, [
    board.paper.title.value,
    board.paper.motto.value,
    board.paper.redFirst.value,
    board.paperChess.title.value,
    board.paperChess.motto.value,
    board.paperChess.redFirst.value,
  ]);
  const [demoVariant, setDemoVariant] = useState<Variant>("xiangqi");
  const demoSectionRef = useRef<HTMLElement>(null);
  const coverRef = useRef<HTMLCanvasElement>(null);
  const demo = useRef<HomeDemo | null>(null);
  const demoPaused = useRef(false);
  const alive = useRef(true);
  const onReady = useCallback(
    (scene: BoardScene) => {
      void (async () => {
        const { startHomeDemo } = await import("@/game/home-demo");
        if (!alive.current || !coverRef.current) return;
        // Reduced motion: no page turning and no switching by itself (the
        // chips still switch the game).
        const still = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        demo.current?.stop();
        // Room for the chips at the bottom of the card.
        scene.setSafeInsets({ left: 0, right: 0, top: 0, bottom: 40 });
        demo.current = startHomeDemo({
          scene,
          cover: coverRef.current,
          labels: labelsRef.current,
          locale: toCanvasLocale(locale),
          auto: !still,
          animate: !still,
          onVariant: setDemoVariant,
        });
        demo.current.setPaused(demoPaused.current);
        if (testHooks())
          (window as unknown as { __pgHomeDemo?: HomeDemo }).__pgHomeDemo =
            demo.current;
      })();
    },
    [locale]
  );
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      demo.current?.stop();
      demo.current = null;
    };
  }, []);
  useEffect(() => {
    const section = demoSectionRef.current;
    if (!section) return;
    const update = () => {
      demoPaused.current = document.hidden || !visible;
      demo.current?.setPaused(demoPaused.current);
    };
    const rect = section.getBoundingClientRect();
    let visible =
      rect.bottom > 0 &&
      rect.top < window.innerHeight &&
      rect.width > 0 &&
      rect.height > 0;
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      update();
    });
    observer.observe(section);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <PaperPage
      className="relative min-h-[calc(100dvh-4rem)] overflow-hidden"
      variant="ruled"
    >
      <PageDecor />
      <div
        className={cn(
          "relative grid gap-x-8 gap-y-8 px-4 pt-6 pb-12 sm:pr-8 sm:pl-14 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:pt-8 lg:pr-10 lg:pl-32",
          !signedIn &&
            "xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)_minmax(0,21rem)]"
        )}
      >
        {/* left: title, menu, player card */}
        <section className="min-w-0 lg:row-span-2 xl:row-span-1">
          {locale === "en" ? (
            <h1 className="font-brush text-[clamp(3.6rem,16vw,5.6rem)] text-ink leading-[0.86]">
              Paper
              <br />
              <span className="text-crayon-red">G</span>enerals
            </h1>
          ) : (
            <h1 className="whitespace-nowrap font-brush text-[clamp(4.25rem,19vw,6.75rem)] text-ink leading-none tracking-[0.04em]">
              纸上<span className="text-crayon-red">谈</span>兵
            </h1>
          )}
          <TitleSwoosh />
          <p className="mt-1 font-hand text-[1.75rem] text-ink-soft leading-tight sm:text-[2rem]">
            {c.tagline}
          </p>

          <nav
            aria-label={c.startPlaying.value}
            className="mt-6 flex flex-col gap-3.5"
          >
            <CreateRoomButton />
            <JoinRoomButton />
            <DoodleButton
              align="start"
              block
              className="min-h-[4.5rem] max-sm:[&_.dd-btn-hint]:hidden"
              hint={c.menu.aiHint}
              icon={<PieceCharacter side="b" size={56} type="K" />}
              render={<LocalizedLink to="/ai" />}
              seed="home-ai"
              size="xl"
              tone="purple"
            >
              {c.menu.ai}
            </DoodleButton>
            <DoodleButton
              align="start"
              block
              className="min-h-[4.5rem] max-sm:[&_.dd-btn-hint]:hidden"
              hint={c.menu.workshopHint}
              icon={
                <Pencil
                  className="w-full -rotate-40"
                  color="green"
                  style={{ height: "auto" }}
                />
              }
              render={<LocalizedLink to="/workshop" />}
              seed="home-workshop"
              size="xl"
              tone="green"
            >
              {c.menu.workshop}
            </DoodleButton>
          </nav>

          {user ? (
            <PlayerCard
              className="mt-6"
              name={user.name}
              stats={{ xiangqi: meXiangqi.data, chess: meChess.data }}
            />
          ) : (
            <GuestCard className="mt-6" />
          )}
          <LocalizedLink
            className="dd-focus group mt-4 flex items-center gap-2 font-hand text-[1.35rem] text-ink-soft hover:text-ink"
            data-testid="home-learn"
            to="/learn"
          >
            <span aria-hidden>🎓</span>
            <span className="underline decoration-crayon-red decoration-dashed underline-offset-4">
              {c.learnLink}
            </span>
          </LocalizedLink>
        </section>

        {/* middle: the demo board */}
        <section
          ref={demoSectionRef}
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
                onReady={onReady}
                onSquareClick={() => undefined}
                orientation="r"
              />
              {/* the page that turns over when the demo changes games */}
              <canvas
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
                hidden
                ref={coverRef}
              />
              <div className="absolute inset-x-0 bottom-1.5 z-10 flex justify-center">
                <VariantChips
                  aria-label={c.demoSwitch.value}
                  onValueChange={(v) => demo.current?.show(v)}
                  value={demoVariant}
                />
              </div>
            </div>
          </DoodleCard>
          <Whale
            animate="bob"
            className="pointer-events-none absolute -right-2 -bottom-10 z-10 w-28 sm:w-36 lg:-bottom-12 lg:w-40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-8 left-2 z-10 flex items-end"
          >
            <Grass className="w-10" />
            <Flower className="-ml-1 w-8" />
          </div>
        </section>

        {/* right: login card for guests */}
        {!signedIn && (
          <aside className="min-w-0 max-lg:order-last lg:col-start-2 xl:col-start-3 xl:pt-16">
            <LoginCard
              className="mx-auto max-w-[24rem]"
              onPlayAsGuest={playAsGuest}
            />
          </aside>
        )}

        {/* public rooms waiting for an opponent */}
        <section
          aria-labelledby="open-rooms-title"
          className="min-w-0 scroll-mt-24 lg:col-span-full lg:mt-6"
          id="open-rooms"
        >
          <DoodleCard
            className="px-4 pt-5 pb-3 sm:px-7"
            rotate={-0.3}
            seed="home-open-rooms"
            tape="top-left"
            tone="white"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2
                className="font-hand text-[1.875rem] leading-tight sm:text-[2.25rem]"
                id="open-rooms-title"
              >
                {c.rooms.title}
              </h2>
              <p className="font-hand text-faint text-lg">{c.rooms.hint}</p>
            </div>
            <OpenRoomsList />
          </DoodleCard>
        </section>
      </div>
    </PaperPage>
  );
}

/** The thick red brush swoosh under the title (mockup 01). */
function TitleSwoosh() {
  return (
    <svg
      aria-hidden="true"
      className="-mt-1 block h-auto w-[min(26rem,92%)] overflow-visible"
      fill="none"
      viewBox="0 0 420 26"
    >
      <path
        d="M4 13 C 70 5, 150 10, 230 7 S 360 6, 416 9"
        stroke="#e0572e"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <path
        d="M34 20 C 120 15, 220 19, 300 15 S 380 15, 396 14"
        stroke="#e0572e"
        strokeLinecap="round"
        strokeWidth="3"
      />
    </svg>
  );
}

/** Decorations scattered on the page (behind the content). */
function PageDecor() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <StarGarland className="absolute top-[-6px] left-[40%] hidden w-[30rem] lg:block" />
      <Sun
        animate="spin"
        className="absolute top-0 right-1 w-14 sm:top-2 sm:right-3 sm:w-24 lg:top-3 lg:right-6 lg:w-28"
      />
      <PaperPlane className="absolute top-[9rem] left-[36rem] hidden w-20 lg:block" />
      <Star className="absolute top-[18rem] left-[33rem] hidden w-6 lg:block" />
      <Heart className="absolute top-[19rem] right-[24rem] hidden w-7 xl:block" />
    </div>
  );
}

/** Rainbow, cloud and the note above the demo board (it names the game). */
function BoardDecor({ variant }: { variant: Variant }) {
  const c = useIntlayer("home");
  const chess = variant === "chess";
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 left-[8%] hidden w-[min(15rem,60%)] lg:block"
      >
        <Rainbow className="w-full" />
      </div>
      <Cloud className="pointer-events-none absolute top-[5.5rem] right-[6%] hidden w-20 lg:block" />
      <StickyNote
        aria-hidden="true"
        className="pg-note-swap absolute -top-5 -left-2 z-20 px-4 py-1 text-[1.6rem] whitespace-nowrap lg:top-[7.2rem] lg:left-[38%]"
        data-variant={variant}
        key={variant}
        rotate={chess ? 5 : -7}
        tone={chess ? "pink" : "yellow"}
      >
        {chess ? c.demoNote.chess : c.demoNote.xiangqi}
      </StickyNote>
    </>
  );
}
