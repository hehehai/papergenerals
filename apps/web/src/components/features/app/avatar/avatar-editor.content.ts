import { type Dictionary, insert, t } from "intlayer";

/** 头像编辑器 (avatar-editor.tsx). Element names: game/avatar/avatar.content.ts. */
const avatarEditorContent = {
  key: "avatar-editor",
  content: {
    hintStickers: t({
      zh: "拖动贴纸摆位置，点一下选中它",
      en: "Drag stickers to move them, tap one to select it",
    }),
    hintEmpty: t({
      zh: "从下面挑角色、表情、背景，再贴几张贴纸",
      en: "Pick a character, a face and a background below, then add some stickers",
    }),
    previewLabel: t({ zh: "预览 · 可以拖贴纸", en: "Preview · drag stickers" }),
    random: t({ zh: "🎲 随机一个", en: "🎲 Surprise me" }),
    reset: t({ zh: "恢复", en: "Undo changes" }),
    saving: t({ zh: "保存中…", en: "Saving…" }),
    save: t({ zh: "保存", en: "Save" }),
    saved: t({ zh: "已保存 ✓", en: "Saved ✓" }),
    base: t({ zh: "角色", en: "Character" }),
    baseCount: insert(t({ zh: "{{n}} 个", en: "{{n}} to pick from" })),
    expr: t({ zh: "表情", en: "Face" }),
    bg: t({ zh: "背景", en: "Background" }),
    color: t({ zh: "配色", en: "Color" }),
    colorNote: t({ zh: "角色的主色", en: "The character’s main color" }),
    original: t({ zh: "原色", en: "Original" }),
    originalMark: t({ zh: "原", en: "O" }),
    stickers: t({ zh: "贴纸", en: "Stickers" }),
    stickersNote: insert(
      t({ zh: "已贴 {{n}}/{{max}}", en: "{{n}}/{{max}} placed" })
    ),
    stickersFull: t({
      zh: " · 贴满了，先删掉一张",
      en: " · all full, remove one first",
    }),
    stickersAdd: t({ zh: " · 点一张贴上去", en: " · tap one to add it" }),
    stickerTabs: t({ zh: "贴纸分类", en: "Sticker groups" }),
    placed: t({ zh: "已贴：", en: "On it:" }),
    position: t({ zh: "位置", en: "Spot" }),
    spots: {
      top: t({ zh: "头顶", en: "On top" }),
      tl: t({ zh: "左上", en: "Top left" }),
      tr: t({ zh: "右上", en: "Top right" }),
      face: t({ zh: "脸上", en: "Face" }),
      chest: t({ zh: "胸前", en: "Chest" }),
      bl: t({ zh: "左下", en: "Bottom left" }),
      br: t({ zh: "右下", en: "Bottom right" }),
    },
    size: t({ zh: "大小", en: "Size" }),
    rotate: t({ zh: "旋转", en: "Rotate" }),
    tint: t({ zh: "颜色", en: "Color" }),
    remove: t({ zh: "撕掉这张", en: "Peel it off" }),
  },
} satisfies Dictionary;

export default avatarEditorContent;
