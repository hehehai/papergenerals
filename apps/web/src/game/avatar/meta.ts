/**
 * Names and swatches of the avatar elements (手绘组合头像). Light: the
 * editor and labels use it without loading the drawing code.
 */
import type {
  AvatarBase,
  AvatarBg,
  AvatarColor,
  AvatarExpr,
} from "@papergenerals/game";

export const BASE_LABELS: Record<AvatarBase, string> = {
  cat: "小猫",
  owl: "猫头鹰",
  bear: "小熊",
  bunny: "兔子",
  frog: "青蛙",
  panda: "熊猫",
  fox: "狐狸",
  dog: "小狗",
  chick: "小鸡",
  bunkid: "丸子头",
  hatkid: "帽子小孩",
  robot: "机器人",
};

export const EXPR_LABELS: Record<AvatarExpr, string> = {
  smile: "微笑",
  laugh: "大笑",
  wink: "眨眼",
  wow: "惊讶",
  sleepy: "困了",
  cool: "酷",
};

export const BG_LABELS: Record<AvatarBg, string> = {
  grid: "方格纸",
  dots: "圆点",
  stripes: "条纹",
  rays: "放射光",
  stars: "星星",
  waves: "波浪",
};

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

export const COLOR_LABELS: Record<AvatarColor, string> = {
  ginger: "橘",
  cream: "奶咖",
  silver: "灰",
  pink: "粉",
  sky: "天蓝",
  mint: "薄荷",
};
