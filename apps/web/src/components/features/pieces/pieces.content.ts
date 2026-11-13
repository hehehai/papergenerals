import { type Dictionary, insert, t } from "intlayer";

/**
 * /pieces 开放的森林套装 (CC BY 4.0; docs/套装与贴纸开发.md §开放的森林套装):
 * the Forest Friends pieces as free SVG files, the license and how to give
 * credit. Keep the license words in step with public/pieces/LICENSE.txt,
 * README.md and the /press 使用说明.
 */
const piecesPage = {
  key: "pieces-page",
  content: {
    meta: {
      title: t({
        zh: "免费棋子素材：森林套装 SVG（CC BY 4.0）",
        en: "Free chess and xiangqi pieces: SVG set (CC BY 4.0)",
      }),
      description: t({
        zh: "纸上谈兵的手绘森林套装，国际象棋和中国象棋棋子都有，免费下载 SVG，按 CC BY 4.0 署名就能用，商用也可以。",
        en: "Hand-drawn Forest Friends pieces for chess and xiangqi (Chinese chess): free SVG files under CC BY 4.0. Use them anywhere, even commercially, with credit.",
      }),
    },
    title: t({
      zh: "免费棋子素材：森林套装",
      en: "Free piece set: Forest Friends",
    }),
    crumbAbout: t({ zh: "关于", en: "About" }),
    lead: t({
      zh: "网站默认的森林套装，现在可以拿去用了：国际象棋 12 个子、中国象棋 14 个子，都是 SVG。做游戏、App、课件、视频、印刷品都行，商用也可以，只要按 CC BY 4.0 署名。",
      en: "The site’s default Forest Friends pieces are yours to use: 12 chess pieces and 14 xiangqi pieces as SVG files. Put them in a game, an app, a worksheet, a video or a print — commercial use is fine too, as long as you give credit under CC BY 4.0.",
    }),
    zip: {
      label: t({ zh: "下载全部棋子（zip）", en: "Download all pieces (zip)" }),
      note: insert(
        t({
          zh: "{{count}} 个 SVG、预览图、许可和说明（{{size}}）",
          en: "{{count}} SVG files, previews, license and readme ({{size}})",
        })
      ),
    },
    toc: {
      pieces: t({ zh: "棋子", en: "The pieces" }),
      files: t({ zh: "文件", en: "The files" }),
      credit: t({ zh: "许可和署名", en: "License and credit" }),
      notCovered: t({ zh: "不在许可里的", en: "What isn’t covered" }),
    },
    groups: {
      chess: t({
        zh: "国际象棋 · 红蓝版（chess/forest）",
        en: "Chess · red and blue (chess/forest)",
      }),
      chessBw: t({
        zh: "国际象棋 · 白黑版（chess/forest-bw）",
        en: "Chess · ivory and ink (chess/forest-bw)",
      }),
      xiangqi: t({
        zh: "中国象棋 · 纯角色（xiangqi/forest）",
        en: "Xiangqi · figures only (xiangqi/forest)",
      }),
      xiangqiHanzi: t({
        zh: "中国象棋 · 带汉字角标（xiangqi/forest-hanzi）",
        en: "Xiangqi · with a character badge (xiangqi/forest-hanzi)",
      }),
    },
    piecesIntro: t({
      zh: "猫头鹰王、孔雀女王、小木车、小象、小马和拿长矛的橡果兵；中国象棋另有蜜蜂卫士和小火炮。点一个棋子可以单独打开它的 SVG。",
      en: "Owl King, Peacock Queen, Wooden Cart, Little Elephant, Pony and the spear-carrying Acorn Soldier; xiangqi adds the Bee Guard and the Little Cannon. Click a piece to open its SVG on its own.",
    }),
    files: [
      t({
        zh: "每个文件都是 45×45 的 SVG，背景透明，放大多少都清楚。能单独打开：不用字体，不嵌图片，没有外部引用，汉字也是画出来的轮廓。",
        en: "Every file is a 45×45 SVG with a transparent background, sharp at any size. Each one opens on its own: no fonts, no embedded pictures, no external references — even the Chinese characters are outlines.",
      }),
      t({
        zh: "国际象棋按 lichess 的习惯命名，**wK.svg** 到 **bP.svg**（w 是浅色一方，b 是深色一方）；中国象棋按 pychess 的习惯命名，**red_king.svg** 到 **black_pawn.svg**，第二方虽然画成蓝色，文件名还是 black。",
        en: "Chess files follow the lichess names, **wK.svg** to **bP.svg** (w is the lighter side, b the darker one). Xiangqi files follow the pychess names, **red_king.svg** to **black_pawn.svg**; the second side is drawn in blue but keeps the usual name, black.",
      }),
      t({
        zh: "zip 里还有每组的预览图、一张 1200×630 的总览、一张 630×500 的封面，以及 LICENSE.txt 和 README.md。",
        en: "The zip also has a preview of each folder, a 1200×630 overview, a 630×500 cover, LICENSE.txt and README.md.",
      }),
    ],
    credit: {
      intro: t({
        zh: "这些 SVG 和预览图采用[知识共享署名 4.0 国际许可协议（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)。可以复制、分享、修改，用于任何用途，包括商用。条件是：署名，附上许可链接，改动过的要说明。",
        en: "These SVG files and previews are licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). You may copy, share and adapt them for any purpose, including commercial use. In return: give credit, link to the license, and say if you changed them.",
      }),
      where: t({
        zh: "署名放在看得到的地方就行，比如关于页、片尾字幕、README 或作品说明里。可以直接复制：",
        en: "Put the credit where people can see it — an about page, the credits, a README or the description of your post. Copy one of these:",
      }),
      textLabel: t({ zh: "纯文字", en: "Plain text" }),
      htmlLabel: t({ zh: "HTML", en: "HTML" }),
      text: t({
        zh: "森林套装棋子 by Paper Generals (papergenerals.com)，CC BY 4.0",
        en: "Forest Friends pieces by Paper Generals (papergenerals.com), CC BY 4.0",
      }),
      changed: t({
        zh: "改了颜色、裁剪或重画过一部分，请写成「改编自森林套装棋子 by Paper Generals (papergenerals.com)，CC BY 4.0」。",
        en: "If you changed colors, cropped them or redrew parts, write “adapted from Forest Friends pieces by Paper Generals (papergenerals.com), CC BY 4.0”.",
      }),
    },
    notCovered: [
      t({
        zh: "开放的只有森林套装的这些 SVG 和预览图。下面这些不在 CC BY 4.0 里：「纸上谈兵」和「Paper Generals」这两个名字和 logo；网站上的其他套装、贴纸、插画和其他美术；网站的代码。",
        en: "Only these Forest Friends SVG files and previews are open. Not covered by CC BY 4.0: the names “Paper Generals” and “纸上谈兵” and our logo; the other piece sets, stickers, doodles and other artwork on the site; the site’s code.",
      }),
      t({
        zh: "署名不代表我们推荐或赞助了你或你的产品，请不要那样写。想用别的套装或美术，或者有别的问题，请写信到 [york@papergenerals.com](mailto:york@papergenerals.com)。",
        en: "Giving credit doesn’t mean we endorse or sponsor you or your product, so please don’t suggest that we do. To use other sets or artwork, or for anything else, email [york@papergenerals.com](mailto:york@papergenerals.com).",
      }),
    ],
    pressLink: t({
      zh: "写介绍要用的简介、logo 和截图在[媒体素材](/press)。",
      en: "Descriptions, the logo and screenshots for writing about us are in the [press kit](/press).",
    }),
  },
} satisfies Dictionary;

export default piecesPage;
