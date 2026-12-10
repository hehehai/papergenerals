import { type Dictionary, insert, t } from "intlayer";

/** 头像编辑器 (avatar-editor.tsx). Element names: game/avatar/avatar.content.ts. */
const avatarEditorContent = {
  key: "avatar-editor",
  content: {
    hintStickers: t({
      zh: "拖动贴纸摆位置，点一下选中它",
      en: "Drag stickers to move them, tap one to select it",
      ja: "ステッカーをドラッグして動かし、タップで選択できます",
    }),
    hintEmpty: t({
      zh: "从下面挑角色、表情、背景，再贴几张贴纸",
      en: "Pick a character, a face and a background below, then add some stickers",
      ja: "下からキャラクター・表情・背景を選び、ステッカーを貼ってみましょう",
    }),
    previewLabel: t({
      zh: "预览 · 可以拖贴纸",
      en: "Preview · drag stickers",
      ja: "プレビュー・ステッカー移動可",
    }),
    random: t({ zh: "🎲 随机一个", en: "🎲 Surprise me", ja: "🎲 ランダム" }),
    reset: t({ zh: "恢复", en: "Undo changes", ja: "元に戻す" }),
    saving: t({ zh: "保存中…", en: "Saving…", ja: "保存中…" }),
    save: t({ zh: "保存", en: "Save", ja: "保存" }),
    saved: t({ zh: "已保存 ✓", en: "Saved ✓", ja: "保存済み ✓" }),
    base: t({ zh: "角色", en: "Character", ja: "キャラクター" }),
    baseCount: insert(
      t({ zh: "{{n}} 个", en: "{{n}} to pick from", ja: "{{n}}種類" })
    ),
    expr: t({ zh: "表情", en: "Face", ja: "表情" }),
    bg: t({ zh: "背景", en: "Background", ja: "背景" }),
    color: t({ zh: "配色", en: "Color", ja: "カラー" }),
    colorNote: t({
      zh: "角色的主色",
      en: "The character’s main color",
      ja: "キャラクターのメインカラー",
    }),
    original: t({ zh: "原色", en: "Original", ja: "オリジナル" }),
    originalMark: t({ zh: "原", en: "O", ja: "元" }),
    stickers: t({ zh: "贴纸", en: "Stickers", ja: "ステッカー" }),
    stickersNote: insert(
      t({
        zh: "已贴 {{n}}/{{max}}",
        en: "{{n}}/{{max}} placed",
        ja: "{{n}}/{{max}}枚",
      })
    ),
    stickersFull: t({
      zh: " · 贴满了，先删掉一张",
      en: " · all full, remove one first",
      ja: "・上限です。1枚はがしてください",
    }),
    stickersAdd: t({
      zh: " · 点一张贴上去",
      en: " · tap one to add it",
      ja: "・タップして貼る",
    }),
    stickerTabs: t({
      zh: "贴纸分类",
      en: "Sticker groups",
      ja: "ステッカー分類",
    }),
    placed: t({ zh: "已贴：", en: "On it:", ja: "貼付中：" }),
    position: t({ zh: "位置", en: "Spot", ja: "位置" }),
    spots: {
      top: t({ zh: "头顶", en: "On top", ja: "頭の上" }),
      tl: t({ zh: "左上", en: "Top left", ja: "左上" }),
      tr: t({ zh: "右上", en: "Top right", ja: "右上" }),
      face: t({ zh: "脸上", en: "Face", ja: "顔" }),
      chest: t({ zh: "胸前", en: "Chest", ja: "胸元" }),
      bl: t({ zh: "左下", en: "Bottom left", ja: "左下" }),
      br: t({ zh: "右下", en: "Bottom right", ja: "右下" }),
    },
    size: t({ zh: "大小", en: "Size", ja: "サイズ" }),
    rotate: t({ zh: "旋转", en: "Rotate", ja: "回転" }),
    tint: t({ zh: "颜色", en: "Color", ja: "色" }),
    remove: t({ zh: "撕掉这张", en: "Peel it off", ja: "はがす" }),
  },
} satisfies Dictionary;

export default avatarEditorContent;
