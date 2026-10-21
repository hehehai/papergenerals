/**
 * The home page with a game in progress (G1 phase 2, docs/方案-离开与结束对局.md
 * §3.C–D): 「你还有一局在下」 takes the place of 「开个房间」, and a game that
 * ended while I was away is told once.
 */
import {
  type CurrentGame,
  type FinishedGame,
  RECONNECT_GRACE_MS,
} from "@papergenerals/game";
import { useEffect, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, PgAvatar, StickyNote } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { formatClock } from "@/game/clock";
import { useGameWords } from "@/game/game-words";
import { client } from "@/lib/orpc";
import { cn } from "@/lib/utils";
import { roundOf } from "../hud/layout";
import { useTimeLeft } from "../hud/use-countdown";
import { myGuestId } from "./use-my-game";

/** 「你还有一局在下 · 第 12 回合 · 对手 Mia · [回去下]」 */
export function MyGameNote({
  game,
  offset,
  className,
}: {
  game: CurrentGame;
  offset: number;
  className?: string;
}) {
  const { playing: c } = useIntlayer("my-game");
  const words = useGameWords(game.variant);
  const name = game.opponent?.name ?? c.noFoe.value;
  return (
    <StickyNote
      className={cn("px-5 pt-5 pb-4 font-hand text-ink", className)}
      data-testid="my-game-note"
      rotate={-1.2}
      tone="yellow"
    >
      <div className="flex items-start gap-3">
        {game.opponent && (
          <PgAvatar
            config={game.opponent.avatar}
            name={game.opponent.name}
            size={52}
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="font-brush text-[1.9rem] leading-tight">{c.title}</p>
          <p className="text-[1.2rem] text-ink-soft leading-snug">
            {c.line({
              variant: words.variantName(game.variant),
              round: words.round(roundOf(game.ply)),
              name,
            })}
          </p>
        </div>
      </div>
      {game.away?.me && (
        <AwayLine
          offset={offset}
          testId="my-game-me-away"
          text={(time) => c.meAway({ time }).value}
          until={game.away.me.until}
        />
      )}
      {game.away?.foe && (
        <AwayLine
          offset={offset}
          testId="my-game-foe-away"
          text={(time) => c.foeAway({ name, time }).value}
          until={game.away.foe.until}
        />
      )}
      <DoodleButton
        block
        className="mt-3"
        data-testid="my-game-back"
        render={<LocalizedLink params={{ code: game.code }} to="/r/$code" />}
        seed="home-my-game"
        size="lg"
        tone="red"
      >
        {c.back}
      </DoodleButton>
    </StickyNote>
  );
}

function AwayLine({
  until,
  offset,
  text,
  testId,
}: {
  until: number;
  offset: number;
  text: (time: string) => string;
  testId: string;
}) {
  const left = useTimeLeft(until, offset) ?? 0;
  return (
    <p
      className="mt-2 font-cute text-[1.05rem] text-crayon-red tabular-nums"
      data-testid={testId}
    >
      {text(formatClock(left))}
    </p>
  );
}

/** Rooms keep an ended game a day; after that the link would open a new room. */
const REVIEW_FOR_MS = 20 * 60 * 60_000;

/** 「你在房间 ABCD 的对局：离开超过 3 分钟，判负」 — once. */
export function LastGameNote({
  game,
  signedIn,
  className,
}: {
  game: FinishedGame;
  signedIn: boolean;
  className?: string;
}) {
  const { last: c } = useIntlayer("my-game");
  const words = useGameWords(game.variant);
  const [open, setOpen] = useState(true);
  // Shown once: the server forgets it as soon as it is on screen.
  useEffect(() => {
    void client.app.game
      .seenGame({ guestId: myGuestId(signedIn), code: game.code })
      .catch(() => undefined);
  }, [game.code, signedIn]);
  if (!open) return null;
  const verdict =
    game.outcome === "win"
      ? "win"
      : game.outcome === "loss"
        ? "lose"
        : game.outcome === "void"
          ? "void"
          : "draw";
  const why =
    game.outcome === "loss" && game.reason === "abandon"
      ? c.abandonLoss({
          minutes: String(Math.round(RECONNECT_GRACE_MS / 60_000)),
        }).value
      : words.reason(game.reason, verdict);
  return (
    <StickyNote
      className={cn("px-5 pt-5 pb-4 font-hand text-ink", className)}
      data-testid="last-game-note"
      rotate={1.2}
      tone={
        game.outcome === "win"
          ? "green"
          : game.outcome === "void"
            ? "yellow"
            : "pink"
      }
    >
      <p className="text-[1.2rem] text-ink-soft">
        {c.title({ code: game.code })}
      </p>
      <p className="font-brush text-[1.75rem] leading-tight">
        {words.verdict(verdict)}
        <span className="text-[1.2rem] text-ink-soft"> · {why}</span>
      </p>
      <p className="text-[1.05rem] text-pencil">
        {words.variantName(game.variant)} · {c.moves({ n: String(game.ply) })}
        {game.outcome === "win" && game.counted === false && (
          <span data-testid="last-game-uncounted"> · {c.uncounted}</span>
        )}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {Date.now() - game.endedAt < REVIEW_FOR_MS && (
          <DoodleButton
            data-testid="last-game-review"
            render={
              <LocalizedLink params={{ code: game.code }} to="/r/$code" />
            }
            size="sm"
          >
            {c.review}
          </DoodleButton>
        )}
        <DoodleButton
          data-testid="last-game-ok"
          onClick={() => setOpen(false)}
          size="sm"
          tone="blue"
        >
          {c.ok}
        </DoodleButton>
      </div>
    </StickyNote>
  );
}
