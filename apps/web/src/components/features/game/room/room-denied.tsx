/**
 * The page a room shows when it did not let you in or sent you away
 * (RoomDenial, docs/方案-观战.md §5): the audience is full, no watching,
 * asked to leave, already in 3 rooms (with 「离开」 for each), too fast…
 */
import type { RoomDenial } from "@papergenerals/game";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  askConfirm,
  Cloud,
  DoodleButton,
  DoodleCard,
  DoodleFace,
  Mushroom,
  RoughBox,
} from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { LIVE_GAMES_HASH } from "@/game/live-games";
import { leaveRoomElsewhere } from "@/game/use-room";

export function RoomDenied({
  denied,
  onRetry,
}: {
  denied: RoomDenial;
  /** Connect again (「过一会儿再试」, after leaving another room). */
  onRetry: () => void;
}) {
  const c = useIntlayer("room").denied;
  const text = c[denied.code];
  const title = (() => {
    switch (denied.code) {
      case "spectators_full":
        return c.spectators_full.title({ limit: denied.limit });
      case "too_many_rooms":
        return c.too_many_rooms.title({ limit: denied.limit });
      default:
        return c[denied.code].title;
    }
  })();
  const canRetry =
    denied.code !== "no_spectators" && denied.code !== "too_many_rooms";
  const mood =
    denied.code === "kicked" || denied.code === "cooldown"
      ? "worried"
      : denied.code === "left"
        ? "sleepy"
        : "open";
  return (
    <div
      className="paper-grid absolute inset-0 z-30 grid place-items-center overflow-y-auto p-4"
      data-denied={denied.code}
      data-testid="room-denied"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Cloud className="absolute top-10 left-[12%] hidden w-24 sm:block" />
        <Mushroom className="absolute bottom-10 left-[18%] hidden w-10 sm:block" />
      </div>
      <DoodleCard
        className="relative w-[min(30rem,100%)] px-6 pt-6 pb-6 text-center"
        rotate={-0.6}
        tape
      >
        <DoodleFace className="mx-auto w-16" mood={mood} />
        <h1 className="mt-2 font-brush text-[32px] leading-tight text-ink sm:text-[38px]">
          {title}
        </h1>
        <p className="mt-2 font-hand text-[20px] leading-snug text-ink-soft">
          {text.text}
        </p>
        {denied.code === "too_many_rooms" && (
          <RoomList onLeft={onRetry} rooms={denied.rooms} />
        )}
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {canRetry && (
            <DoodleButton
              data-testid="denied-retry"
              onClick={onRetry}
              size="md"
              tone="yellow"
            >
              {denied.code === "left" ? c.reenter : c.retry}
            </DoodleButton>
          )}
          <DoodleButton
            render={
              <LocalizedLink
                // A full / closed room: straight to 「正在对局」 on the home page.
                hash={
                  denied.code === "spectators_full" ||
                  denied.code === "no_spectators"
                    ? LIVE_GAMES_HASH
                    : undefined
                }
                to="/"
              />
            }
            size="md"
          >
            {c.lobby}
          </DoodleButton>
        </div>
      </DoodleCard>
    </div>
  );
}

/** The rooms I'm in, each with 「离开」; leaving one lets me in here. */
function RoomList({
  rooms,
  onLeft,
}: {
  rooms: { code: string; seated: boolean }[];
  onLeft: () => void;
}) {
  const c = useIntlayer("room").denied.too_many_rooms;
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const leave = async (code: string, seated: boolean) => {
    if (seated) {
      const ok = await askConfirm({
        title: c.confirmTitle({ code }).value,
        description: c.confirmText.value,
        confirmText: c.confirmYes.value,
        cancelText: c.confirmNo.value,
        tone: "danger",
      });
      if (!ok) return;
    }
    setBusy(code);
    setFailed(false);
    const ok = await leaveRoomElsewhere(code);
    setBusy(null);
    if (ok) onLeft();
    else setFailed(true);
  };
  return (
    <ul
      className="mt-4 flex flex-col gap-2 text-left"
      data-testid="denied-rooms"
    >
      {rooms.map((r) => (
        <li
          className="relative isolate flex items-center gap-3 px-3 py-2"
          data-room={r.code}
          key={r.code}
        >
          <RoughBox bg="#fffdf6" radius={10} strokeWidth={1.4} />
          <LocalizedLink
            className="min-w-0 flex-1 truncate font-cute text-[18px] text-ink hover:underline"
            params={{ code: r.code }}
            to="/r/$code"
          >
            {c.room({ code: r.code })}
            <span className="ml-2 text-[14px] text-faint">
              {r.seated ? c.seated : c.watching}
            </span>
          </LocalizedLink>
          <DoodleButton
            data-testid="denied-leave"
            loading={busy === r.code}
            onClick={() => void leave(r.code, r.seated)}
            size="xs"
            tone="red"
          >
            {busy === r.code ? c.leaving : c.leave}
          </DoodleButton>
        </li>
      ))}
      {failed && (
        <li className="font-hand text-[18px] text-crayon-red" role="alert">
          {c.leaveFailed}
        </li>
      )}
    </ul>
  );
}
