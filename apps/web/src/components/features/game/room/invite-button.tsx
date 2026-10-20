import { useIntlayer } from "react-intlayer";
import { DoodleButton } from "@/components/doodle";
import { useGameVariant } from "@/game/game-variant";
import { shareOrCopy, useFlag, useRoomLink } from "../common/share";

/** 「邀请」: share the room link (or copy it). */
export function InviteButton({
  code,
  size,
  block,
}: {
  code: string;
  size: "xs" | "sm";
  block?: boolean;
}) {
  const link = useRoomLink(code);
  const [copied, flag] = useFlag();
  const c = useIntlayer("room");
  const variant = useGameVariant();
  return (
    <DoodleButton
      block={block}
      onClick={async () => {
        const r = await shareOrCopy({
          title: c.share.title.value,
          text: (variant === "chess" ? c.share.watchChess : c.share.watch)({
            code,
          }).value,
          url: link,
        });
        if (r === "copied") flag();
      }}
      size={size}
      tone="yellow"
    >
      {copied ? c.actions.copied : c.actions.invite}
    </DoodleButton>
  );
}
