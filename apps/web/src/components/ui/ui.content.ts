import { type Dictionary, t } from "intlayer";

/**
 * Words of the shared UI building blocks used on user pages: dialog / sheet
 * close buttons, spinner, carousel, the confirm dialog, the media uploaders
 * and the image preview (feedback screenshots).
 */
const uiContent = {
  key: "ui-common",
  content: {
    close: t({ zh: "关闭", en: "Close" }),
    loading: t({ zh: "加载中", en: "Loading" }),
    /** The full-page loading doodle (dots are drawn after it). */
    pageLoading: t({ zh: "正在削铅笔", en: "Sharpening pencils" }),
    carousel: t({ zh: "轮播", en: "carousel" }),
    slide: t({ zh: "幻灯片", en: "slide" }),
    prevSlide: t({ zh: "上一张", en: "Previous" }),
    nextSlide: t({ zh: "下一张", en: "Next" }),
    confirm: {
      cancel: t({ zh: "取消", en: "Cancel" }),
      ok: t({ zh: "确认", en: "OK" }),
      deleting: t({ zh: "删除中…", en: "Deleting…" }),
      working: t({ zh: "处理中…", en: "Working on it…" }),
    },
    upload: {
      failed: t({ zh: "上传失败", en: "Upload failed" }),
      failedRetry: t({
        zh: "上传失败，请稍后再试",
        en: "Upload failed. Please try again in a bit.",
      }),
      clipboardEmpty: t({
        zh: "剪贴板里没有图片或有效的链接",
        en: "There’s no picture or link on your clipboard",
      }),
      imageUrl: t({ zh: "输入图片链接…", en: "Paste a picture link…" }),
      videoUrl: t({ zh: "输入视频链接…", en: "Paste a video link…" }),
      paste: t({ zh: "粘贴", en: "Paste" }),
      uploadImage: t({ zh: "上传图片", en: "Upload a picture" }),
      uploadVideo: t({ zh: "上传视频", en: "Upload a video" }),
      upload: t({ zh: "上传", en: "Upload" }),
      preview: t({ zh: "预览", en: "Preview" }),
      uploaded: t({ zh: "已上传的图片", en: "Uploaded picture" }),
    },
    media: {
      prev: t({ zh: "上一项", en: "Previous" }),
      next: t({ zh: "下一项", en: "Next" }),
      add: t({ zh: "添加", en: "Add" }),
      remove: t({ zh: "移除", en: "Remove" }),
      removeTitle: t({ zh: "确定移除吗？", en: "Remove this?" }),
      removeDescription: t({
        zh: "这一项将从列表中移除。",
        en: "It will be taken off the list.",
      }),
      empty: t({
        zh: "还没有添加任何内容，点下方按钮添加吧。",
        en: "Nothing here yet — add something with the button below.",
      }),
      emptyGrid: t({ zh: "暂无内容", en: "Nothing here yet" }),
      picture: t({ zh: "图片", en: "Picture" }),
    },
    imagePreview: {
      title: t({ zh: "图片预览", en: "Picture preview" }),
      alt: t({ zh: "预览图片", en: "Preview" }),
      prev: t({ zh: "上一张", en: "Previous" }),
      next: t({ zh: "下一张", en: "Next" }),
      download: t({ zh: "下载图片", en: "Download picture" }),
      downloadShort: t({ zh: "下载", en: "Download" }),
      fullscreen: t({ zh: "切换全屏", en: "Toggle full screen" }),
      fullscreenShort: t({ zh: "全屏", en: "Full screen" }),
    },
  },
} satisfies Dictionary;

export default uiContent;
