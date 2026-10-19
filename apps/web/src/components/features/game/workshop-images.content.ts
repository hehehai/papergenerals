import { type Dictionary, t } from "intlayer";
export default {
  key: "workshop-images",
  content: {
    title: t({ zh: "自己的小剪贴", en: "Your cut-outs" }),
    add: t({ zh: "＋ 添加图片", en: "+ Add image" }),
    hint: t({
      zh: "裁一裁、擦一擦，再用画笔接着创作。选中图片后可直接拖动；保存后还能回来继续改。",
      en: "Crop, erase, then keep drawing. Select an image to drag it on the canvas; save and come back to edit it later.",
    }),
    limit: t({
      zh: "最多 6 张图片 · PNG / JPEG / WebP · 每张不超过 10 MB",
      en: "Up to 6 images · PNG / JPEG / WebP · 10 MB per image",
    }),
    edit: t({ zh: "裁剪 / 擦除", en: "Crop / erase" }),
    remove: t({ zh: "移除图片", en: "Remove image" }),
    backward: t({ zh: "下移一层", en: "Move backward" }),
    forward: t({ zh: "上移一层", en: "Move forward" }),
    above: t({ zh: "覆盖绘画", en: "Above drawing" }),
    size: t({ zh: "大小", en: "Size" }),
    rotation: t({ zh: "旋转", en: "Rotation" }),
    x: t({ zh: "水平位置", en: "Horizontal position" }),
    y: t({ zh: "垂直位置", en: "Vertical position" }),
    erase: t({ zh: "擦除", en: "Erase" }),
    restore: t({ zh: "恢复", en: "Restore" }),
    crop: t({ zh: "裁剪", en: "Crop" }),
    brush: t({ zh: "橡皮大小", en: "Brush size" }),
    zoom: t({ zh: "放大查看", en: "Zoom" }),
    undo: t({ zh: "撤销", en: "Undo" }),
    redo: t({ zh: "重做", en: "Redo" }),
    resetCrop: t({ zh: "还原裁剪", en: "Reset crop" }),
    apply: t({ zh: "放入画布", en: "Apply to canvas" }),
    cancel: t({ zh: "取消", en: "Cancel" }),
    loading: t({ zh: "正在准备图片…", en: "Preparing image…" }),
    error: t({
      zh: "图片处理失败。请检查网络或重新选择图片，修改尚未丢失。",
      en: "Could not process the image. Check your connection or choose it again. Your edits are still here.",
    }),
    invalid: t({
      zh: "请选择 PNG、JPEG 或 WebP，文件不超过 10 MB，尺寸不超过 1600 万像素。",
      en: "Choose a PNG, JPEG or WebP under 10 MB and 16 megapixels.",
    }),
    complex: t({
      zh: "这张图的擦除操作已达到上限，请撤销部分操作。",
      en: "This image has reached its edit limit. Undo some edits to continue.",
    }),
    setComplex: t({
      zh: "整套作品的擦除操作已达到上限，请撤销部分操作。",
      en: "This set has reached its erase-edit limit. Undo some edits to continue.",
    }),
    empty: t({
      zh: "裁剪范围里已经没有可见内容，请恢复一些区域。",
      en: "Nothing is visible inside this crop. Restore part of the image.",
    }),
    cropHint: t({
      zh: "拖出要保留的矩形。裁掉的区域以后也能恢复。",
      en: "Drag a rectangle to keep. Cropped areas can be restored later.",
    }),
    eraseHint: t({
      zh: "透明棋盘格不会出现在棋子上。误擦了就用「恢复」。",
      en: "The checkerboard is transparent. Use Restore to bring back erased areas.",
    }),
    canvas: t({ zh: "图片裁剪与擦除画布", en: "Image crop and erase canvas" }),
    finishEditing: t({
      zh: "先点击「放入画布」或「取消」，再切换棋子或模式。",
      en: "Apply or cancel your image edits before switching pieces or modes.",
    }),
    paperOnly: t({
      zh: "图片剪贴使用纸片造型，移动图片请切到装饰。",
      en: "Image cut-outs use the paper style. Switch to Decorate to move images.",
    }),
  },
} satisfies Dictionary;
