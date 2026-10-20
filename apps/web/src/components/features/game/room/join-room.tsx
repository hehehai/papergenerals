import { roomCodeSchema } from "@papergenerals/game";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleInput } from "@/components/doodle";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { OptionsPopover } from "./match-options";
import { PieceCharacter } from "../common/piece-character";

/** Home page 「输入房间号加入」: menu button + a small popover with the code input. */
export function JoinRoomButton() {
  const { join: t } = useIntlayer("home");
  const navigate = useLocalizedNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const join = (e: React.FormEvent) => {
    e.preventDefault();
    const c = code.trim().toUpperCase().replace(/^XQ-?/, "");
    if (!roomCodeSchema.safeParse(c).success) return setError(t.invalid.value);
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
            hint={t.hint}
            icon={<PieceCharacter side="b" size={56} type="N" />}
            seed="home-join"
            size="xl"
            tone="blue"
          />
        }
      >
        {t.button}
      </PopoverTrigger>
      <OptionsPopover
        aside={t.aside}
        data-testid="join-room"
        initialFocus={inputRef}
        title={t.title}
      >
        <form className="flex flex-col gap-2" onSubmit={join}>
          <DoodleInput
            aria-invalid={error ? true : undefined}
            aria-label={t.code.value}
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
                {t.go}
              </DoodleButton>
            }
            onChange={(e) => setCode(e.target.value)}
            placeholder={t.placeholder.value}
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
