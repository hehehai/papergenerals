import { type Dictionary, t } from "intlayer";
export default {
  key: "workshop-images",
  content: {
    title: t({
      zh: "自己的小剪贴",
      en: "Your cut-outs",
      ja: "マイ切り抜き",
    }),
    add: t({
      zh: "＋ 添加图片",
      en: "+ Add image",
      ja: "＋ 画像を追加",
    }),
    hint: t({
      zh: "裁一裁、擦一擦，再用画笔接着创作。选中图片后可直接拖动；保存后还能回来继续改。",
      en: "Crop, erase, then keep drawing. Select an image to drag it on the canvas; save and come back to edit it later.",
      ja: "切り抜いて消してから、ペンで描き足せます。画像を選ぶとそのままドラッグでき、保存後もいつでも編集できます。",
    }),
    limit: t({
      zh: "最多 6 张图片 · PNG / JPEG / WebP · 每张不超过 10 MB",
      en: "Up to 6 images · PNG / JPEG / WebP · 10 MB per image",
      ja: "最大6枚 · PNG / JPEG / WebP · 1枚10 MBまで",
    }),
    edit: t({
      zh: "裁剪 / 擦除",
      en: "Crop / erase",
      ja: "切り抜き / 消去",
    }),
    remove: t({
      zh: "移除图片",
      en: "Remove image",
      ja: "画像を削除",
    }),
    backward: t({
      zh: "下移一层",
      en: "Move backward",
      ja: "背面へ移動",
    }),
    forward: t({
      zh: "上移一层",
      en: "Move forward",
      ja: "前面へ移動",
    }),
    above: t({
      zh: "覆盖绘画",
      en: "Above drawing",
      ja: "線画の上に重ねる",
    }),
    size: t({ zh: "大小", en: "Size", ja: "サイズ" }),
    rotation: t({ zh: "旋转", en: "Rotation", ja: "回転" }),
    x: t({ zh: "水平位置", en: "Horizontal position", ja: "横位置" }),
    y: t({ zh: "垂直位置", en: "Vertical position", ja: "縦位置" }),
    erase: t({ zh: "擦除", en: "Erase", ja: "消す" }),
    restore: t({ zh: "恢复", en: "Restore", ja: "戻す" }),
    crop: t({ zh: "裁剪", en: "Crop", ja: "切り抜き" }),
    brush: t({ zh: "橡皮大小", en: "Brush size", ja: "消しゴムの大きさ" }),
    zoom: t({ zh: "放大查看", en: "Zoom", ja: "拡大表示" }),
    undo: t({ zh: "撤销", en: "Undo", ja: "元に戻す" }),
    redo: t({ zh: "重做", en: "Redo", ja: "やり直す" }),
    resetCrop: t({
      zh: "还原裁剪",
      en: "Reset crop",
      ja: "切り抜きをリセット",
    }),
    apply: t({
      zh: "放入画布",
      en: "Apply to canvas",
      ja: "キャンバスに配置",
    }),
    cancel: t({ zh: "取消", en: "Cancel", ja: "キャンセル" }),
    loading: t({
      zh: "正在准备图片…",
      en: "Preparing image…",
      ja: "画像を準備しています…",
    }),
    error: t({
      zh: "图片处理失败。请检查网络或重新选择图片，修改尚未丢失。",
      en: "Could not process the image. Check your connection or choose it again. Your edits are still here.",
      ja: "画像を処理できませんでした。通信環境をご確認のうえもう一度お選びください。編集内容は残っています。",
    }),
    invalid: t({
      zh: "请选择 PNG、JPEG 或 WebP，文件不超过 10 MB，尺寸不超过 1600 万像素。",
      en: "Choose a PNG, JPEG or WebP under 10 MB and 16 megapixels.",
      ja: "PNG・JPEG・WebP形式で、10 MB以下・1,600万画素以下の画像をお選びください。",
    }),
    complex: t({
      zh: "这张图的擦除操作已达到上限，请撤销部分操作。",
      en: "This image has reached its edit limit. Undo some edits to continue.",
      ja: "この画像の消去操作が上限に達しました。一部を元に戻してから続けてください。",
    }),
    setComplex: t({
      zh: "整套作品的擦除操作已达到上限，请撤销部分操作。",
      en: "This set has reached its erase-edit limit. Undo some edits to continue.",
      ja: "セット全体の消去操作が上限に達しました。一部を元に戻してから続けてください。",
    }),
    empty: t({
      zh: "裁剪范围里已经没有可见内容，请恢复一些区域。",
      en: "Nothing is visible inside this crop. Restore part of the image.",
      ja: "切り抜き範囲内に表示される部分がありません。一部を元に戻してください。",
    }),
    cropHint: t({
      zh: "拖出要保留的矩形。裁掉的区域以后也能恢复。",
      en: "Drag a rectangle to keep. Cropped areas can be restored later.",
      ja: "残したい範囲をドラッグして囲みます。切り落とした部分もあとから戻せます。",
    }),
    eraseHint: t({
      zh: "透明棋盘格不会出现在棋子上。误擦了就用「恢复」。",
      en: "The checkerboard is transparent. Use Restore to bring back erased areas.",
      ja: "市松模様の透明部分は駒に表示されません。消しすぎたら「戻す」をお使いください。",
    }),
    canvas: t({
      zh: "图片裁剪与擦除画布",
      en: "Image crop and erase canvas",
      ja: "画像の切り抜き・消去キャンバス",
    }),
    finishEditing: t({
      zh: "先点击「放入画布」或「取消」，再切换棋子或模式。",
      en: "Apply or cancel your image edits before switching pieces or modes.",
      ja: "駒やモードを切り替える前に「キャンバスに配置」または「キャンセル」を押してください。",
    }),
    paperOnly: t({
      zh: "图片剪贴使用纸片造型，移动图片请切到装饰。",
      en: "Image cut-outs use the paper style. Switch to Decorate to move images.",
      ja: "画像の切り抜きは紙スタンド風になります。位置を動かすときは「飾り＆セット」に切り替えてください。",
    }),
  },
} satisfies Dictionary;
