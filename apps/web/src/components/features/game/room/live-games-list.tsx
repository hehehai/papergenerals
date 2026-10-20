/**
 * 「正在对局」 (观战 W3): public games being played, each with a small 2D
 * board of the position (≤ 30 s old), the two players, 棋种, the move,
 * the clock, the audience x/8 (「观众已满」 at 8) and W2's free seat
 * (「有空座，可以坐下来」). Opening one is the watch link `/r/CODE?watch=1`.
 * Lazy: loaded when the tab opens (rooms-section.tsx).
 */
import {
  type LiveGame,
  type LiveGamePlayer,
  type Side,
  SPECTATOR_LIMIT,
} from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";
import {
  DoodleBadge,
  DoodleButton,
  DoodleLoader,
  PgAvatar,
} from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { useGameWords } from "@/game/game-words";
import { moveNumber } from "@/game/live-games";
import type { RoomFilter } from "@/game/prefs";
import { cn } from "@/lib/utils";
import { PieceCharacter } from "../common/piece-character";
import { VariantBadge } from "../common/variant-ui";
import { LiveBoardThumb } from "./live-board-thumb";

const SIDE_DOT: Record<Side, string> = {
  r: "bg-crayon-red",
  b: "bg-crayon-blue",
};

function PlayerLine({
  game,
  side,
  player,
}: {
  game: LiveGame;
  side: Side;
  player: LiveGamePlayer | null;
}) {
  const c = useIntlayer("live-games");
  const words = useGameWords(game.variant);
  const toMove = game.status === "playing" && game.turn === side;
  return (
    <div className="flex min-w-0 items-center gap-2">
      <PgAvatar
        config={player?.avatar}
        name={player?.name ?? "?"}
        seed={`${game.code}${side}`}
        size={30}
      />
      <span
        aria-hidden
        className={cn("size-2.5 shrink-0 rounded-full", SIDE_DOT[side])}
      />
      <span className="sr-only">{words.side(side)}</span>
      <span className="min-w-0 truncate text-lg leading-tight">
        {player?.name ?? "…"}
      </span>
      {toMove && (
        <span
          className="dd-anim-bob shrink-0 font-hand text-crayon-red text-lg leading-none"
          title={c.toMove.value}
        >
          ✎<span className="sr-only">{c.toMove}</span>
        </span>
      )}
    </div>
  );
}

function LiveGameCard({ game }: { game: LiveGame }) {
  const c = useIntlayer("live-games");
  const { rooms } = useIntlayer("home");
  const words = useGameWords(game.variant);
  const { r, b } = game.players;
  const label = c.thumb({
    red: r?.name ?? "?",
    black: b?.name ?? "?",
  }).value;
  const link = {
    params: { code: game.code },
    search: { watch: 1 },
    to: "/r/$code" as const,
  };
  return (
    <li
      className="flex gap-3 py-3"
      data-code={game.code}
      data-full={game.full || undefined}
      data-testid="live-game"
      data-vacant={game.vacant || undefined}
    >
      <LocalizedLink
        aria-label={label}
        className="dd-focus shrink-0 self-start transition-transform hover:-rotate-1"
        tabIndex={-1}
        {...link}
      >
        <LiveBoardThumb
          board={game.board}
          className="w-[112px] sm:w-[148px]"
          label={label}
          last={game.last}
          variant={game.variant}
        />
      </LocalizedLink>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <PlayerLine game={game} player={r} side="r" />
        <PlayerLine game={game} player={b} side="b" />
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <VariantBadge variant={game.variant} />
          <DoodleBadge tone="blue">
            {game.timeControl ? `⏱ ${game.timeControl}` : rooms.noLimit}
          </DoodleBadge>
          <DoodleBadge>
            {game.status === "ended"
              ? c.ended
              : game.ply === 0
                ? c.justStarted
                : words.round(moveNumber(game.ply))}
          </DoodleBadge>
          <span
            className={cn(
              "font-cute text-sm whitespace-nowrap",
              game.full ? "text-crayon-red" : "text-pencil"
            )}
            data-testid="live-watchers"
            title={
              c.watchers({
                n: String(game.spectators),
                limit: String(SPECTATOR_LIMIT),
              }).value
            }
          >
            👀 {game.spectators}/{SPECTATOR_LIMIT}
          </span>
          {game.vacant && (
            <DoodleBadge rotate={-1.5} tone="green">
              {c.vacant}
            </DoodleBadge>
          )}
          {game.full && (
            <DoodleBadge rotate={1.5} tone="red">
              {c.full}
            </DoodleBadge>
          )}
          <DoodleButton
            className="ml-auto"
            data-testid="live-watch"
            render={<LocalizedLink {...link} />}
            seed={`live-${game.code}`}
            size="sm"
            tone={game.vacant ? "green" : game.full ? "plain" : "blue"}
          >
            {game.vacant ? c.sit : c.watch}
          </DoodleButton>
        </div>
      </div>
    </li>
  );
}

/** Nobody plays in public: a sleepy board and two ways to start. */
function LiveEmpty({ filtered }: { filtered: boolean }) {
  const c = useIntlayer("live-games");
  return (
    <div
      className="flex flex-col items-center gap-2 px-4 py-8 text-center"
      data-testid="live-games-empty"
    >
      <div aria-hidden="true" className="relative flex items-end gap-1">
        <PieceCharacter side="b" size={60} type="K" />
        <span className="dd-anim-bob mb-14 font-hand text-3xl text-faint">
          z<span className="text-2xl">z</span>
          <span className="text-xl">z</span>
        </span>
        <PieceCharacter className="opacity-50" side="r" size={52} type="N" />
      </div>
      <p className="max-w-[34rem] text-balance font-hand text-2xl text-pencil">
        {filtered ? c.emptyVariant : c.empty}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <DoodleButton
          data-testid="live-empty-create"
          render={<LocalizedLink search={{ create: "room" }} to="/" />}
          seed="live-empty-create"
          size="sm"
          tone="red"
        >
          {c.createRoom}
        </DoodleButton>
        <DoodleButton
          render={<LocalizedLink to="/ai" />}
          seed="live-empty-ai"
          size="sm"
          tone="purple"
        >
          {c.playAi}
        </DoodleButton>
      </div>
    </div>
  );
}

export default function LiveGamesList({
  games,
  filter,
  loading,
  error,
  onRetry,
}: {
  games: LiveGame[];
  filter: RoomFilter;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}) {
  const c = useIntlayer("live-games");
  if (loading) return <DoodleLoader className="my-8 flex justify-center" />;
  if (error)
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
        <p className="font-hand text-2xl text-pencil">{c.error}</p>
        <DoodleButton onClick={onRetry} size="sm" tone="yellow">
          {c.retry}
        </DoodleButton>
      </div>
    );
  if (games.length === 0) return <LiveEmpty filtered={filter !== "all"} />;
  return (
    <ul
      className="grid gap-x-8 divide-y divide-dashed divide-[rgb(47_43_58/0.18)] md:grid-cols-2 md:divide-y-0 xl:grid-cols-3 [&>li]:border-[rgb(47_43_58/0.18)] [&>li]:border-dashed md:[&>li]:border-b"
      data-testid="live-games"
    >
      {games.map((g) => (
        <LiveGameCard game={g} key={g.code} />
      ))}
    </ul>
  );
}
