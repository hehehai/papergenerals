import { type Dictionary, t } from "intlayer";

/** 设置 → 画质 (board-quality-setting.tsx, game/quality.ts). */
const boardQualityContent = {
  key: "board-quality",
  content: {
    title: t({ zh: "画质", en: "Graphics", ja: "画質" }),
    choice: {
      auto: t({ zh: "自动", en: "Auto", ja: "自動" }),
      high: t({ zh: "高", en: "High", ja: "高" }),
      mid: t({ zh: "中", en: "Medium", ja: "中" }),
      low: t({ zh: "低", en: "Low", ja: "低" }),
      "2d": t({ zh: "2D", en: "2D", ja: "2D" }),
    },
    tier: {
      high: t({ zh: "高", en: "high", ja: "高" }),
      mid: t({ zh: "中", en: "medium", ja: "中" }),
      low: t({ zh: "低", en: "low", ja: "低" }),
      "2d": t({
        zh: "2D 平面棋盘",
        en: "the flat 2D board",
        ja: "2D平面盤面",
      }),
    },
    now: t({ zh: "现在：", en: "Now: ", ja: "現在：" }),
    /** Why 自动 picked the tier (and the fallbacks that override any choice). */
    reason: {
      choice: t({ zh: "你选的", en: "your choice", ja: "手動設定" }),
      device: t({
        zh: "这台设备画得动",
        en: "this device keeps up",
        ja: "この端末で快適に動作",
      }),
      memory: t({
        zh: "设备内存不多",
        en: "this device has little memory",
        ja: "端末のメモリが少なめ",
      }),
      cores: t({
        zh: "处理器核心少",
        en: "this device has few CPU cores",
        ja: "CPUコア数が少なめ",
      }),
      "save-data": t({
        zh: "开了省流量",
        en: "Data Saver is on",
        ja: "データセーバーがオン",
      }),
      software: t({
        zh: "显卡用的是软件渲染",
        en: "graphics run in software",
        ja: "ソフトウェア描画を使用中",
      }),
      caveat: t({
        zh: "浏览器说这块显卡会很慢",
        en: "the browser says the GPU would be slow",
        ja: "GPUの動作が重い可能性あり",
      }),
      texture: t({
        zh: "显卡比较老",
        en: "the GPU is quite old",
        ja: "GPUが古めのため",
      }),
      slow: t({
        zh: "刚才画得有点卡",
        en: "it was stuttering",
        ja: "先ほど動作が重かったため",
      }),
      measured: t({
        zh: "量过帧率",
        en: "measured frame rate",
        ja: "フレームレート計測結果",
      }),
      "no-webgl": t({
        zh: "这台设备画不了 3D",
        en: "this device can’t draw 3D",
        ja: "この端末は3D非対応",
      }),
      "context-lost": t({
        zh: "3D 画面刚才出了问题",
        en: "the 3D view failed just now",
        ja: "3D表示でエラーが発生したため",
      }),
    },
    hint: t({
      zh: "画质越低越省电；手机发烫、走子卡顿时试试「低」或「2D」。2D 棋盘只显示经典棋子。",
      en: "Lower settings save battery. If your phone gets hot or moves stutter, try Low or 2D. The 2D board shows classic pieces only.",
      ja: "画質を下げると電池が長持ちします。端末が熱くなったり動作が重いときは「低」や「2D」をお試しください。2D盤面はクラシック駒のみ表示されます。",
    }),
    reducedMotion: t({
      zh: "系统开了「减少动态效果」：线条不抖、棋子不晃。",
      en: "Reduce motion is on: lines and pieces keep still.",
      ja: "「視差効果を減らす」がオンのため、線や駒の揺れを抑えています。",
    }),
  },
} satisfies Dictionary;

export default boardQualityContent;
