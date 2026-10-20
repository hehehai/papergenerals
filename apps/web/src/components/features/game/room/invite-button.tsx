import { useIntlayer } from "react-intlayer";
import { DoodleButton } from "@/components/doodle";
import { useGameVariant } from "@/game/game-variant";
import { shareOrCopy, useFlag, useRoomLink } from "../common/share";

/**
 * 「邀请对手」 (the room link: an empty seat is taken) or 「邀请观战」 (the
 * watch link `?watch=1`: never seated). Shares it, or copies it.
 */
export function InviteButton({
  code,
  size,
  block,
  watch = false,
}: {
  code: string;
  size: "xs" | "sm";
  block?: boolean;
  watch?: boolean;
}) {
  const link = useRoomLink(code, watch);
  const [copied, flag] = useFlag();
  const c = useIntlayer("room");
  const chess = useGameVariant() === "chess";
  const text = watch
    ? (chess ? c.share.watchChess : c.share.watch)({ code }).value
    : (chess ? c.share.inviteChess : c.share.invite)({ code }).value;
  return (
    <DoodleButton
      block={block}
      data-testid={watch ? "invite-watch" : "invite-play"}
      onClick={async () => {
        const r = await shareOrCopy({
          title: c.share.title.value,
          text,
          url: link,
        });
        if (r === "copied") flag();
      }}
      size={size}
      tone="yellow"
    >
      {copied
        ? c.actions.copied
        : watch
          ? c.actions.inviteWatch
          : c.actions.invite}
    </DoodleButton>
  );
}
