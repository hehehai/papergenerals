/**
 * 首页: the title and menu (create / join a room, 人机, workshop), the
 * player's or guest's card, the demo board, the login card for guests and
 * the public rooms (waiting for an opponent / 正在对局).
 */
import { useQuery } from "@tanstack/react-query";
import { useIntlayer, useLocale } from "react-intlayer";
import { DoodleButton, PaperPage, Pencil } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { orpc } from "@/lib/orpc";
import { cn } from "@/lib/utils";
import { PieceCharacter } from "../common/piece-character";
import { InstallEntry } from "../../pwa/lazy";
import { CreateRoomButton } from "../room/create-room";
import { JoinRoomButton } from "../room/join-room";
import { RoomsSection } from "../room/rooms-section";
import { GuestCard, LoginCard, PlayerCard } from "./home-cards";
import { DemoBoard } from "./home-demo-board";
import { HomeFacts } from "./home-facts";
import { LastGameNote, MyGameNote } from "./my-game-note";
import { useMyGame } from "./use-my-game";
import { PageDecor, TitleSwoosh } from "./home-decor";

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
            {locale === "en" ? (
              <span className="block font-brush text-[clamp(3.6rem,16vw,5.6rem)] leading-[0.86]">
                Paper <br />
                <span className="text-crayon-red">G</span>enerals
              </span>
            ) : (
              <span className="block whitespace-nowrap font-brush text-[clamp(4.25rem,19vw,6.75rem)] leading-none tracking-[0.04em]">
                纸上<span className="text-crayon-red">谈</span>兵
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
              <LastGameNote game={myGame.last} signedIn={signedIn} />
            )}
            {busy ? (
              <MyGameNote game={busy} offset={myGame?.offset ?? 0} />
            ) : (
              <CreateRoomButton autoOpen={openCreate} />
            )}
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
          <InstallEntry className="mt-2.5" variant="link" withHint />
        </section>

        {/* middle: the demo board */}
        <DemoBoard />

        {/* right: login card for guests */}
        {!signedIn && (
          <aside className="min-w-0 max-lg:order-last lg:col-start-2 xl:col-start-3 xl:pt-16">
            <LoginCard
              className="mx-auto max-w-[24rem]"
              onPlayAsGuest={playAsGuest}
            />
          </aside>
        )}

        {/* public rooms: waiting for an opponent / being played (观战 W3) */}
        <RoomsSection busy={busy?.code ?? null} />

        {/* what the site is: for newcomers (and crawlers) */}
        <HomeFacts />
      </div>
    </PaperPage>
  );
}
