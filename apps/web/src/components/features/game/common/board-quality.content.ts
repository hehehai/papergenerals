import { type Dictionary, t } from "intlayer";

/** 设置 → 画质 (board-quality-setting.tsx, game/quality.ts). */
const boardQualityContent = {
  key: "board-quality",
  content: {
    title: t({ zh: "画质", en: "Graphics" }),
    choice: {
      auto: t({ zh: "自动", en: "Auto" }),
      high: t({ zh: "高", en: "High" }),
      mid: t({ zh: "中", en: "Medium" }),
      low: t({ zh: "低", en: "Low" }),
      "2d": t({ zh: "2D", en: "2D" }),
    },
    tier: {
      high: t({ zh: "高", en: "high" }),
      mid: t({ zh: "中", en: "medium" }),
      low: t({ zh: "低", en: "low" }),
      "2d": t({ zh: "2D 平面棋盘", en: "the flat 2D board" }),
    },
    now: t({ zh: "现在：", en: "Now: " }),
    /** Why 自动 picked the tier (and the fallbacks that override any choice). */
    reason: {
      choice: t({ zh: "你选的", en: "your choice" }),
      device: t({ zh: "这台设备画得动", en: "this device keeps up" }),
      memory: t({ zh: "设备内存不多", en: "this device has little memory" }),
      cores: t({ zh: "处理器核心少", en: "this device has few CPU cores" }),
      "save-data": t({
        zh: "开了省流量",
        en: "Data Saver is on",
      }),
      software: t({
        zh: "显卡用的是软件渲染",
        en: "graphics run in software",
      }),
      caveat: t({
        zh: "浏览器说这块显卡会很慢",
        en: "the browser says the GPU would be slow",
      }),
      texture: t({ zh: "显卡比较老", en: "the GPU is quite old" }),
      slow: t({ zh: "刚才画得有点卡", en: "it was stuttering" }),
      measured: t({ zh: "量过帧率", en: "measured frame rate" }),
      "no-webgl": t({
        zh: "这台设备画不了 3D",
        en: "this device can’t draw 3D",
      }),
      "context-lost": t({
        zh: "3D 画面刚才出了问题",
        en: "the 3D view failed just now",
      }),
    },
    hint: t({
      zh: "画质越低越省电；手机发烫、走子卡顿时试试「低」或「2D」。2D 棋盘只显示经典棋子。",
      en: "Lower settings save battery. If your phone gets hot or moves stutter, try Low or 2D. The 2D board shows classic pieces only.",
    }),
    reducedMotion: t({
      zh: "系统开了「减少动态效果」：线条不抖、棋子不晃。",
      en: "Reduce motion is on: lines and pieces keep still.",
    }),
  },
} satisfies Dictionary;

export default boardQualityContent;
