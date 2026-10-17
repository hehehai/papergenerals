import { type RoomSettings, TIME_CONTROLS } from "@papergenerals/game";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useId, useState } from "react";
import {
  DoodleButton,
  DoodleSegmented,
  DoodleToggle,
} from "@/components/doodle";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { getGuestIdentity } from "@/game/guest";
import { client } from "@/lib/orpc";
import { OptionRow, OptionsPopover } from "./match-options";
import { PieceCharacter } from "./piece-character";

type TimeKey = keyof typeof TIME_CONTROLS | "none";

const TIME_OPTIONS: { value: TimeKey; label: string }[] = [
  { value: "5+3", label: "5+3" },
  { value: "10+5", label: "10+5" },
  { value: "15+10", label: "15+10" },
  { value: "none", label: "不限时" },
];

/** Home page 「创建房间」: menu button + options popover → /r/CODE. */
export function CreateRoomButton() {
  const navigate = useNavigate();
  const ids = useId();
  const [time, setTime] = useState<TimeKey>("10+5");
  const [allowCustom, setAllowCustom] = useState(true);
  const [hostSide, setHostSide] = useState<RoomSettings["hostSide"]>("r");
  const [listed, setListed] = useState(true);

  const create = useMutation({
    mutationFn: async () => {
      const guest = getGuestIdentity();
      return client.app.game.createRoom({
        settings: {
          // No 积分赛 any more; TODO(mode): drop once the API no longer needs it.
          mode: "friendly",
          timeControl: time === "none" ? null : TIME_CONTROLS[time],
          allowCustomPieces: allowCustom,
          hostSide,
          // TODO(listed): send `listed` (公开到房间列表) once the API accepts it.
        },
        guestId: guest.id,
        guestName: guest.name,
      });
    },
    onSuccess: ({ code }) => navigate({ to: "/r/$code", params: { code } }),
  });

  return (
    <Popover>
      <PopoverTrigger
        render={
          <DoodleButton
            align="start"
            block
            hint="邀请好友"
            icon={<PieceCharacter side="r" size={56} type="R" />}
            className="min-h-[4.5rem] max-sm:[&_.dd-btn-hint]:hidden"
            seed="home-create"
            size="xl"
            tone="red"
          />
        }
      >
        创建房间
      </PopoverTrigger>
      <OptionsPopover
        aside="开好房间，把链接发给朋友"
        data-testid="create-room"
        title="创建房间"
      >
        <OptionRow id={`${ids}-time`} label="计时">
          <DoodleSegmented
            aria-labelledby={`${ids}-time`}
            className="gap-1.5"
            onValueChange={setTime}
            options={TIME_OPTIONS}
            size="sm"
            tone="red"
            value={time}
            variant="circle"
          />
        </OptionRow>
        <OptionRow id={`${ids}-side`} label="执子">
          <DoodleSegmented
            aria-labelledby={`${ids}-side`}
            className="gap-1.5"
            onValueChange={setHostSide}
            options={[
              { value: "r", label: "红方先手" },
              { value: "b", label: "黑方" },
              { value: "random", label: "随机" },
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
          hint="关掉则都用经典"
          label="允许自绘棋子"
          onCheckedChange={setAllowCustom}
        />
        <DoodleToggle
          checked={listed}
          hint={listed ? "陌生人也能加入" : "仅凭链接进入"}
          label="公开到房间列表"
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
          {create.isPending ? "正在铺纸…" : "创建房间并邀请朋友"}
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
