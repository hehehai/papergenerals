import {
  other,
  type PlayerInfo,
  type RoomState,
  variantOf,
} from "@papergenerals/game";
import { useMemo } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { thinkingTime } from "@/game/clock";
import { useGameWords } from "@/game/game-words";
import { replay } from "@/game/replay";
import { useRoomLink } from "../common/share";
import { ResultPanel, verdictFor } from "../hud/result-panel";

function resultPlayer(p: PlayerInfo | null, you: boolean) {
  return p ? { name: p.name, avatar: p.avatar, seed: p.id, you } : null;
}

/** Total thinking time, exact once the server has settled the clocks. */
function roomDuration(state: RoomState) {
  const c = state.clocks;
  if (!c || c.since !== null) return null;
  return thinkingTime(state.settings.timeControl, c, state.moves.length);
}

/** The result sheet of a room game (players and spectators). */
export function RoomResult({
  state,
  onRematch,
  onSit,
  peek,
  onPeekChange,
}: {
  state: RoomState;
  onRematch: () => void;
  /** 「坐下来下一盘」 (spectators, when a seat is vacant). */
  onSit: () => void;
  peek: boolean;
  onPeekChange: (peek: boolean) => void;
}) {
  const link = useRoomLink(state.code);
  const c = useIntlayer("room");
  const n = useIntlayer("room-focus").next;
  const words = useGameWords();
  const me = state.you.side;
  const vacant = !me && !!state.vacant?.length;
  const result = state.result ?? "draw";
  const verdict = verdictFor(result, me, state.reason);
  const winner = result === "draw" ? null : result;
  const variant = variantOf(state.settings);
  // 「这盘不计入你的胜率」 (G1 phase 3): to the players, with the reason.
  const counted = me ? state.counted : undefined;
  const uncounted =
    counted &&
    me &&
    !counted.counted[me] &&
    counted.reason &&
    counted.reason !== "void" ? (
      <p
        className="font-cute text-[16px] text-ink"
        data-testid="result-uncounted"
      >
        {c.counted.notCounted}
        <span className="block text-[14px] text-pencil">
          {c.counted.why[counted.reason]}
        </span>
      </p>
    ) : undefined;
  const { game } = useMemo(
    () => replay(state.moves, variant),
    [state.moves, variant]
  );
  const last = state.moves[state.moves.length - 1];
  const lastPiece = last
    ? (game.board[last.to[1]]?.[last.to[0]] ?? null)
    : null;
  const foe = me ? other(me) : null;
  const opponentName = foe
    ? (state.players[foe]?.name ?? c.result.opponent.value)
    : "";
  const shareText =
    verdict === "win"
      ? c.share.won({ name: opponentName }).value
      : verdict === "lose"
        ? c.share.lost({ name: opponentName }).value
        : verdict === "draw"
          ? c.share.drew.value
          : c.share.watched.value;
  return (
    <ResultPanel
      durationMs={roomDuration(state)}
      players={{
        r: resultPlayer(state.players.r, me === "r"),
        b: resultPlayer(state.players.b, me === "b"),
      }}
      lastPiece={
        lastPiece ? { type: lastPiece.type, side: lastPiece.side } : null
      }
      modeText={
        (variant !== "xiangqi" ? `${words.variantName(variant)} · ` : "") +
        words.tc(state.settings.timeControl)
      }
      onPeekChange={onPeekChange}
      peek={peek}
      note={
        !me
          ? vacant
            ? n.seatFree
            : n.waiting
          : me && foe && state.rematch[foe] && !state.rematch[me]
            ? c.result.wantsRematch({ name: opponentName })
            : me && state.rematch[me]
              ? c.result.invitedRematch({ name: opponentName })
              : null
      }
      primary={
        me ? (
          <DoodleButton
            disabled={state.rematch[me]}
            onClick={onRematch}
            size="lg"
            tone="red"
          >
            {state.rematch[me]
              ? c.result.waiting
              : foe && state.rematch[foe]
                ? c.result.accept
                : c.result.rematch}
          </DoodleButton>
        ) : vacant ? (
          <DoodleButton
            data-testid="sit-down"
            onClick={onSit}
            size="lg"
            tone="red"
          >
            {n.sit}
          </DoodleButton>
        ) : (
          <DoodleButton
            data-testid="watch-next"
            onClick={() => onPeekChange(true)}
            size="lg"
            tone="red"
          >
            {n.watch}
          </DoodleButton>
        )
      }
      extra={
        me ? undefined : (
          <DoodleButton
            data-testid="play-too"
            render={<LocalizedLink search={{ create: "room" }} to="/" />}
            size="sm"
            tone="ghost"
          >
            {n.playToo}
          </DoodleButton>
        )
      }
      aside={uncounted}
      reason={state.reason}
      reasonText={words.reason(state.reason, verdict)}
      records={game.moves}
      share={{ title: c.share.resultTitle.value, text: shareText, url: link }}
      verdict={verdict}
      viewer={me}
      winner={winner}
    />
  );
}
