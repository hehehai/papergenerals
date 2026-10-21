/**
 * 首页「房间列表」: two tabs — 「等人中」 (public rooms waiting for an
 * opponent, D1 `open_rooms`) and 「正在对局」 (public games being played,
 * 观战 W3: `GET /api/live-games`) — with one 棋种 filter for both
 * (remembered on the device, `pg-room-filter`).
 *
 * Loading: the waiting list asks right away (as before). The live list's
 * code (thumbnails, art) loads only when its tab opens; its data is asked
 * for when the tab opens, or once — for the count on the tab — after the
 * page has loaded and the section is near the screen. While the tab is
 * open and the page visible it asks again every LIVE_POLL_MS (the answer
 * is cached 15 s at the edge for everyone); hidden pages don't ask.
 */
import { type LiveGame, VARIANTS } from "@papergenerals/game";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleCard,
  DoodleLoader,
  DoodleSegmented,
  DoodleTab,
  DoodleTabs,
  DoodleTabsList,
  DoodleTabsPanel,
} from "@/components/doodle";
import { useAfterLoad } from "@/hooks/use-after-load";
import { useNearViewport } from "@/hooks/use-near-viewport";
import { useGameWords } from "@/game/game-words";
import {
  fetchLiveGames,
  LIVE_COUNT_STALE_MS,
  LIVE_GAMES_HASH,
  LIVE_POLL_MS,
  liveGamesKey,
} from "@/game/live-games";
import { loadRoomFilter, type RoomFilter, saveRoomFilter } from "@/game/prefs";
import { orpc } from "@/lib/orpc";
import { VariantIcon } from "../common/variant-ui";
import { type OpenRoom, OpenRoomsList } from "./open-rooms";

const loadLiveList = () => import("./live-games-list");
const LiveGamesList = lazy(loadLiveList);

type Tab = "waiting" | "live";

export function RoomsSection({
  busy = null,
}: {
  /** My game in progress (G1): 「加入」 waits until it is over. */
  busy?: string | null;
}) {
  const c = useIntlayer("home");
  const words = useGameWords();
  const [tab, setTab] = useState<Tab>("waiting");
  // No room data during SSR / hydration (client queries), so reading the
  // saved filter right away renders the same as the server.
  const [filter, setFilter] = useState<RoomFilter>(loadRoomFilter);
  const pick = (v: RoomFilter) => {
    setFilter(v);
    saveRoomFilter(v);
  };
  const ref = useRef<HTMLElement>(null);
  const near = useNearViewport(ref);
  const loaded = useAfterLoad();

  useEffect(() => {
    if (window.location.hash !== `#${LIVE_GAMES_HASH}`) return;
    setTab("live");
    ref.current?.scrollIntoView({ block: "start" });
  }, []);

  const waiting = useQuery({
    ...orpc.app.game.openRooms.queryOptions(),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    staleTime: 10_000,
  });
  const liveOpen = tab === "live";
  const live = useQuery({
    queryKey: liveGamesKey(filter),
    queryFn: ({ signal }) => fetchLiveGames(filter, signal),
    enabled: liveOpen || (near && loaded),
    refetchInterval: liveOpen ? LIVE_POLL_MS : false,
    refetchOnWindowFocus: liveOpen,
    staleTime: liveOpen ? 10_000 : LIVE_COUNT_STALE_MS,
    placeholderData: keepPreviousData,
    retry: 1,
  });
  const allWaiting: OpenRoom[] = waiting.data ?? [];
  const games: LiveGame[] = live.data ?? [];
  const waitingCount =
    filter === "all"
      ? allWaiting.length
      : allWaiting.filter((r) => (r.variant ?? "xiangqi") === filter).length;

  // Only worth filtering when both games are around.
  const kinds = new Set([
    ...allWaiting.map((r) => r.variant ?? "xiangqi"),
    ...games.map((g) => g.variant),
  ]);
  const filterRow =
    kinds.size > 1 || filter !== "all" ? (
      <DoodleSegmented
        aria-label={c.rooms.filter.value}
        className="mt-3 gap-1.5"
        onValueChange={pick}
        options={[
          { value: "all" as const, label: c.rooms.all.value },
          ...VARIANTS.map((v) => ({
            value: v,
            label: (
              <span className="inline-flex items-center gap-1">
                <VariantIcon variant={v} />
                {words.variantName(v)}
              </span>
            ),
          })),
        ]}
        size="sm"
        tone="purple"
        value={filter}
      />
    ) : null;

  const count = (n: number | null) =>
    n === null || n === 0 ? null : (
      <span className="ml-1 font-cute text-[0.8em] text-pencil">· {n}</span>
    );

  return (
    <section
      aria-labelledby="open-rooms-title"
      className="min-w-0 scroll-mt-24 lg:col-span-full lg:mt-6"
      data-rooms-tab={tab}
      id="open-rooms"
      ref={ref}
    >
      <DoodleCard
        className="px-4 pt-5 pb-3 sm:px-7"
        rotate={-0.3}
        seed="home-open-rooms"
        tape="top-left"
        tone="white"
      >
        <DoodleTabs onValueChange={(v) => setTab(v as Tab)} value={tab}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
              <h2
                className="font-hand text-[1.875rem] leading-tight sm:text-[2.25rem]"
                id="open-rooms-title"
              >
                {c.rooms.heading}
              </h2>
              <DoodleTabsList className="gap-4">
                <DoodleTab
                  className="font-hand text-[1.35rem]"
                  data-testid="rooms-tab-waiting"
                  value="waiting"
                  variant="underline"
                >
                  {c.rooms.tabWaiting}
                  {count(waiting.data ? waitingCount : null)}
                </DoodleTab>
                <DoodleTab
                  className="font-hand text-[1.35rem]"
                  data-testid="rooms-tab-live"
                  onFocus={() => void loadLiveList()}
                  onPointerEnter={() => void loadLiveList()}
                  tone="blue"
                  value="live"
                  variant="underline"
                >
                  {c.rooms.tabLive}
                  {count(live.data ? games.length : null)}
                </DoodleTab>
              </DoodleTabsList>
            </div>
            <p className="font-hand text-faint text-lg">
              {liveOpen ? c.live.hint : c.rooms.hint}
            </p>
          </div>
          {filterRow}
          <DoodleTabsPanel value="waiting">
            <OpenRoomsList
              all={allWaiting}
              busy={busy}
              filter={filter}
              liveCount={games.length}
              onShowLive={() => setTab("live")}
            />
          </DoodleTabsPanel>
          <DoodleTabsPanel value="live">
            <Suspense
              fallback={<DoodleLoader className="my-8 flex justify-center" />}
            >
              <LiveGamesList
                error={live.isError && !live.data}
                filter={filter}
                games={games}
                loading={live.isPending}
                onRetry={() => void live.refetch()}
              />
            </Suspense>
          </DoodleTabsPanel>
        </DoodleTabs>
      </DoodleCard>
    </section>
  );
}
