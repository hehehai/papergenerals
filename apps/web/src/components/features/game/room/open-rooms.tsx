import {
  type AvatarConfig,
  type Side,
  type Variant,
  VARIANTS,
} from "@papergenerals/game";
import { useQuery } from "@tanstack/react-query";
import { useOnline } from "@/hooks/use-online";
import { OfflineNotice } from "../../pwa/lazy";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { orpc } from "@/lib/orpc";
import {
  DoodleBadge,
  DoodleButton,
  DoodleSegmented,
  Pencil,
  PgAvatar,
} from "@/components/doodle";
import { useGameWords } from "@/game/game-words";
import { loadRoomFilter, type RoomFilter, saveRoomFilter } from "@/game/prefs";
import { PieceCharacter } from "../common/piece-character";
import { VariantBadge, VariantIcon } from "../common/variant-ui";

/** One public room waiting for an opponent (房间列表). */
interface OpenRoom {
  code: string;
  /** 棋种 (rows from before variants: xiangqi). */
  variant?: Variant;
  hostName: string;
  /** The host's 手绘组合头像 (missing in sample rows: fixed one of the code). */
  hostAvatar?: AvatarConfig | null;
  /** e.g. "10+5"; null = 不限时. */
  timeControl: string | null;
  allowCustomPieces: boolean;
  /** The side the joining player gets. */
  openSide?: Side;
}

/** A row: host, 计时, custom-pieces mark and 「加入」. */
function OpenRoomRow({ room }: { room: OpenRoom }) {
  const { rooms: c } = useIntlayer("home");
  return (
    <li className="flex items-center gap-3 py-2.5">
      <PgAvatar
        config={room.hostAvatar}
        name={room.hostName}
        seed={room.code}
        size={48}
      />
      <div className="min-w-0 flex-1">
        <div className="truncate text-lg leading-tight">{room.hostName}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <VariantBadge variant={room.variant ?? "xiangqi"} />
          <DoodleBadge tone="blue">
            {room.timeControl ? `⏱ ${room.timeControl}` : c.noLimit}
          </DoodleBadge>
          {room.openSide && (
            <DoodleBadge tone={room.openSide === "r" ? "red" : "blue"}>
              {room.openSide === "b"
                ? c.youPlayBlack
                : room.variant === "chess"
                  ? c.youPlayWhite
                  : c.youPlayRed}
            </DoodleBadge>
          )}
          {room.allowCustomPieces && (
            <span className="inline-flex items-center" title={c.custom.value}>
              <Pencil
                className="w-7 -rotate-30"
                color="green"
                title={c.custom.value}
              />
            </span>
          )}
        </div>
      </div>
      <DoodleButton
        render={<LocalizedLink params={{ code: room.code }} to="/r/$code" />}
        seed={`open-room-${room.code}`}
        size="sm"
        tone="green"
      >
        {c.join}
      </DoodleButton>
    </li>
  );
}

/**
 * 房间列表 · 等人来下: public rooms waiting for an opponent (D1 `open_rooms`,
 * kept in sync by the GameRoom Durable Objects). Refreshes every 30 s while
 * the tab is visible — cheap, and rooms rarely wait long.
 */
export function OpenRoomsList() {
  const { rooms: c } = useIntlayer("home");
  const query = useQuery({
    ...orpc.app.game.openRooms.queryOptions(),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    staleTime: 10_000,
  });
  const all: OpenRoom[] = query.data ?? [];
  const online = useOnline();
  const words = useGameWords();
  // 按棋种筛选 (remembered on this device).
  // No room data during SSR / hydration (client query), so reading the
  // saved filter right away renders the same as the server.
  const [filter, setFilter] = useState<RoomFilter>(loadRoomFilter);
  const pick = (v: RoomFilter) => {
    setFilter(v);
    saveRoomFilter(v);
  };
  const rooms =
    filter === "all"
      ? all
      : all.filter((r) => (r.variant ?? "xiangqi") === filter);
  // Only worth filtering when both games are waiting.
  const mixed = new Set(all.map((r) => r.variant ?? "xiangqi")).size > 1;
  const filterRow =
    mixed || filter !== "all" ? (
      <DoodleSegmented
        aria-label={c.filter.value}
        className="mt-2 gap-1.5"
        onValueChange={pick}
        options={[
          { value: "all" as const, label: c.all.value },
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

  // Offline: the list can't refresh (rooms need the network anyway).
  if (!online && all.length === 0)
    return <OfflineNotice className="my-5" what="create" />;

  if (all.length > 0 && rooms.length === 0)
    return (
      <>
        {filterRow}
        <p className="px-4 py-6 text-center font-hand text-2xl text-pencil">
          {c.emptyVariant}
        </p>
      </>
    );

  if (rooms.length === 0)
    return (
      <div
        className="flex flex-col items-center gap-2 px-4 py-8 text-center"
        data-testid="open-rooms-empty"
      >
        <div aria-hidden="true" className="flex items-end">
          <PieceCharacter side="r" size={72} type="P" />
          <span className="dd-anim-bob -ml-1 mb-12 font-hand text-4xl text-faint">
            …
          </span>
          <PieceCharacter className="opacity-40" side="b" size={60} type="P" />
        </div>
        <p className="font-hand text-2xl text-pencil">{c.empty}</p>
      </div>
    );

  return (
    <>
      {filterRow}
      <ul
        className="grid gap-x-8 divide-y divide-dashed divide-[rgb(47_43_58/0.18)] md:grid-cols-2 md:divide-y-0 xl:grid-cols-3 [&>li]:border-[rgb(47_43_58/0.18)] [&>li]:border-dashed md:[&>li]:border-b"
        data-testid="open-rooms"
      >
        {rooms.map((r) => (
          <OpenRoomRow key={r.code} room={r} />
        ))}
      </ul>
    </>
  );
}
