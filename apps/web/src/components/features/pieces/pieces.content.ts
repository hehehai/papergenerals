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
        zh: "免费棋子：森林套装（SVG，CC BY）",
        en: "Free chess & xiangqi pieces (SVG, CC BY)",
        ja: "無料駒素材：森のなかま（SVG・CC BY）",
      }),
      description: t({
        zh: "纸上谈兵的彩铅风森林套装，国际象棋和中国象棋棋子都有，免费下载 SVG，按 CC BY 4.0 署名就能用，商用也可以。",
        en: "Colored-pencil Forest Friends pieces for chess and xiangqi (Chinese chess): free SVG files under CC BY 4.0. Use them anywhere, even commercially, with credit.",
        ja: "紙の上の将軍の色鉛筆風「森のなかま」セット。チェスとシャンチーのSVG駒素材56点を無料配布。CC BY 4.0のクレジット表記で商用利用も可能です。",
      }),
    },
    title: t({
      zh: "免费棋子素材：森林套装",
      en: "Free piece set: Forest Friends",
      ja: "無料駒素材：森のなかま",
    }),
    crumbAbout: t({ zh: "关于", en: "About", ja: "サイトについて" }),
    lead: t({
      zh: "网站默认的森林套装，现在免费开放：国际象棋 12 个子、中国象棋 14 个子，各有两种版本，都是 SVG。做游戏、App、课件、视频、印刷品都行，商用也可以，只要按 CC BY 4.0 署名。",
      en: "The site’s default Forest Friends pieces are free for anyone to use: 12 chess pieces and 14 xiangqi pieces, each in two versions, as SVG files. Put them in a game, an app, a worksheet, a video or a print — commercial use is fine too, as long as you give credit under CC BY 4.0.",
      ja: "当サイトの標準セット「森のなかま」を無料公開しています。チェス12種・シャンチー14種（掲棋の裏面駒を含む計56点）をそれぞれ2バージョン、SVG形式で収録。ゲーム・アプリ・教材・動画・印刷物まで、CC BY 4.0 のクレジットを表記すれば商用でも利用できます（AI支援で描画・制作者 hehehai 監修）。",
    }),
    zip: {
      label: t({
        zh: "下载全部棋子（zip）",
        en: "Download all pieces (zip)",
        ja: "すべての駒をダウンロード（zip）",
      }),
      note: insert(
        t({
          zh: "{{count}} 个 SVG、预览图、许可和说明（{{size}}）",
          en: "{{count}} SVG files, previews, license and readme ({{size}})",
          ja: "SVG {{count}}点・プレビュー画像・ライセンス・説明書（{{size}}）",
        })
      ),
    },
    toc: {
      pieces: t({ zh: "棋子", en: "The pieces", ja: "収録されている駒" }),
      files: t({ zh: "文件", en: "The files", ja: "ファイル仕様" }),
      credit: t({
        zh: "许可和署名",
        en: "License and credit",
        ja: "ライセンスとクレジット表記",
      }),
      notCovered: t({
        zh: "不在许可里的",
        en: "What isn’t covered",
        ja: "ライセンス対象外のもの",
      }),
    },
    groups: {
      chess: t({
        zh: "国际象棋 · 红蓝版（chess/forest）",
        en: "Chess · red and blue (chess/forest)",
        ja: "チェス · 赤青版（chess/forest）",
      }),
      chessBw: t({
        zh: "国际象棋 · 白黑版（chess/forest-bw）",
        en: "Chess · ivory and ink (chess/forest-bw)",
        ja: "チェス · 白黒版（chess/forest-bw）",
      }),
      xiangqi: t({
        zh: "中国象棋 · 纯角色（xiangqi/forest）",
        en: "Xiangqi · figures only (xiangqi/forest)",
        ja: "シャンチー · キャラのみ（xiangqi/forest）",
      }),
      xiangqiHanzi: t({
        zh: "中国象棋 · 带汉字角标（xiangqi/forest-hanzi）",
        en: "Xiangqi · with a character badge (xiangqi/forest-hanzi)",
        ja: "シャンチー · 漢字バッジ付き（xiangqi/forest-hanzi）",
      }),
    },
    overviewAlt: t({
      zh: "森林套装：国际象棋和中国象棋的开局摆法，棋子是猫头鹰王、孔雀女王、小木车、小象、小马、橡果兵、蜜蜂卫士和小火炮",
      en: "Forest Friends pieces in the starting positions of chess and xiangqi: Owl King, Peacock Queen, Wooden Cart, Little Elephant, Pony, Acorn Soldier, Bee Guard and Little Cannon",
      ja: "「森のなかま」セットのチェスとシャンチー初期配置：フクロウ王、クジャク女王、木馬車、子ゾウ、子ウマ、ドングリ兵、ミツバチ衛兵、ちび大砲",
    }),
    covered: t({
      zh: "揭棋暗子",
      en: "Face-down Jieqi token",
      ja: "掲棋の裏面駒",
    }),
    /** Alt text of a piece: its character's name and the file. */
    pieceAlt: insert(
      t({
        zh: "{{name}}（{{file}}）",
        en: "{{name}} ({{file}})",
        ja: "{{name}}（{{file}}）",
      })
    ),
    piecesIntro: t({
      zh: "猫头鹰王、孔雀女王、小木车、小象、小马和拿长矛的橡果兵；中国象棋另有蜜蜂卫士、小火炮，和揭棋用的暗子背面（最后一个，叶子纸片）。点一个棋子可以单独打开它的 SVG。",
      en: "Owl King, Peacock Queen, Wooden Cart, Little Elephant, Pony and the spear-carrying Acorn Soldier; xiangqi adds the Bee Guard, the Little Cannon and a face-down token for Jieqi (the last one, with the leaves). Click a piece to open its SVG on its own.",
      ja: "フクロウ王・クジャク女王・木馬車・子ゾウ・子ウマ・槍を持ったドングリ兵に加え、シャンチー用にはミツバチ衛兵・ちび大砲、さらに掲棋（伏せ駒戦）の裏面駒（葉っぱ柄）を用意しています。各駒をクリックすると個別のSVGを開けます。",
    }),
    files: [
      t({
        zh: "每个文件都是 45×45 的 SVG，背景透明，放大多少都清楚。能单独打开：不用字体，不嵌图片，没有外部引用，汉字也是画出来的轮廓。",
        en: "Every file is a 45×45 SVG with a transparent background, sharp at any size. Each one opens on its own: no fonts, no embedded pictures, no external references — even the Chinese characters are outlines.",
        ja: "すべてのファイルは背景透過の 45×45 SVG で、拡大してもくっきり表示されます。フォント・埋め込み画像・外部参照を一切使わず、漢字もパスとして描画しているため単体で開けます。",
      }),
      t({
        zh: "国际象棋按 lichess 的习惯命名，**wK.svg** 到 **bP.svg**（w 是浅色一方，b 是深色一方）；中国象棋按 pychess 的习惯命名，**red_king.svg** 到 **black_pawn.svg**，第二方虽然画成蓝色，文件名还是 black；揭棋暗子是 **red_covered.svg** 和 **black_covered.svg**。",
        en: "Chess files follow the lichess names, **wK.svg** to **bP.svg** (w is the lighter side, b the darker one). Xiangqi files follow the pychess names, **red_king.svg** to **black_pawn.svg**; the second side is drawn in blue but keeps the usual name, black. The face-down Jieqi tokens are **red_covered.svg** and **black_covered.svg**.",
        ja: "チェスは Lichess 準拠の **wK.svg**〜**bP.svg**（w が先手・b が後手）、シャンチーは PyChess 準拠の **red_king.svg**〜**black_pawn.svg**（青色で描かれた後手側も慣例どおり black）で命名しています。掲棋の裏面駒は **red_covered.svg** と **black_covered.svg** です。",
      }),
      t({
        zh: "zip 里还有每组的预览图、一张 1200×630 的总览、一张 630×500 的封面，以及 LICENSE.txt 和 README.md。",
        en: "The zip also has a preview of each folder, a 1200×630 overview, a 630×500 cover, LICENSE.txt and README.md.",
        ja: "zip には各フォルダのプレビュー画像、1200×630 の一覧画像、630×500 のカバー画像、LICENSE.txt、README.md も同梱しています。",
      }),
    ],
    credit: {
      intro: t({
        zh: "这些 SVG 和预览图采用[知识共享 署名 4.0 协议国际版（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)。可以复制、分享、修改，用于任何用途，包括商用。条件是：署名，附上许可链接，改动过的要说明。不能另加条款或技术措施，去限制别人做许可允许的事。文件按现状提供，不作担保。",
        en: "These SVG files and previews are licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). You may copy, share and adapt them for any purpose, including commercial use. In return: give credit, link to the license, and say if you changed them. You can’t add terms or technical measures (such as DRM) that stop others from doing what the license allows. The files come as they are, without warranty.",
        ja: "これらの SVG とプレビュー画像は [クリエイティブ・コモンズ 表示 4.0 国際（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/deed.ja) のもとで配布しています（著作権：hehehai / Paper Generals）。複製・共有・改変・商用利用いずれも自由ですが、クレジット表記・ライセンスへのリンク・改変した旨の明記が必要です。ライセンスで許可された利用を妨げる追加制限や技術的措置（DRM等）はかけられません。素材は現状有姿・無保証で提供されます。",
      }),
      where: t({
        zh: "署名放在看得到的地方就行，比如关于页、片尾字幕、README 或作品说明里。可以直接复制：",
        en: "Put the credit where people can see it — an about page, the credits, a README or the description of your post. Copy one of these:",
        ja: "クレジットは、サイトの概要欄・エンドロール・README・作品説明など分かりやすい場所に載せてください。以下をそのままコピーできます。",
      }),
      textLabel: t({ zh: "纯文字", en: "Plain text", ja: "テキスト" }),
      htmlLabel: t({ zh: "HTML", en: "HTML", ja: "HTML" }),
      text: t({
        zh: "森林套装棋子 by Paper Generals (papergenerals.com/pieces)，CC BY 4.0 – creativecommons.org/licenses/by/4.0/deed.zh-hans",
        en: "Forest Friends pieces by Paper Generals (papergenerals.com/pieces), CC BY 4.0 – creativecommons.org/licenses/by/4.0/",
        ja: "Forest Friends pieces by Paper Generals (papergenerals.com/pieces) / hehehai, CC BY 4.0 – creativecommons.org/licenses/by/4.0/deed.ja",
      }),
      /** The credit as HTML, to copy (links: /pieces and the license). */
      html: t({
        zh: '森林套装棋子 by <a href="https://papergenerals.com/pieces">Paper Generals</a>，采用 <a href="https://creativecommons.org/licenses/by/4.0/deed.zh-hans">CC BY 4.0</a> 许可',
        en: 'Forest Friends pieces by <a href="https://papergenerals.com/pieces">Paper Generals</a> (papergenerals.com), licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>',
        ja: 'Forest Friends pieces by <a href="https://papergenerals.com/pieces">Paper Generals</a> (papergenerals.com), licensed under <a href="https://creativecommons.org/licenses/by/4.0/deed.ja">CC BY 4.0</a>',
      }),
      /** Short credit (structured data creditText). */
      short: t({
        zh: "森林套装棋子 by Paper Generals (papergenerals.com)，CC BY 4.0",
        en: "Forest Friends pieces by Paper Generals (papergenerals.com), CC BY 4.0",
        ja: "Forest Friends pieces by Paper Generals (papergenerals.com), CC BY 4.0",
      }),
      changed: t({
        zh: "改了颜色、裁剪或重画过一部分，请写成「改编自森林套装棋子 by Paper Generals (papergenerals.com/pieces)，CC BY 4.0」。",
        en: "If you changed colors, cropped them or redrew parts, write “adapted from Forest Friends pieces by Paper Generals (papergenerals.com/pieces), CC BY 4.0”.",
        ja: "色の変更やトリミング・一部描き直しを行った場合は、「Adapted from Forest Friends pieces by Paper Generals (papergenerals.com/pieces), CC BY 4.0」のように改変した旨を添えてください。",
      }),
    },
    notCovered: [
      t({
        zh: "开放的只有森林套装的这些 SVG 和预览图。下面这些不在 CC BY 4.0 里：「纸上谈兵」和「Paper Generals」这两个名字和 logo；网站上的其他套装、贴纸、插画和其他美术；网站的代码。",
        en: "Only these Forest Friends SVG files and previews are open. Not covered by CC BY 4.0: the names “Paper Generals” and “纸上谈兵” and our logo; the other piece sets, stickers, doodles and other artwork on the site; the site’s code.",
        ja: "CC BY 4.0 の対象は「森のなかま」の SVG とプレビュー画像のみです。サービス名（「紙の上の将軍」「Paper Generals」「纸上谈兵」）およびロゴ、その他の駒セット・シール・イラストなどの美術素材は対象外です。なお、サイトのソースコードは別途 Apache-2.0 ライセンスでオープンソース公開しています。",
      }),
      t({
        zh: "请不要用署名暗示我们推荐或赞助了你或你的产品。想用别的套装或美术，或者有别的问题，请写信到 [york@papergenerals.com](mailto:york@papergenerals.com)。",
        en: "Giving credit doesn’t mean we endorse or sponsor you or your product, so please don’t suggest that we do. To use other sets or artwork, or for anything else, email [york@papergenerals.com](mailto:york@papergenerals.com).",
        ja: "クレジット表記によって当サイトがあなたの作品や製品を推奨・後援しているかのように見せる表現はお控えください。ほかの駒セットやイラストの利用相談、その他のお問い合わせは [york@papergenerals.com](mailto:york@papergenerals.com) までご連絡ください。",
      }),
    ],
    pressLink: t({
      zh: "写介绍要用的简介、logo 和截图在[媒体素材](/press)。",
      en: "Descriptions, the logo and screenshots for writing about us are in the [press kit](/press).",
      ja: "紹介記事向けの説明文・ロゴ・スクリーンショットは[プレスキット](/press)にまとめています。",
    }),
  },
} satisfies Dictionary;

export default piecesPage;
