/**
 * Paper Generals doodle design system. See ./README.md and /dev/doodle.
 */
export { DoodleAvatar, DoodleBadge } from "./avatar";
export { PgAvatar } from "./pg-avatar";
export type { PgAvatarProps } from "./pg-avatar";
export type { DoodleAvatarProps, DoodleBadgeProps } from "./avatar";
export { DoodleButton, Spinner } from "./button";
export { PageLoader } from "./page-loader";
export { DoodleLoader, LoaderMark } from "./loader";
export type { DoodleButtonProps, DoodleButtonSize } from "./button";
export { DoodleCard, StickyNote, Tape } from "./card";
export { ConfirmHost } from "./confirm-dialog";
export { askChoice, askConfirm } from "./confirm-store";
export type {
  ChoiceOption,
  ChoiceOptions,
  ConfirmOptions,
  ConfirmTone,
} from "./confirm-store";
export type {
  DoodleCardProps,
  StickyNoteProps,
  TapePosition,
  TapeProps,
} from "./card";
export {
  Cloud,
  DoodleFace,
  Flower,
  Grass,
  Heart,
  Mushroom,
  PaperPlane,
  Pencil,
  Rainbow,
  Star,
  StarGarland,
  Sun,
  Whale,
} from "./decorations";
export type { DecorationProps } from "./decorations";
export { DoodleInput, DoodleTextarea } from "./field";
export type { DoodleInputProps, DoodleTextareaProps } from "./field";
export { PAPER, TONES } from "./lib/tones";
export type { DoodleTone, DoodleToneInput } from "./lib/tones";
export { PaperOverlay, PaperPage } from "./paper";
export type { PaperVariant } from "./paper";
export { DoodleProgress } from "./progress";
export { DoodleRange } from "./range";
export type { DoodleProgressProps } from "./progress";
export { RoughBox, useElementSize, useStableSeed } from "./rough-box";
export type { RoughBoxProps } from "./rough-box";
export {
  DoodleSegmented,
  DoodleTab,
  DoodleTabs,
  DoodleTabsList,
  DoodleTabsPanel,
} from "./segmented";
export type {
  DoodleSegmentedProps,
  DoodleTabProps,
  SegmentOption,
} from "./segmented";
export { Swatch } from "./swatch";
export { DoodleToggle } from "./toggle";
export type { DoodleToggleProps } from "./toggle";
export { DoodleDivider, Highlight, Scribble, Underline } from "./underline";
export type {
  DoodleDividerProps,
  ScribbleProps,
  UnderlineProps,
} from "./underline";
