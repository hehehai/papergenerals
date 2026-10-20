/**
 * In-game HUD shared by rooms (/r/$code) and 人机对战 (/ai), after mockup
 * 03-match-3d: headline, player cards, torn-strip move list, chat panel,
 * sticky notes (将军 / 求和 / hints) and the mobile bottom sheet. Lessons
 * use the promotion picker and sound button only.
 */
export { ChatPanel } from "./chat-panel";
export { HudHeadline } from "./headline";
export {
  capturesBy,
  roundOf,
  PAPER_INK,
  useToast,
  useWideLayout,
} from "./layout";
export { MobileDock, MoreMenu } from "./mobile-dock";
export { MoveStrip } from "./move-strip";
export {
  CheckHintNote,
  CheckNote,
  DrawOfferNote,
  HudToast,
  useFirstCheckHint,
} from "./notes";
export { PencilWiggle, PlayerHud, type PlayerHudProps } from "./player-hud";
