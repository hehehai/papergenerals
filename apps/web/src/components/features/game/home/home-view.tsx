/**
 * 首页: the title and menu (create / join a room, 人机, workshop), the
 * player's or guest's card, the demo board, the login card for guests and
 * the public rooms (waiting for an opponent / 正在对局).
 */
import { site } from "@papergenerals/common";
import { useQuery } from "@tanstack/react-query";
import { useIntlayer, useLocale } from "react-intlayer";
import { DoodleButton, PaperPage, Pencil } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { WidgetBoundary } from "@/components/shared/widget-boundary";
import { orpc } from "@/lib/orpc";
import { cn } from "@/lib/utils";
import { PieceCharacter } from "../common/piece-character";
import { Suspense, useState } from "react";
import { lazyWithPreload } from "@/lib/lazy-preload";
import { InstallEntry } from "../../pwa/lazy";
import {
  CreateRoomMenuButton,
  JoinRoomMenuButton,
} from "../room/room-menu-buttons";
import { HomeFacts } from "./home-facts";
import { useMyGame } from "./use-my-game";
import { PageDecor, TitleSwoosh } from "./home-decor";

/*
 * What the first screen doesn't need to run is in separate chunks
 * (docs/性能.md §10): the player / guest /
 * login cards (the auth client), the demo board, the public rooms and the
 * 「我的对局」 notes. On the first load the server's HTML of these stays
 * until their code arrives; client-side navigations load them with the page
 * (`preloadHomeParts()` in the route's loader), so nothing pops in.
 */
const CreateRoomButton = lazyWithPreload(() =>
  import("../room/create-room").then((m) => m.CreateRoomButton)
);
const JoinRoomButton = lazyWithPreload(() =>
  import("../room/join-room").then((m) => m.JoinRoomButton)
);
const RoomsSection = lazyWithPreload(() =>
  import("../room/rooms-section").then((m) => m.RoomsSection)
);
const PlayerCard = lazyWithPreload(() =>
  import("./home-cards").then((m) => m.PlayerCard)
);
const GuestCard = lazyWithPreload(() =>
  import("./home-cards").then((m) => m.GuestCard)
);
const LoginCard = lazyWithPreload(() =>
  import("./home-cards").then((m) => m.LoginCard)
);
const DemoBoard = lazyWithPreload(() =>
  import("./home-demo-board").then((m) => m.DemoBoard)
);
const MyGameNote = lazyWithPreload(() =>
  import("./my-game-note").then((m) => m.MyGameNote)
);
const LastGameNote = lazyWithPreload(() =>
  import("./my-game-note").then((m) => m.LastGameNote)
);

/** Load the lazy parts (the route's loader: server render, navigations). */
export function preloadHomeParts() {
  return Promise.all(
    [
      RoomsSection,
      PlayerCard,
      GuestCard,
      LoginCard,
      DemoBoard,
      MyGameNote,
      LastGameNote,
    ].map((c) => c.preload())
  );
}

/** Keep the SSR button interactive while loading the popover on first use.
 * Once mounted, Base UI owns the trigger (including focus on close) and
 * keeps the room options / code across subsequent opens.
 */
function RoomMenu({
  create,
  autoOpen,
}: {
  create?: boolean;
  autoOpen?: boolean;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "ready">("idle");
  const Trigger = create ? CreateRoomMenuButton : JoinRoomMenuButton;
  const Popover = create ? CreateRoomButton : JoinRoomButton;
  if (status !== "ready" && !autoOpen) {
    return (
      <Trigger
        aria-expanded={false}
        aria-haspopup="dialog"
        loading={status === "loading"}
        onClick={async () => {
          // Give feedback now, but mount only once ready: suspending on the
          // click adds React’s ~300 ms fallback delay even on a fast network.
          setStatus("loading");
          await Popover.preload();
          setStatus("ready");
        }}
        onFocus={Popover.preload}
        onPointerEnter={Popover.preload}
      />
    );
  }
  return (
    <Suspense fallback={<Trigger loading />}>
      <Popover autoOpen />
    </Suspense>
  );
}

export interface HomeUser {
  name: string;
  image?: string | null;
}

export function HomeView({
  user,
  openCreate = false,
}: {
  user: HomeUser | null;
  /** Open 「创建房间」 right away (`/?create=room`, the app shortcut). */
  openCreate?: boolean;
}) {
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
  const meShogi = useQuery({
    ...orpc.app.game.me.queryOptions({ input: { variant: "shogi" } }),
    enabled: signedIn,
  });

  // 「一次只下一盘」 (G1): my game in progress / a result I missed.
  const myGame = useMyGame(signedIn);
  const busy = myGame?.playing ?? null;

  const playAsGuest = () => {
    document
      .getElementById("open-rooms")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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
          {/* The brand as drawn, plus a small line saying what the site
              is: the h1 is what search engines read as the page's topic. */}
          <h1 className="text-ink">
            {locale === "zh" ? (
              <span className="block whitespace-nowrap font-brush text-[clamp(4.25rem,19vw,6.75rem)] leading-none tracking-[0.04em]">
                纸上<span className="text-crayon-red">谈</span>兵
              </span>
            ) : locale === "ja" ? (
              <span className="block whitespace-nowrap font-brush text-[clamp(2.2rem,10vw,3.45rem)] leading-[1.15] tracking-[0.02em]">
                {site.nameJa.slice(0, 4)}
                <span className="text-crayon-red">
                  {site.nameJa.slice(4, 5)}
                </span>
                {site.nameJa.slice(5)}
              </span>
            ) : (
              <span className="block font-brush text-[clamp(3.6rem,16vw,5.6rem)] leading-[0.86]">
                Paper <br />
                <span className="text-crayon-red">G</span>enerals
              </span>
            )}
            <TitleSwoosh />{" "}
            <span className="mt-0.5 block font-cute text-[1.1rem] text-pencil leading-snug sm:text-[1.2rem]">
              {c.headline}
            </span>
          </h1>
          <p className="mt-1 font-hand text-[1.75rem] text-ink-soft leading-tight sm:text-[2rem]">
            {c.tagline}
          </p>

          <nav
            aria-label={c.startPlaying.value}
            className="mt-6 flex flex-col gap-3.5"
          >
            {myGame?.last && (
              <Suspense fallback={null}>
                <LastGameNote game={myGame.last} signedIn={signedIn} />
              </Suspense>
            )}
            {busy ? (
              <Suspense fallback={null}>
                <MyGameNote game={busy} offset={myGame?.offset ?? 0} />
              </Suspense>
            ) : (
              <RoomMenu autoOpen={openCreate} create />
            )}
            <RoomMenu />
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

          <Suspense fallback={null}>
            {user ? (
              <PlayerCard
                className="mt-6"
                name={user.name}
                stats={{
                  xiangqi: meXiangqi.data,
                  chess: meChess.data,
                  shogi: meShogi.data,
                }}
              />
            ) : (
              <GuestCard className="mt-6" />
            )}
          </Suspense>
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
          <p className="mt-1.5 ml-8 flex flex-wrap items-baseline gap-x-2 font-hand text-[1.15rem] text-pencil">
            <span>{c.rules.label}</span>
            <LocalizedLink
              className="dd-focus underline decoration-dashed underline-offset-4 hover:text-ink"
              data-testid="home-rules-xiangqi"
              to="/rules/xiangqi"
            >
              {c.rules.xiangqi}
            </LocalizedLink>
            <span aria-hidden="true">·</span>
            <LocalizedLink
              className="dd-focus underline decoration-dashed underline-offset-4 hover:text-ink"
              to="/rules/chess"
            >
              {c.rules.chess}
            </LocalizedLink>
            <span aria-hidden="true">·</span>
            <LocalizedLink
              className="dd-focus underline decoration-dashed underline-offset-4 hover:text-ink"
              to="/checkmates/xiangqi"
            >
              {c.rules.checkmates}
            </LocalizedLink>
          </p>
          <p className="mt-1 ml-8 flex flex-wrap items-baseline gap-x-2 font-hand text-[1.15rem] text-pencil">
            <span>{c.puzzles.label}</span>
            <LocalizedLink
              className="dd-focus underline decoration-dashed underline-offset-4 hover:text-ink"
              data-testid="home-puzzles"
              to="/puzzles"
            >
              {c.puzzles.link}
            </LocalizedLink>
          </p>
          <p className="mt-1 ml-8 flex flex-wrap items-baseline gap-x-2 font-hand text-[1.15rem] text-pencil">
            <span>{c.families.label}</span>
            <LocalizedLink
              className="dd-focus underline decoration-dashed underline-offset-4 hover:text-ink"
              data-testid="home-kids"
              to="/xiangqi-for-kids"
            >
              {c.families.kids}
            </LocalizedLink>
            <span aria-hidden="true">·</span>
            <LocalizedLink
              className="dd-focus underline decoration-dashed underline-offset-4 hover:text-ink"
              to="/printables"
            >
              {c.families.printables}
            </LocalizedLink>
          </p>
          <InstallEntry className="mt-2.5" variant="link" withHint />
        </section>

        {/* middle: the demo board */}
        <WidgetBoundary fallback={null} name="home demo board">
          <Suspense fallback={null}>
            <DemoBoard />
          </Suspense>
        </WidgetBoundary>

        {/* right: login card for guests, a little below the demo board's
            top, its middle near the menu's: it reads as one row with the
            menu and the board. (xl:pt-44: still whole on a 1280×800
            screen; any lower and its bottom edge leaves the first screen.) */}
        {!signedIn && (
          <aside className="min-w-0 max-lg:order-last lg:col-start-2 xl:col-start-3 xl:pt-44">
            <Suspense fallback={null}>
              <LoginCard
                className="mx-auto max-w-[24rem]"
                onPlayAsGuest={playAsGuest}
              />
            </Suspense>
          </aside>
        )}

        {/* public rooms: waiting for an opponent / being played (观战 W3) */}
        <Suspense fallback={null}>
          <RoomsSection busy={busy?.code ?? null} />
        </Suspense>

        {/* what the site is: for newcomers (and crawlers) */}
        <HomeFacts />
      </div>
    </PaperPage>
  );
}
