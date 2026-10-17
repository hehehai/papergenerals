import type { PieceType, Side } from "@papergenerals/game";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { orpc } from "@/lib/orpc";
import {
  DoodleAvatar,
  DoodleBadge,
  DoodleButton,
  Pencil,
} from "@/components/doodle";
import { PieceCharacter } from "./piece-character";

/** One public room waiting for an opponent (房间列表). */
export interface OpenRoom {
  code: string;
  hostName: string;
  hostImage?: string | null;
  /** e.g. "10+5"; null = 不限时. */
  timeControl: string | null;
  allowCustomPieces: boolean;
  /** The side the joining player gets. */
  openSide?: Side;
}

const AVATAR_PIECES: PieceType[] = ["N", "B", "P", "R", "C", "A", "K"];

function pieceFor(seed: string): { type: PieceType; side: Side } {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return {
    type: AVATAR_PIECES[h % AVATAR_PIECES.length]!,
    side: (h >> 3) % 2 ? "b" : "r",
  };
}

/** A row: host, 计时, custom-pieces mark and 「加入」. */
export function OpenRoomRow({ room }: { room: OpenRoom }) {
  const piece = pieceFor(room.code);
  return (
    <li className="flex items-center gap-3 py-2.5">
      <DoodleAvatar
        fallback={
          <PieceCharacter side={piece.side} size={34} type={piece.type} />
        }
        name={room.hostName}
        size={44}
        src={room.hostImage}
        tone={piece.side === "r" ? "red" : "blue"}
      />
      <div className="min-w-0 flex-1">
        <div className="truncate text-lg leading-tight">{room.hostName}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <DoodleBadge tone="blue">
            {room.timeControl ? `⏱ ${room.timeControl}` : "不限时"}
          </DoodleBadge>
          {room.openSide && (
            <DoodleBadge tone={room.openSide === "r" ? "red" : "blue"}>
              你执{room.openSide === "r" ? "红" : "黑"}
            </DoodleBadge>
          )}
          {room.allowCustomPieces && (
            <span className="inline-flex items-center" title="允许自绘棋子">
              <Pencil
                className="w-7 -rotate-30"
                color="green"
                title="允许自绘棋子"
              />
            </span>
          )}
        </div>
      </div>
      <DoodleButton
        render={<Link params={{ code: room.code }} to="/r/$code" />}
        seed={`open-room-${room.code}`}
        size="sm"
        tone="green"
      >
        加入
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
  const query = useQuery({
    ...orpc.app.game.openRooms.queryOptions(),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    staleTime: 10_000,
  });
  const rooms: OpenRoom[] = query.data ?? [];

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
        <p className="font-hand text-2xl text-pencil">
          暂时没有等人的房间，自己开一个吧
        </p>
      </div>
    );

  return (
    <ul
      className="grid gap-x-8 divide-y divide-dashed divide-[rgb(47_43_58/0.18)] md:grid-cols-2 md:divide-y-0 xl:grid-cols-3 [&>li]:border-[rgb(47_43_58/0.18)] [&>li]:border-dashed md:[&>li]:border-b"
      data-testid="open-rooms"
    >
      {rooms.map((r) => (
        <OpenRoomRow key={r.code} room={r} />
      ))}
    </ul>
  );
}
