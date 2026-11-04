import { useIntlayer } from "react-intlayer";
import { DoodleButton, type DoodleButtonProps } from "@/components/doodle";
import { PieceCharacter } from "../common/piece-character";

/*
 * The home page's 「创建房间」 / 「输入房间号加入」 menu buttons. The options
 * popovers they open (create-room.tsx, join-room.tsx: Base UI's popover,
 * the room settings) are lazy-loaded and use these as their triggers; until
 * they are there the home page shows these on their own (home-view.tsx).
 */

const MENU_BUTTON = "min-h-[4.5rem] max-sm:[&_.dd-btn-hint]:hidden";

export function CreateRoomMenuButton(props: DoodleButtonProps) {
  const { create: c } = useIntlayer("home");
  return (
    <DoodleButton
      align="start"
      block
      className={MENU_BUTTON}
      hint={c.hint}
      icon={<PieceCharacter side="r" size={56} type="R" />}
      seed="home-create"
      size="xl"
      tone="red"
      {...props}
    >
      {c.button}
    </DoodleButton>
  );
}

export function JoinRoomMenuButton(props: DoodleButtonProps) {
  const { join: t } = useIntlayer("home");
  return (
    <DoodleButton
      align="start"
      block
      className={MENU_BUTTON}
      hint={t.hint}
      icon={<PieceCharacter side="b" size={56} type="N" />}
      seed="home-join"
      size="xl"
      tone="blue"
      {...props}
    >
      {t.button}
    </DoodleButton>
  );
}
