/**
 * Swatches of the avatar elements (手绘组合头像). Light: the editor uses it
 * without loading the drawing code. Names: avatar.content.ts.
 */
import type { AvatarColor } from "@papergenerals/game";

/** A colored pencil: hatching, light wash, outline. */
export interface Fur {
  fill: string;
  light: string;
  line: string;
}

export const AVATAR_FURS: Record<AvatarColor, Fur> = {
  ginger: { fill: "#e8903a", light: "#fdd9a6", line: "#8a4f1c" },
  cream: { fill: "#d8b07a", light: "#fbecd2", line: "#7a5a3a" },
  silver: { fill: "#8f909e", light: "#e2e3ea", line: "#43444f" },
  pink: { fill: "#ec8cae", light: "#fcdbe7", line: "#a0466a" },
  sky: { fill: "#5f9ede", light: "#d6e8fb", line: "#2c5c94" },
  mint: { fill: "#6fba72", light: "#d4efcf", line: "#3d7642" },
};
