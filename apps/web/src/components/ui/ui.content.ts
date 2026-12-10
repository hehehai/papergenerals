import { type Dictionary, t } from "intlayer";

/**
 * Words of the shared UI building blocks used on user pages: dialog / sheet
 * close buttons, spinner, carousel, the confirm dialog, the media uploaders
 * and the image preview (feedback screenshots).
 */
const uiContent = {
  key: "ui-common",
  content: {
    close: t({ zh: "关闭", en: "Close", ja: "閉じる" }),
    loading: t({ zh: "加载中", en: "Loading", ja: "読み込み中" }),
    /** The full-page loading doodle (dots are drawn after it). */
    pageLoading: t({
      zh: "正在削铅笔",
      en: "Sharpening pencils",
      ja: "えんぴつを削っています",
    }),
    carousel: t({ zh: "轮播", en: "carousel", ja: "カルーセル" }),
    slide: t({ zh: "幻灯片", en: "slide", ja: "スライド" }),
    prevSlide: t({ zh: "上一张", en: "Previous", ja: "前へ" }),
    nextSlide: t({ zh: "下一张", en: "Next", ja: "次へ" }),
    confirm: {
      cancel: t({ zh: "取消", en: "Cancel", ja: "キャンセル" }),
      ok: t({ zh: "确认", en: "OK", ja: "OK" }),
      deleting: t({ zh: "删除中…", en: "Deleting…", ja: "削除中…" }),
      working: t({ zh: "处理中…", en: "Working on it…", ja: "処理中…" }),
    },
    upload: {
      failed: t({
        zh: "上传失败",
        en: "Upload failed",
        ja: "アップロードに失敗しました",
      }),
      failedRetry: t({
        zh: "上传失败，请稍后再试",
        en: "Upload failed. Please try again in a bit.",
        ja: "アップロードに失敗しました。しばらくしてからもう一度お試しください。",
      }),
      clipboardEmpty: t({
        zh: "剪贴板里没有图片或有效的链接",
        en: "There’s no picture or link on your clipboard",
        ja: "クリップボードに画像または有効なリンクがありません",
      }),
      imageUrl: t({
        zh: "输入图片链接…",
        en: "Paste a picture link…",
        ja: "画像 URL を入力…",
      }),
      videoUrl: t({
        zh: "输入视频链接…",
        en: "Paste a video link…",
        ja: "動画 URL を入力…",
      }),
      paste: t({ zh: "粘贴", en: "Paste", ja: "貼り付け" }),
      uploadImage: t({
        zh: "上传图片",
        en: "Upload a picture",
        ja: "画像をアップロード",
      }),
      uploadVideo: t({
        zh: "上传视频",
        en: "Upload a video",
        ja: "動画をアップロード",
      }),
      upload: t({ zh: "上传", en: "Upload", ja: "アップロード" }),
      preview: t({ zh: "预览", en: "Preview", ja: "プレビュー" }),
      uploaded: t({
        zh: "已上传的图片",
        en: "Uploaded picture",
        ja: "アップロード済みの画像",
      }),
    },
    media: {
      prev: t({ zh: "上一项", en: "Previous", ja: "前へ" }),
      next: t({ zh: "下一项", en: "Next", ja: "次へ" }),
      add: t({ zh: "添加", en: "Add", ja: "追加" }),
      remove: t({ zh: "移除", en: "Remove", ja: "削除" }),
      removeTitle: t({
        zh: "确定移除吗？",
        en: "Remove this?",
        ja: "本当に削除しますか？",
      }),
      removeDescription: t({
        zh: "这一项将从列表中移除。",
        en: "It will be taken off the list.",
        ja: "この項目はリストから削除されます。",
      }),
      empty: t({
        zh: "还没有添加任何内容，点下方按钮添加吧。",
        en: "Nothing here yet — add something with the button below.",
        ja: "まだ追加されていません。下のボタンから追加してください。",
      }),
      emptyGrid: t({
        zh: "暂无内容",
        en: "Nothing here yet",
        ja: "まだ項目がありません",
      }),
      picture: t({ zh: "图片", en: "Picture", ja: "画像" }),
    },
    imagePreview: {
      title: t({ zh: "图片预览", en: "Picture preview", ja: "画像プレビュー" }),
      alt: t({ zh: "预览图片", en: "Preview", ja: "プレビュー画像" }),
      prev: t({ zh: "上一张", en: "Previous", ja: "前へ" }),
      next: t({ zh: "下一张", en: "Next", ja: "次へ" }),
      download: t({
        zh: "下载图片",
        en: "Download picture",
        ja: "画像をダウンロード",
      }),
      downloadShort: t({ zh: "下载", en: "Download", ja: "保存" }),
      fullscreen: t({
        zh: "切换全屏",
        en: "Toggle full screen",
        ja: "全画面表示を切り替え",
      }),
      fullscreenShort: t({ zh: "全屏", en: "Full screen", ja: "全画面" }),
    },
  },
} satisfies Dictionary;

export default uiContent;
