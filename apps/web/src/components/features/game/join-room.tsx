import { roomCodeSchema } from "@papergenerals/game";
import { useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { DoodleButton, DoodleInput } from "@/components/doodle";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { OptionsPopover } from "./match-options";
import { PieceCharacter } from "./piece-character";

/** Home page 「输入房间号加入」: menu button + a small popover with the code input. */
export function JoinRoomButton() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const join = (e: React.FormEvent) => {
    e.preventDefault();
    const c = code.trim().toUpperCase().replace(/^XQ-?/, "");
    if (!roomCodeSchema.safeParse(c).success)
      return setError(
        "房间号不对哦：4～8 位字母数字（没有 0、1、I、O），例如 7K3P"
      );
    setError(null);
    navigate({ to: "/r/$code", params: { code: c } });
  };

  return (
    <Popover>
      <PopoverTrigger
        render={
          <DoodleButton
            align="start"
            block
            className="min-h-[4.5rem] max-sm:[&_.dd-btn-hint]:hidden"
            hint="朋友发来的"
            icon={<PieceCharacter side="b" size={56} type="N" />}
            seed="home-join"
            size="xl"
            tone="blue"
          />
        }
      >
        输入房间号
      </PopoverTrigger>
      <OptionsPopover
        aside="链接里 /r/ 后面那几位"
        data-testid="join-room"
        initialFocus={inputRef}
        title="加入房间"
      >
        <form className="flex flex-col gap-2" onSubmit={join}>
          <DoodleInput
            aria-invalid={error ? true : undefined}
            aria-label="房间号"
            autoCapitalize="characters"
            autoComplete="off"
            className="font-cute text-2xl uppercase tracking-[0.2em] placeholder:normal-case placeholder:tracking-normal placeholder:text-lg"
            end={
              <DoodleButton
                seed="home-join-go"
                size="sm"
                tone="blue"
                type="submit"
              >
                加入
              </DoodleButton>
            }
            onChange={(e) => setCode(e.target.value)}
            placeholder="如 7K3P"
            ref={inputRef}
            size="lg"
            start={<span aria-hidden="true">🔗</span>}
            value={code}
          />
          {error && (
            <p className="font-hand text-crayon-red text-lg" role="alert">
              {error}
            </p>
          )}
        </form>
      </OptionsPopover>
    </Popover>
  );
}
