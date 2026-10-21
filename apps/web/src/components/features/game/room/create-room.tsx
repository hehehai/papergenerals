import {
  DEFAULT_VARIANT,
  isRoomCode,
  type RoomSettings,
  TIME_CONTROLS,
  type Variant,
} from "@papergenerals/game";
import { useMutation } from "@tanstack/react-query";
import { useOnline } from "@/hooks/use-online";
import { OfflineNotice } from "../../pwa/lazy";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { useEffect, useId, useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  DoodleSegmented,
  DoodleToggle,
} from "@/components/doodle";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { getGuestIdentity } from "@/game/guest";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { client, getErrorMessage } from "@/lib/orpc";
import { OptionRow, OptionsPopover } from "./match-options";
import { PieceCharacter } from "../common/piece-character";
import { loadLastVariant, saveLastVariant } from "@/game/prefs";
import { VariantChips } from "../common/variant-ui";

type TimeKey = keyof typeof TIME_CONTROLS | "none";

/** The waiting rooms of a 「同时等人的房间最多 3 个」 error (links to go back). */
function waitingRooms(error: unknown): string[] {
  const data = (error as { data?: { code?: string; rooms?: unknown } }).data;
  return data?.code === "too_many_waiting_rooms" && Array.isArray(data.rooms)
    ? data.rooms.filter((r): r is string => isRoomCode(r))
    : [];
}

/** The room of my game in progress (a 「一次只下一盘」 error, G1). */
function busyRoom(error: unknown): string | null {
  const data = (error as { data?: { code?: string; room?: unknown } }).data;
  return data?.code === "game_in_progress" && isRoomCode(data.room)
    ? data.room
    : null;
}

/**
 * Home page 「创建房间」: menu button + options popover → /r/CODE.
 * `autoOpen`: opened right away (the installed app's 「创建房间」 shortcut, `/?create=room`).
 */
export function CreateRoomButton({ autoOpen = false }: { autoOpen?: boolean }) {
  const { create: c } = useIntlayer("home");
  const m = useIntlayer("my-game");
  const timeOptions: { value: TimeKey; label: string }[] = [
    { value: "5+3", label: "5+3" },
    { value: "10+5", label: "10+5" },
    { value: "15+10", label: "15+10" },
    { value: "none", label: c.noLimit.value },
  ];
  const navigate = useLocalizedNavigate();
  const ids = useId();
  const online = useOnline();
  const [time, setTime] = useState<TimeKey>("10+5");
  const [allowCustom, setAllowCustom] = useState(true);
  const [hostSide, setHostSide] = useState<RoomSettings["hostSide"]>("r");
  const [listed, setListed] = useState(true);
  const [allowSpectators, setAllowSpectators] = useState(true);
  const [allowEmotes, setAllowEmotes] = useState(true);
  // 棋种: the last one picked here (localStorage; chess the first time).
  // Read when the popover opens (it is not rendered on the server).
  const [variant, setVariant] = useState<Variant>(DEFAULT_VARIANT);
  const [open, setOpen] = useState(false);
  const openChange = (next: boolean) => {
    if (next) setVariant(loadLastVariant());
    setOpen(next);
  };
  useEffect(() => {
    if (autoOpen) openChange(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpen]);
  const pickVariant = (v: Variant) => {
    setVariant(v);
    saveLastVariant(v);
  };

  const create = useMutation({
    mutationFn: async () => {
      const guest = getGuestIdentity();
      return client.app.game.createRoom({
        settings: {
          variant,
          timeControl: time === "none" ? null : TIME_CONTROLS[time],
          allowCustomPieces: allowCustom,
          hostSide,
          listed,
          allowSpectators,
          allowEmotes,
        },
        guestId: guest.id,
        guestName: guest.name,
      });
    },
    onSuccess: ({ code }) => navigate({ to: "/r/$code", params: { code } }),
  });

  return (
    <Popover onOpenChange={openChange} open={open}>
      <PopoverTrigger
        render={
          <DoodleButton
            align="start"
            block
            hint={c.hint}
            icon={<PieceCharacter side="r" size={56} type="R" />}
            className="min-h-[4.5rem] max-sm:[&_.dd-btn-hint]:hidden"
            seed="home-create"
            size="xl"
            tone="red"
          />
        }
      >
        {c.button}
      </PopoverTrigger>
      <OptionsPopover aside={c.aside} data-testid="create-room" title={c.title}>
        <OptionRow id={`${ids}-variant`} label={c.variant}>
          <VariantChips
            aria-labelledby={`${ids}-variant`}
            onValueChange={pickVariant}
            value={variant}
          />
        </OptionRow>
        <OptionRow id={`${ids}-time`} label={c.time}>
          <DoodleSegmented
            aria-labelledby={`${ids}-time`}
            className="gap-1.5"
            onValueChange={setTime}
            options={timeOptions}
            size="sm"
            tone="red"
            value={time}
            variant="circle"
          />
        </OptionRow>
        <OptionRow id={`${ids}-side`} label={c.side}>
          <DoodleSegmented
            aria-labelledby={`${ids}-side`}
            className="gap-1.5"
            onValueChange={setHostSide}
            options={[
              {
                value: "r",
                label: (variant === "chess" ? c.white : c.red).value,
              },
              { value: "b", label: c.black.value },
              { value: "random", label: c.random.value },
            ]}
            outlined={false}
            size="sm"
            tone="red"
            value={hostSide}
            variant="circle"
          />
        </OptionRow>
        <DoodleToggle
          checked={allowCustom}
          hint={c.customHint}
          label={c.custom}
          onCheckedChange={setAllowCustom}
        />
        <DoodleToggle
          checked={listed}
          hint={listed ? c.listedOn : c.listedOff}
          label={c.listed}
          onCheckedChange={setListed}
        />
        <DoodleToggle
          checked={allowSpectators}
          data-testid="create-allow-spectators"
          hint={allowSpectators ? c.spectateOn : c.spectateOff}
          label={c.spectate}
          onCheckedChange={setAllowSpectators}
        />
        {allowSpectators && (
          <DoodleToggle
            checked={allowEmotes}
            data-testid="create-allow-emotes"
            hint={allowEmotes ? c.emotesOn : c.emotesOff}
            label={c.emotes}
            onCheckedChange={setAllowEmotes}
          />
        )}
        {online ? (
          <DoodleButton
            block
            loading={create.isPending}
            onClick={() => create.mutate()}
            seed="home-create-go"
            size="lg"
            tone="yellow"
          >
            {create.isPending ? c.going : c.go}
          </DoodleButton>
        ) : (
          <OfflineNotice what="create" />
        )}
        {create.error && (
          <div className="font-hand text-crayon-red text-lg" role="alert">
            <p>{getErrorMessage(create.error)}</p>
            {busyRoom(create.error) && (
              <LocalizedLink
                className="text-crayon-blue underline"
                data-testid="create-busy-room"
                params={{ code: busyRoom(create.error)! }}
                to="/r/$code"
              >
                {m.playing.back}
              </LocalizedLink>
            )}
            {waitingRooms(create.error).length > 0 && (
              <p className="flex flex-wrap items-baseline gap-x-3 text-ink-soft">
                {c.waitingRooms}
                {waitingRooms(create.error).map((code) => (
                  <LocalizedLink
                    className="text-crayon-blue underline"
                    key={code}
                    params={{ code }}
                    to="/r/$code"
                  >
                    XQ-{code}
                  </LocalizedLink>
                ))}
              </p>
            )}
          </div>
        )}
      </OptionsPopover>
    </Popover>
  );
}
