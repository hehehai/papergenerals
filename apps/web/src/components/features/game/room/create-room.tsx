import {
  type RoomSettings,
  TIME_CONTROLS,
  type Variant,
} from "@papergenerals/game";
import { useMutation } from "@tanstack/react-query";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { useId, useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  DoodleSegmented,
  DoodleToggle,
} from "@/components/doodle";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { getGuestIdentity } from "@/game/guest";
import { client } from "@/lib/orpc";
import { OptionRow, OptionsPopover } from "./match-options";
import { PieceCharacter } from "../common/piece-character";
import { loadLastVariant, saveLastVariant } from "@/game/prefs";
import { VariantChips } from "../common/variant-ui";

type TimeKey = keyof typeof TIME_CONTROLS | "none";

/** Home page 「创建房间」: menu button + options popover → /r/CODE. */
export function CreateRoomButton() {
  const { create: c } = useIntlayer("home");
  const timeOptions: { value: TimeKey; label: string }[] = [
    { value: "5+3", label: "5+3" },
    { value: "10+5", label: "10+5" },
    { value: "15+10", label: "15+10" },
    { value: "none", label: c.noLimit.value },
  ];
  const navigate = useLocalizedNavigate();
  const ids = useId();
  const [time, setTime] = useState<TimeKey>("10+5");
  const [allowCustom, setAllowCustom] = useState(true);
  const [hostSide, setHostSide] = useState<RoomSettings["hostSide"]>("r");
  const [listed, setListed] = useState(true);
  // 棋种: the last one picked here (localStorage; xiangqi the first time).
  // Read when the popover opens (it is not rendered on the server).
  const [variant, setVariant] = useState<Variant>("xiangqi");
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
        },
        guestId: guest.id,
        guestName: guest.name,
      });
    },
    onSuccess: ({ code }) => navigate({ to: "/r/$code", params: { code } }),
  });

  return (
    <Popover onOpenChange={(open) => open && setVariant(loadLastVariant())}>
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
        {create.error && (
          <p className="font-hand text-crayon-red text-lg" role="alert">
            {create.error.message}
          </p>
        )}
      </OptionsPopover>
    </Popover>
  );
}
