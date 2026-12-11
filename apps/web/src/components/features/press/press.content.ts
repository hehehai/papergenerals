import { type Dictionary, insert, t } from "intlayer";

/**
 * /press 媒体素材 (docs/SEO.md §15): descriptions, logo, screenshots, the
 * maker, how to link to us and the puzzle widget. The descriptions are
 * written once in each language and shown on both pages (and copied into
 * the zip by scripts/press-kit.mjs): they are not t() pairs on purpose.
 * Every number here is checked against the code: change them with it
 * (levels, lesson steps, printables, famous games, piece sets).
 */
const pressPage = {
  key: "press-page",
  content: {
    meta: {
      title: t({
        zh: "媒体素材：简介、logo 和截图",
        en: "Press kit: logo, screenshots, descriptions",
        ja: "プレスキット：ロゴ・画面写真・紹介文",
      }),
      description: t({
        zh: "纸上谈兵的媒体素材：50、150、300 词英文简介和中文简介，logo、截图和打包下载，作者和联系方式，推荐的链接写法，还有可以放进你网站的每日一题。",
        en: "Paper Generals press kit: short descriptions, logo files, screenshots and a zip download, plus how to link to us and embed the daily puzzle.",
        ja: "紙の上の将軍のプレスキット。日本語・英語の紹介文、ロゴ、スクリーンショット一式（zip）、制作者連絡先、リンク記載例、毎日パズル埋め込みコードを掲載。",
      }),
      ogAlt: t({
        zh: "纸上谈兵：画在笔记本纸上的中国象棋和国际象棋",
        en: "Paper Generals: chess and xiangqi drawn on notebook paper",
        ja: "紙の上の将軍：ノート用紙に描いた将棋・チェス・シャンチー",
      }),
    },
    title: t({ zh: "媒体素材", en: "Press kit", ja: "プレスキット" }),
    crumbAbout: t({ zh: "关于", en: "About", ja: "サイトについて" }),
    lead: t({
      zh: "写文章、做介绍、收录到网站目录、放进学校或棋社的推荐页？这里有你需要的东西：几种长度的简介、logo、截图和一个打包下载，还有作者的联系方式。写介绍、做收录可以直接用，不用先问我们（见「使用说明」）。",
      en: "Writing about Paper Generals, listing it in a directory, or adding it to a school or club page? Everything you need is here: descriptions in several lengths, the logo, screenshots and a zip of it all, plus how to reach the maker. You're welcome to use them to write about or list Paper Generals — no need to ask first (see “Using these files”).",
      ja: "記事での紹介、Webディレクトリへの掲載、学校やサークルのリンク集などに必要な素材をまとめました。長さ別の紹介文・ロゴ・スクリーンショット一式（zip）と制作者連絡先を掲載しています。紹介・掲載用途であれば事前連絡なしでそのままお使いいただけます（詳しくは「利用ガイドライン」をご覧ください）。",
    }),
    toc: {
      facts: t({ zh: "一眼看懂", en: "At a glance", ja: "基本情報" }),
      about: t({ zh: "简介", en: "Descriptions", ja: "紹介文" }),
      logos: t({
        zh: "logo 和分享图",
        en: "Logo and share image",
        ja: "ロゴとシェア画像",
      }),
      shots: t({ zh: "截图", en: "Screenshots", ja: "スクリーンショット" }),
      maker: t({
        zh: "作者和联系方式",
        en: "Maker and contact",
        ja: "制作者と連絡先",
      }),
      link: t({
        zh: "怎么链接我们",
        en: "How to link to us",
        ja: "リンクの貼り方",
      }),
      embed: t({
        zh: "把每日一题放到你的网站",
        en: "Put the daily puzzle on your site",
        ja: "毎日パズルをサイトに埋め込む",
      }),
      use: t({
        zh: "使用说明",
        en: "Using these files",
        ja: "利用ガイドライン",
      }),
    },
    zip: {
      label: t({
        zh: "下载全部素材（zip）",
        en: "Download everything (zip)",
        ja: "素材一式をダウンロード（zip）",
      }),
      note: insert(
        t({
          zh: "logo、分享图、11 张截图和中英文简介（{{size}}）",
          en: "Logo, share images, 11 screenshots and the descriptions ({{size}})",
          ja: "ロゴ・シェア画像・スクリーンショット11枚・紹介文（{{size}}）",
        })
      ),
    },
    facts: [
      {
        label: t({ zh: "名字", en: "Name", ja: "サービス名" }),
        value: t({
          zh: "纸上谈兵（英文名 Paper Generals）",
          en: "Paper Generals (纸上谈兵 in Chinese)",
          ja: "紙の上の将軍（英語名：Paper Generals／中国語名：纸上谈兵）",
        }),
      },
      {
        label: t({ zh: "网址", en: "Website", ja: "URL" }),
        value: t({
          zh: "https://papergenerals.com/zh（中文）· https://papergenerals.com（英文）",
          en: "https://papergenerals.com (English) · https://papergenerals.com/zh (Chinese)",
          ja: "https://papergenerals.com/ja（日本語）· https://papergenerals.com（英語）· https://papergenerals.com/zh（中国語）",
        }),
      },
      {
        label: t({ zh: "是什么", en: "What it is", ja: "概要" }),
        value: t({
          zh: "在浏览器里下中国象棋和国际象棋的网站，画在笔记本纸上的手绘风格",
          en: "A website for playing chess and xiangqi (Chinese chess) in the browser, with a hand-drawn, notebook-paper look",
          ja: "ノート用紙に手描きしたような雰囲気で、将棋・チェス・シャンチーをブラウザで遊べる無料サイト",
        }),
      },
      {
        label: t({ zh: "能做什么", en: "Features", ja: "主な機能" }),
        value: t({
          zh: "和电脑下（四个难度）、发链接约朋友下、两门新手课程、每日一题、九盘名局、八份打印资料、自己画棋子",
          en: "Play the computer (four levels), or invite a friend with a link; two beginner courses; daily puzzles; nine famous games; eight printables; draw your own pieces",
          ja: "AI対戦（4段階）・リンク共有での友だち対局・入門レッスン・毎日パズル・名局選・無料印刷教材・オリジナル駒が描ける駒アトリエ",
        }),
      },
      {
        label: t({ zh: "价格", en: "Price", ja: "料金" }),
        value: t({
          zh: "免费；只有 AI 润色要登录，每天有次数限制",
          en: "Free; only the AI touch-up needs an account and has a daily limit",
          ja: "無料（駒アトリエのAI仕上げ機能のみログインが必要で、1日の回数制限あり）",
        }),
      },
      {
        label: t({ zh: "平台", en: "Platforms", ja: "対応環境" }),
        value: t({
          zh: "手机、平板、电脑的浏览器，不用下载；可以装到桌面",
          en: "Any browser on phones, tablets and computers, nothing to download; installable",
          ja: "スマホ・タブレット・PCのブラウザ（ダウンロード不要／ホーム画面に追加可能）",
        }),
      },
      {
        label: t({ zh: "语言", en: "Languages", ja: "対応言語" }),
        value: t({
          zh: "中文、英文",
          en: "English and Chinese",
          ja: "日本語・英語・中国語",
        }),
      },
      {
        label: t({ zh: "上线", en: "Online since", ja: "公開日" }),
        value: t({
          zh: "2026 年 10 月 20 日",
          en: "October 20, 2026",
          ja: "2026年10月20日",
        }),
      },
      {
        label: t({ zh: "作者", en: "Made by", ja: "制作" }),
        value: t({
          zh: "独立开发者 hehehai",
          en: "Independent developer hehehai",
          ja: "個人開発者 hehehai（ソースコードは Apache-2.0 でオープンソース公開）",
        }),
      },
    ],
    about: {
      intro: t({
        zh: "中文简介有短的和长的，英文简介有三种长度（按词数）。点「复制」就能拿走。",
        en: "Three lengths, by word count. Press “Copy” to take one.",
        ja: "日本語の紹介文（短・長）と英語の紹介文（3種類）を用意しています。「コピー」からそのままお使いください。",
      }),
      en50: t({
        zh: "英文 · 约 50 词",
        en: "English · about 50 words",
        ja: "英語 · 約50語",
      }),
      en150: t({
        zh: "英文 · 约 150 词",
        en: "English · about 150 words",
        ja: "英語 · 約150語",
      }),
      en300: t({
        zh: "英文 · 约 300 词",
        en: "English · about 300 words",
        ja: "英語 · 約300語",
      }),
      zhShort: t({
        zh: "中文 · 短（约 100 字）",
        en: "Chinese · short (about 100 characters)",
        ja: "中国語 · 短（約100字）",
      }),
      zhLong: t({
        zh: "中文 · 长（约 300 字）",
        en: "Chinese · long (about 300 characters)",
        ja: "中国語 · 長（約300字）",
      }),
      jaShort: t({
        zh: "",
        en: "",
        ja: "日本語 · 短（約130字）",
      }),
      jaLong: t({
        zh: "",
        en: "",
        ja: "日本語 · 長（約330字）",
      }),
    },
    // The descriptions themselves. The English ones are shown on both
    // pages (not t() pairs); the Chinese ones only on the Chinese page (an
    // English dictionary with Chinese text would put those characters into
    // the hand-written fonts every English page loads: scripts/fonts.mjs).
    texts: {
      en50: "Paper Generals is a free website for playing chess and xiangqi (Chinese chess), with boards and pieces that look hand-drawn on notebook paper. Play the computer, or invite a friend with a link; learn with beginner lessons and daily puzzles; print free worksheets; and draw your own pieces. Nothing to download, no sign-up, in English and Chinese.",
      en150:
        "Paper Generals is a free website for playing chess and xiangqi (Chinese chess), with boards and pieces that look hand-drawn on notebook paper. Play the computer, or invite a friend with a link; learn with beginner lessons and daily puzzles; print free worksheets; and draw your own pieces. Nothing to download, no sign-up, in English and Chinese. The computer has four levels, with take-backs and hints. Two step-by-step courses (19 steps for xiangqi, 20 for chess) end with a short game against the computer; win it to get a certificate. There is a new chess puzzle and a new xiangqi puzzle every day, and nine famous games to replay move by move. Eight printables (20 PDFs in A4 and US Letter), from boards to certificates, are free to print at home, at school or at a club. In the Piece Workshop you can draw every piece yourself; an optional AI touch-up needs an account and has a daily limit. Made by independent developer hehehai.",
      en300:
        "Paper Generals is a free website for playing chess and xiangqi (Chinese chess), with boards and pieces that look hand-drawn on notebook paper. Play the computer, or invite a friend with a link; learn with beginner lessons and daily puzzles; print free worksheets; and draw your own pieces. Nothing to download, no sign-up, in English and Chinese. The computer has four levels, with take-backs and hints. Two step-by-step courses (19 steps for xiangqi, 20 for chess) end with a short game against the computer; win it to get a certificate. There is a new chess puzzle and a new xiangqi puzzle every day, and nine famous games to replay move by move. Eight printables (20 PDFs in A4 and US Letter), from boards to certificates, are free to print at home, at school or at a club. In the Piece Workshop you can draw every piece yourself; an optional AI touch-up needs an account and has a daily limit.\n\nIt started from a simple wish: chess and xiangqi that feel as easy as doodling with a friend in a notebook. It is made for children and parents first: it is free, runs in the browser on phones, tablets and computers, and lets you play as a guest. A room link is all a friend needs to join, so a grandparent and a grandchild can play from different cities. Both games sit side by side, in two languages, and you can draw your own pieces or pick one of twelve ready-made hand-drawn sets. The site also installs like an app.\n\nThe pieces, stickers and doodles are drawn in code, stroke by stroke, in a colored-pencil style — no stock images. The computer opponents are engines written for the site, and the 3D board uses Three.js. Paper Generals runs on Cloudflare, is made by independent developer hehehai, and has been online since October 2026.",
      zhShort: t({
        zh: "纸上谈兵（英文名 Paper Generals）是一个免费的手绘风格下棋网站，打开浏览器就能下中国象棋和国际象棋：和电脑下，或者发个链接约朋友下；有新手课程和每日一题，有免费的打印资料，还能自己画棋子。不用下载，不用注册，中英双语。",
        en: "",
        ja: "",
      }),
      zhLong: t({
        zh: "纸上谈兵（英文名 Paper Generals）是一个免费的手绘风格下棋网站，打开浏览器就能下中国象棋和国际象棋：和电脑下，或者发个链接约朋友下；有新手课程和每日一题，有免费的打印资料，还能自己画棋子。不用下载，不用注册，中英双语。电脑有四个难度，可以悔棋、要提示。两门分步课程（象棋 19 步、国际象棋 20 步），学完和电脑赢一盘就发证书。每天各有一道象棋题和国际象棋题，还有九盘名局可以一步一步看。八份打印资料（棋盘和棋子、涂色页、空白棋子模板、证书，共 20 个 PDF，有 A4 和 US Letter 两种尺寸），在家里、学校和棋社都可以免费打印。在棋子工坊里可以把每个棋子都自己画出来，也可以从十二套手绘套装里挑；可选的 AI 润色要登录，每天有次数限制。网站可以像 App 一样装到桌面。棋子、贴纸和涂鸦都是用代码一笔一笔画的彩铅风格，没有用图库；两种棋的电脑对手都是为这个网站写的引擎。作者是独立开发者 hehehai，2026 年 10 月上线。",
        en: "",
        ja: "",
      }),
      jaShort: t({
        zh: "",
        en: "",
        ja: "紙の上の将軍（Paper Generals）は、ノート用紙に手描きしたような雰囲気で将棋・チェス・シャンチーを遊べる無料Webサイトです。AI対戦やリンク共有での友だち対局、入門レッスン、毎日パズル、オリジナル駒を描ける駒アトリエに対応。ダウンロード・登録不要で使えます。",
      }),
      jaLong: t({
        zh: "",
        en: "",
        ja: "紙の上の将軍（Paper Generals）は、ノート用紙に鉛筆で描いたような温かみのある画面で、将棋・チェス・シャンチーを遊べる無料Webサイトです。ダウンロードや登録は不要で、スマホ・タブレット・PCのブラウザからすぐ始められます。4段階のAI対戦（待った・ヒント付き）やルームリンク1つでの友だち対局に加え、将棋・チェス・シャンチーの入門レッスン、毎日パズル、名局選、無料印刷教材を用意。駒アトリエでは自分で駒を描いたり、既製の手描きセットを選んだりできます（AI仕上げ機能のみログイン・1日回数制限あり）。サイト本体は個人開発者 hehehai が AI の支援を活用して設計・検証・制作し、コードは Apache-2.0 で公開しています（2026年10月公開）。",
      }),
    },
    zhElsewhere: t({
      zh: "",
      en: "The Chinese descriptions (short and long) are on the Chinese version of this page, and in the zip.",
      ja: "",
    }),
    zhElsewhereLink: t({ zh: "", en: "Chinese press kit →", ja: "" }),
    logos: {
      intro: t({
        zh: "logo 是一枚手绘的「兵」字纸棋子。透明背景的 PNG 适合放在任何颜色上；SVG 可以随意放大。另有带名字的横版，深色字和浅色字（用在深色背景上）各一版。",
        en: "The logo is a hand-drawn paper piece with the character 兵 (“soldier”). The PNGs have a transparent background; the SVG scales to any size. There are also versions with the name next to it, in dark lettering and in light lettering for dark backgrounds.",
        ja: "ロゴは手描きの「兵」の紙駒マークです。透過PNGはどんな背景色にも馴染み、SVGは自由に拡大できます。ロゴタイプ付きの横版（濃色文字／暗背景用の淡色文字）も用意しています。",
      }),
      mark: t({
        zh: "logo（兵）",
        en: "Logo mark (兵)",
        ja: "ロゴマーク（兵）",
      }),
      wordmarkEn: t({
        zh: "横版 · 英文名",
        en: "With the name · English",
        ja: "横版 · 英語名",
      }),
      wordmarkZh: t({
        zh: "横版 · 中文名",
        en: "With the name · Chinese",
        ja: "横版 · 中国語名",
      }),
      light: t({
        zh: "浅色字，用在深色背景上",
        en: "Light lettering, for dark backgrounds",
        ja: "淡色文字（暗い背景向け）",
      }),
      lightPng: t({
        zh: "PNG（浅色字）",
        en: "PNG (light)",
        ja: "PNG（淡色文字）",
      }),
      og: t({
        zh: "分享图（1200×630）",
        en: "Share image (1200×630)",
        ja: "シェア画像（1200×630）",
      }),
      ogEn: t({ zh: "英文", en: "English", ja: "英語" }),
      ogZh: t({ zh: "中文", en: "Chinese", ja: "中国語" }),
    },
    shots: {
      intro: t({
        zh: "截图来自正式版网站：电脑上 2560×1600，手机上 1170×2532。点小图打开原图。",
        en: "Taken from the site: 2560×1600 on a computer, 1170×2532 on a phone. Click a picture for the full size.",
        ja: "本番サイトの画面写真です（PC：2560×1600、スマホ：1170×2532）。画像をクリックすると原寸で開きます。",
      }),
      desktop: t({ zh: "电脑", en: "Computer", ja: "PC" }),
      mobile: t({ zh: "手机", en: "Phone", ja: "スマートフォン" }),
      items: {
        "home-en": t({
          zh: "首页（英文）：笔记本纸上的棋盘",
          en: "Home page: the board on notebook paper",
          ja: "トップページ（英語）：ノート用紙の盤面",
        }),
        "play-3d": t({
          zh: "和电脑下国际象棋，3D 棋盘",
          en: "Chess against the computer on the 3D board",
          ja: "AIとチェス対局（3D盤）",
        }),
        "play-2d": t({
          zh: "和电脑下中国象棋，2D 棋盘",
          en: "Xiangqi against the computer on the 2D board",
          ja: "AIとシャンチー対局（2D盤）",
        }),
        learn: t({
          zh: "象棋新手课程",
          en: "The xiangqi beginner course",
          ja: "シャンチー入門レッスン",
        }),
        puzzles: t({ zh: "每日一题", en: "Daily puzzles", ja: "毎日パズル" }),
        workshop: t({
          zh: "棋子工坊：自己画棋子",
          en: "The Piece Workshop: draw your own pieces",
          ja: "駒アトリエ：自分で駒を描く",
        }),
        printables: t({
          zh: "免费打印资料",
          en: "Free printables",
          ja: "無料印刷教材",
        }),
        "home-zh": t({
          zh: "中文首页",
          en: "The Chinese home page",
          ja: "中国語トップページ",
        }),
        "m-home": t({
          zh: "手机上的首页",
          en: "Home page on a phone",
          ja: "スマホ版のトップページ",
        }),
        "m-play": t({
          zh: "手机上和电脑下象棋",
          en: "Xiangqi against the computer on a phone",
          ja: "スマホでAIとシャンチー対局",
        }),
        "m-puzzles": t({
          zh: "手机上做每日一题",
          en: "Daily puzzle on a phone",
          ja: "スマホで毎日パズル",
        }),
      },
    },
    maker: {
      text: t({
        zh: "纸上谈兵由独立开发者 hehehai 一个人设计、开发和运营。公开交流可以在 GitHub 或 X 上找他；采访、合作或者想私下聊，请发邮件。",
        en: "Paper Generals is designed, built and run by one independent developer, hehehai. Say hello in public on GitHub or X; for interviews, partnerships or anything private, please email.",
        ja: "紙の上の将軍は個人開発者の hehehai が設計・開発・運営しています（コードや美術描画にはAIの支援を活用し、制作者が監修・検証。ソースコードは GitHub で Apache-2.0 公開）。公開メッセージは GitHub や X へ、取材やご相談はメールでお送りください。",
      }),
      email: t({ zh: "邮箱", en: "Email", ja: "メール" }),
    },
    link: {
      intro: t({
        zh: "愿意链接我们的话，链接文字写名字就好：中文页面写「纸上谈兵」，英文页面写「Paper Generals」。中文读者链到 https://papergenerals.com/zh ，英文读者链到 https://papergenerals.com 。要链到某个具体的页面也可以，比如每日一题、打印资料或者规则页。",
        en: "If you link to us, the name makes the best link text: “Paper Generals” on English pages, “纸上谈兵” on Chinese ones. Link English readers to https://papergenerals.com and Chinese readers to https://papergenerals.com/zh. Linking straight to a page that fits your article is great too: the daily puzzles, the printables or a rules page.",
        ja: "当サイトへリンクいただける場合、リンクテキストはサイト名（「紙の上の将軍」または「Paper Generals」）で十分です。日本語読者向けには https://papergenerals.com/ja 、英語読者向けには https://papergenerals.com へリンクしてください。毎日パズルやルール解説など個別ページへの直リンクも歓迎します。",
      }),
      textLabel: t({
        zh: "推荐的链接文字",
        en: "Suggested link text",
        ja: "おすすめのリンク表記",
      }),
      htmlEn: t({
        zh: "HTML · 英文页面",
        en: "HTML · English pages",
        ja: "HTML · 英語ページ向け",
      }),
      htmlZh: t({
        zh: "HTML · 中文页面",
        en: "HTML · Chinese pages",
        ja: "HTML · 中国語ページ向け",
      }),
      htmlJa: t({
        zh: "",
        en: "",
        ja: "HTML · 日本語ページ向け",
      }),
      htmlLong: t({
        zh: "HTML · 带一句介绍",
        en: "HTML · with a short description",
        ja: "HTML · 一言紹介付き",
      }),
      tagline: t({
        zh: "免费的手绘中国象棋和国际象棋，不用注册",
        en: "free hand-drawn chess and xiangqi, no sign-up",
        ja: "登録不要で遊べる無料の手描き風将棋・チェス・シャンチー",
      }),
    },
    embed: {
      intro: t({
        zh: "棋社、学校、老师和家长的网站可以放一个每日一题小窗口：每天自动换题，读者在你的页面里就能做。下面是代码，说明见[每日一题](/puzzles#embed)页面。",
        en: "Clubs, schools, teachers and parents can add a small daily puzzle box to their own site: it changes by itself every day and readers solve it right on your page. Here is the code; more on the [daily puzzles](/puzzles#embed) page.",
        ja: "学校・将棋部・チェスクラブ・先生や保護者の方のサイトに、毎日自動で問題が切り替わるパズル枠を埋め込めます。下のコードを貼るだけで利用でき、詳細は[毎日パズル](/puzzles#embed)をご覧ください。",
      }),
    },
    use: [
      t({
        zh: "这些简介、logo、分享图和截图，可以用在介绍、报道、评测、网站目录、学校和棋社的推荐页里，不用先问我们。请不要改 logo 的样子和颜色，也不要用它暗示我们推荐或赞助了你或你的产品。这不是开放许可：名字、logo 和画作不能用在商品上，其他用途请先问我们。",
        en: "You may use these descriptions, the logo, the share images and the screenshots to write about, review, list or recommend Paper Generals, without asking first. Please don't change the logo's shape or colors, or use it in a way that suggests we endorse or sponsor you or your product. This isn't an open license: our name, logo and artwork may not be used on products or in other ways without asking.",
        ja: "紹介文・ロゴ・シェア画像・スクリーンショットは、紹介記事・レビュー・ディレクトリ掲載・学校やサークルの推薦ページに事前連絡なしでご利用いただけます。ロゴの形や色の改変、および当サイトによる推奨・後援を示唆する表現はお控えください。名称・ロゴ・一般イラストはオープンライセンス対象外のため、商品化などの用途は事前にご相談ください。",
      }),
      t({
        zh: "唯一的例外是森林套装的棋子：那些 SVG 文件采用 CC BY 4.0，署名就能用，商用和用在商品上都可以（见[免费棋子素材](/pieces)）。名字和 logo 仍然不在许可里。",
        en: "The one exception is the Forest Friends piece set: its SVG files are free under CC BY 4.0, including for commercial use and on products, as long as you give credit (see the [free piece set](/pieces)). Our name and logo are still not included.",
        ja: "例外として「森のなかま」セットの56点のSVG駒素材は CC BY 4.0 で公開しており、クレジット（Paper Generals / hehehai）を表記すれば商用やグッズ利用も可能です（詳しくは[無料駒素材](/pieces)）。また、サイトのソースコードは Apache-2.0 で公開しています。サービス名とロゴは引き続き対象外です。",
      }),
      t({
        zh: "截图可以裁剪和缩放。数字（课程步数、题目数量、打印资料份数）以网站上的为准，素材包会跟着网站更新。",
        en: "Feel free to crop and resize the screenshots. Numbers (lesson steps, puzzles, printables) follow the live site, and this kit is updated with it.",
        ja: "スクリーンショットのトリミングや縮小は自由です。レッスン数やパズル数などの数値は本番サイトの最新表示を正とし、プレスキットも随時更新します。",
      }),
      t({
        zh: "打印资料另有规则：在家里、学校、中文学校和棋社都可以免费打印、复印和分发，但请不要拿去出售（见[打印资料](/printables)）。有别的用途，或者需要更大的图，请写信到 [york@papergenerals.com](mailto:york@papergenerals.com)。",
        en: "The printables have their own terms: free to print, copy and hand out at home, at school or in a club, but please don't sell them (see [printables](/printables)). For any other use, or larger images, email [york@papergenerals.com](mailto:york@papergenerals.com).",
        ja: "印刷教材は家庭・学校・サークルでの無料印刷と配布を許可していますが、販売はご遠慮ください（詳しくは[無料印刷教材](/printables)）。その他の用途や高解像度データが必要な場合は [york@papergenerals.com](mailto:york@papergenerals.com) までお問い合わせください。",
      }),
    ],
  },
} satisfies Dictionary;

export default pressPage;
