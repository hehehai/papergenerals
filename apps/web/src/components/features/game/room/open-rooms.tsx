import type { AvatarConfig, Side, Variant } from "@papergenerals/game";
import { useOnline } from "@/hooks/use-online";
import { OfflineNotice } from "../../pwa/lazy";
import { useIntlayer } from "react-intlayer";
import { LocalizedLink } from "@/components/i18n/localized-link";
import {
  DoodleBadge,
  DoodleButton,
  Pencil,
  PgAvatar,
} from "@/components/doodle";
import type { RoomFilter } from "@/game/prefs";
import { PieceCharacter } from "../common/piece-character";
import { VariantBadge } from "../common/variant-ui";

/** One public room waiting for an opponent (房间列表). */
export interface OpenRoom {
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
function OpenRoomRow({ room, busy }: { room: OpenRoom; busy: boolean }) {
  const { rooms: c } = useIntlayer("home");
  const m = useIntlayer("my-game");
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
              {room.variant === "shogi"
                ? room.openSide === "r"
                  ? c.youPlaySente
                  : c.youPlayGote
                : room.openSide === "b"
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
      {busy ? (
        // 「一次只下一盘」 (G1): not while my game is on.
        <DoodleButton
          data-testid="open-room-join-busy"
          disabled
          seed={`open-room-${room.code}`}
          size="sm"
          title={m.rooms.joinBusy.value}
        >
          {c.join}
        </DoodleButton>
      ) : (
        <DoodleButton
          render={<LocalizedLink params={{ code: room.code }} to="/r/$code" />}
          seed={`open-room-${room.code}`}
          size="sm"
          tone="green"
        >
          {c.join}
        </DoodleButton>
      )}
    </li>
  );
}

/**
 * 房间列表 · 等人中: public rooms waiting for an opponent (D1 `open_rooms`,
 * kept in sync by the GameRoom Durable Objects), of the picked 棋种. The
 * query and the filter live in RoomsSection (rooms-section.tsx).
 */
export function OpenRoomsList({
  all,
  busy = null,
  filter,
  liveCount,
  onShowLive,
}: {
  /** Every waiting room (any 棋种). */
  all: OpenRoom[];
  /** My game in progress (G1): rooms can't be joined meanwhile. */
  busy?: string | null;
  filter: RoomFilter;
  /** Games on now (「正在对局」), when known: offered when nobody waits. */
  liveCount: number;
  onShowLive: () => void;
}) {
  const { rooms: c } = useIntlayer("home");
  const m = useIntlayer("my-game");
  const online = useOnline();
  const rooms =
    filter === "all"
      ? all
      : all.filter((r) => (r.variant ?? "xiangqi") === filter);

  // Offline: the list can't refresh (rooms need the network anyway).
  if (!online && all.length === 0)
    return <OfflineNotice className="my-5" what="create" />;

  if (all.length > 0 && rooms.length === 0)
    return (
      <p className="px-4 py-6 text-center font-hand text-2xl text-pencil">
        {c.emptyVariant}
      </p>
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
        {liveCount > 0 && (
          <button
            className="dd-focus font-hand text-xl text-ink-soft underline decoration-crayon-red decoration-dashed underline-offset-4 hover:text-ink"
            data-testid="open-rooms-live-instead"
            onClick={onShowLive}
            type="button"
          >
            👀{" "}
            {liveCount === 1
              ? c.liveInsteadOne
              : c.liveInstead({ n: String(liveCount) })}
          </button>
        )}
      </div>
    );

  return (
    <>
      {busy && (
        <p
          className="px-1 pb-1 font-hand text-lg text-crayon-red"
          data-testid="open-rooms-busy"
        >
          {m.rooms.busy}
        </p>
      )}
      <ul
        className="grid gap-x-8 divide-y divide-dashed divide-[rgb(47_43_58/0.18)] md:grid-cols-2 md:divide-y-0 xl:grid-cols-3 [&>li]:border-[rgb(47_43_58/0.18)] [&>li]:border-dashed md:[&>li]:border-b"
        data-testid="open-rooms"
      >
        {rooms.map((r) => (
          <OpenRoomRow busy={!!busy && r.code !== busy} key={r.code} room={r} />
        ))}
      </ul>
    </>
  );
}
