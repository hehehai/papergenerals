# SEO 与 GEO：页面 meta、结构化数据、sitemap / robots / llms.txt、校验

> 写于 2026-10-20（P4）。加新页面、改页面文字、改分享图之前先看这里。多语言的网址规则见 [多语言开发.md](多语言开发.md)。

---

## 1. 一张表看全站

网址：**英文不带前缀（`/learn`），中文在 `/zh`（`/zh/learn`）**；旧的 `/en/...` 301 到不带前缀的地址（2026-10 L1 起，规则表见 [多语言开发.md §1](多语言开发.md)）。表里的路径都是不带前缀的写法。

公开页面（可被搜索、在 sitemap 里、中英各一份）都登记在 **`apps/web/src/lib/seo-pages.ts` 的 `SEO_PAGES`**：sitemap、llms-full.txt 和校验脚本都读它。

| 页面                           | 中文标题（`<title>`）                                 | English title                                                | 分享图     | 结构化数据（JSON-LD）                                                                                                          | 服务端渲染的内容                                                                                      |
| ------------------------------ | ----------------------------------------------------- | ------------------------------------------------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `/` · `/zh`                    | 纸上谈兵 · 手绘中国象棋和国际象棋，免费在线玩         | Paper Generals · Hand-drawn chess & xiangqi, free online     | `home`     | Organization、WebSite、**VideoGame**                                                                                           | 整页 + 底部「纸上谈兵是什么？」                                                                       |
| `/ai`                          | 中国象棋、国际象棋人机对战：免费，四档难度 · 纸上谈兵 | Play chess & xiangqi vs the computer, free · Paper Generals  | `ai`       | Organization、WebSite                                                                                                          | 页面摘要（§4）                                                                                        |
| `/learn`                       | 学下棋：象棋和国际象棋新手教程 · 纸上谈兵             | Learn to play chess & xiangqi · Paper Generals               | `learn`    | + **ItemList（两门 Course）**                                                                                                  | 整页 + 「规则一页纸」                                                                                 |
| `/learn/xiangqi`               | 中国象棋新手教程 · 纸上谈兵                           | Learn Xiangqi (Chinese chess) · …                            | `learn`    | + **Course**、BreadcrumbList                                                                                                   | 课程摘要 + 课程内容（§4）                                                                             |
| `/learn/chess`                 | 国际象棋新手教程 · 纸上谈兵                           | Learn chess for beginners · …                                | `learn`    | + **Course**、BreadcrumbList                                                                                                   | 同上                                                                                                  |
| `/workshop`                    | 自己画象棋棋子 · 棋子工坊 · 纸上谈兵                  | Draw your own chess pieces · Piece Workshop · Paper Generals | `workshop` | Organization、WebSite                                                                                                          | 页面摘要（§4）                                                                                        |
| `/faq`                         | 常见问题：免费在线象棋怎么玩 · 纸上谈兵               | FAQ: free chess & xiangqi online for kids · Paper Generals   | `home`     | + **FAQPage**、BreadcrumbList                                                                                                  | 整页（16 个问答）                                                                                     |
| `/about`                       | 关于 · 纸上谈兵                                       | About · Paper Generals                                       | `home`     | Organization、WebSite                                                                                                          | 整页 + 「一眼看懂」+「谁做的、为什么做」（作者、最后更新日期）                                        |
| `/privacy`                     | 隐私政策 · 纸上谈兵                                   | Privacy policy · Paper Generals                              | `home`     | Organization、WebSite                                                                                                          | 整页（最后更新日期）                                                                                  |
| `/terms`                       | 服务条款 · 纸上谈兵                                   | Terms of service · Paper Generals                            | `home`     | Organization、WebSite                                                                                                          | 整页（最后更新日期）                                                                                  |
| `/rules/xiangqi`               | 中国象棋规则：棋盘、七种棋子怎么走、怎么算赢          | Xiangqi rules: board, pieces and how to win                  | `learn`    | + **Article**、BreadcrumbList                                                                                                  | 整页（内容页，见 [内容页开发.md](内容页开发.md)）                                                     |
| `/rules/chess`                 | 国际象棋规则：走法、王车易位、吃过路兵                | Chess rules: moves, castling, en passant                     | `learn`    | + **Article**、BreadcrumbList                                                                                                  | 整页（内容页）                                                                                        |
| `/checkmates/xiangqi`          | 象棋基本杀法 10 招：马后炮、重炮、闷宫                | 10 basic xiangqi checkmates, with puzzles                    | `learn`    | + **Article**、BreadcrumbList                                                                                                  | 整页 + 10 道「试一试」（答案折叠在页面里）                                                            |
| `/xiangqi-vs-chess`            | 中国象棋和国际象棋有什么区别？一张表看懂              | Xiangqi vs chess: the differences                            | `learn`    | + **Article**、BreadcrumbList                                                                                                  | 整页 + 对比表                                                                                         |
| `/games`                       | 国际象棋和中国象棋名局：一步一步看懂                  | Famous chess & xiangqi games for beginners                   | `learn`    | + **CollectionPage**、**ItemList**（每局一个只有 url、name 的 ListItem）、BreadcrumbList                                       | 整页：按「初学可看 / 稍难一点」分组的 9 张名局卡片 + 怎么看名局、棋谱怎么读、七星聚会                 |
| `/games/<棋种>/<slug>`（9 局） | 例：歌剧院对局：莫菲 17 步将死对手（1858）            | e.g. The Opera Game: Morphy's masterpiece (1858)             | `learn`    | + **Article**（about：棋种和棋手）、BreadcrumbList（首页 › 学下棋 › 名局 › 某局）                                              | 整页 + 完整棋谱（`<ol>`，每步 `data-ply`）+ 来源 + 更多名局                                           |
| `/xiangqi-for-kids`            | 少儿象棋入门：孩子怎么学中国象棋                      | Xiangqi for kids: teaching Chinese chess                     | `learn`    | + **Article**、BreadcrumbList                                                                                                  | 整页 + 一道「试一试」（一步杀）                                                                       |
| `/for-parents`                 | 家长指南：陪孩子学下棋，网站安全吗                    | Parents' guide: kids, chess, xiangqi and online safety       | `learn`    | + **Article**、BreadcrumbList                                                                                                  | 整页（安全现状逐条对照代码）+ 「创建房间」截图                                                        |
| `/printables`                  | 免费打印：象棋纸棋盘、棋子、涂色页和证书              | Free printable xiangqi & chess boards, certificates          | `learn`    | + **CollectionPage**、**ItemList**（DigitalDocument × PDF）、BreadcrumbList                                                    | 整页：每份资料的预览图、说明、A4 / Letter 下载链接                                                    |
| `/lunar-new-year`              | 春节和孩子下象棋：家庭和中文学校活动                  | Lunar New Year xiangqi activities for kids and classrooms    | `learn`    | + **Article**、BreadcrumbList                                                                                                  | 整页 + 课堂流程 + 春节版纸象棋的下载链接                                                              |
| `/puzzles`                     | 每日一题：象棋和国际象棋小谜题                        | Daily chess & xiangqi puzzles, free                          | `learn`    | + **LearningResource**、BreadcrumbList                                                                                         | 整页 + 今天两道题（说明、SVG 局面图、折叠答案）；每天换（UTC）                                        |
| `/tactics/chess`               | 国际象棋战术入门：双攻、牵制等 7 招                   | Chess Tactics for Beginners: 7 Tricks to Know                | `learn`    | + **Article**、BreadcrumbList                                                                                                  | 整页 + 7 张图 + 7 道「试一试」（lichess 题，答案折叠）                                                |
| `/tactics/chess/fork`          | 国际象棋双攻是什么意思？马双攻和 5 道练习             | Fork in Chess: Knight Fork & Royal Fork                      | `learn`    | + **Article**、BreadcrumbList（首页 › 学下棋 › 国际象棋战术 › 双攻）                                                           | 整页 + 4 张图 + 5 道「试一试」                                                                        |
| `/openings/chess`              | 国际象棋开局入门：三条原则和意大利开局                | Chess Openings for Beginners: 3 Principles                   | `learn`    | + **Article**、BreadcrumbList                                                                                                  | 整页 + 7 张图 + 两个回放棋盘（意大利开局主线、煎肝攻击）                                              |
| `/rules/chess/<小题>`（4 页）  | 王车易位 / 吃过路兵 / 兵的升变 / 逼和（规则小题）     | Castling / En Passant / Pawn Promotion / Stalemate           | `learn`    | + **Article**、BreadcrumbList（首页 › 学下棋 › 国际象棋规则 › 小题）                                                           | 整页 + 局面图 + 2–3 道「试一试」（升变页还有萨维德拉局面回放）；见 [内容页开发.md](内容页开发.md) §7b |
| `/press`                       | 媒体素材：简介、logo 和截图                           | Press kit: logo, screenshots, descriptions                   | `home`     | + BreadcrumbList（首页 › 关于 › 媒体素材）                                                                                     | 整页：事实、5 段可复制简介、logo、分享图、11 张截图、zip、作者、怎么链接、嵌入代码                    |
| `/pieces`                      | 免费棋子：森林套装（SVG，CC BY）                      | Free chess & xiangqi pieces (SVG, CC BY)                     | `workshop` | + **ImageObject**（页面上显示的总览图；license、acquireLicensePage、creditText）、BreadcrumbList（首页 › 关于 › 免费棋子素材） | 整页：56 个 SVG（四组，含揭棋暗子）、总览图、zip、文件说明、许可和署名（可复制）、不在许可里的        |

第四批 B（2026-11-17，项目 threads/50.md；单独一张表，免得和同批的表格对齐冲突）：

| 页面                               | 标题（中）                           | 标题（英）                                 | 分享图  | 结构化数据                                                           | 正文                                                           |
| ---------------------------------- | ------------------------------------ | ------------------------------------------ | ------- | -------------------------------------------------------------------- | -------------------------------------------------------------- |
| `/tactics/chess/pin`               | 国际象棋牵制（钉住）是什么？5 道练习 | Pin in Chess: Absolute & Relative Pins     | `learn` | + **Article**、BreadcrumbList（首页 › 学下棋 › 国际象棋战术 › 牵制） | 整页 + 4 张图 + 5 道「试一试」+ 快问快答                       |
| `/tactics/chess/skewer`            | 国际象棋串击是什么？和牵制的区别     | Skewer in Chess: How It Differs from a Pin | `learn` | + **Article**、BreadcrumbList（… › 国际象棋战术 › 串击）             | 整页 + 3 张图 + 5 道「试一试」+ 快问快答                       |
| `/tactics/chess/discovered-attack` | 国际象棋闪击和双将：一步出两个威胁   | Discovered Attack, Check & Double Check    | `learn` | + **Article**、BreadcrumbList（… › 国际象棋战术 › 闪击）             | 整页 + 3 张图 + 5 道「试一试」+ 快问快答                       |
| `/endgames/chess/king-and-queen`   | 国际象棋王后杀单王：四步将死，别逼和 | How to Checkmate with King and Queen       | `learn` | + **Article**、BreadcrumbList                                        | 整页 + 7 张图 + 回放 + 3 道「试一试」+ 3 个练习局面 + 快问快答 |

国际象棋的历史（2026-11-18，项目 threads/57.md）：

| 页面                | 标题（中）                           | 标题（英）                                 | 分享图  | 结构化数据                                          | 正文                                                                       |
| ------------------- | ------------------------------------ | ------------------------------------------ | ------- | --------------------------------------------------- | -------------------------------------------------------------------------- |
| `/history-of-chess` | 国际象棋的历史：谁发明的？讲给孩子听 | Who invented chess? Chess history for kids | `learn` | + **Article**、BreadcrumbList（首页 › 学下棋 › 页） | 整页 + 时间轴 + 4 张图 + 1475 年对局回放 + 1 道「试一试」+ 快问快答 + 出处 |

第五批：国际象棋怎么赢（2026-11-23，项目 threads/62.md）：

| 页面                            | 标题（中）                           | 标题（英）                                  | 分享图  | 结构化数据                                          | 正文                                                                                              |
| ------------------------------- | ------------------------------------ | ------------------------------------------- | ------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `/chess-strategy-for-beginners` | 国际象棋怎么赢？新手必知的 10 个技巧 | How to Win at Chess: 10 Beginner Strategies | `learn` | + **Article**、BreadcrumbList（首页 › 学下棋 › 页） | 整页 + 10 条清单 + 可打印的「走棋前想三件事」卡片 + 5 张图 + 4 道「试一试」（1 道防守）+ 快问快答 |

意大利开局（第五批，2026-11-23，项目 threads/63.md）：

| 页面                           | 标题（中）                                 | 标题（英）                               | 分享图  | 结构化数据                                                         | 正文                                                                           |
| ------------------------------ | ------------------------------------------ | ---------------------------------------- | ------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `/openings/chess/italian-game` | 意大利开局走法：新手怎么下，怎么防煎肝攻击 | Italian Game Chess Opening for Beginners | `learn` | + **Article**、BreadcrumbList（首页 › 学下棋 › 国际象棋开局 › 页） | 整页 + 9 张图 + 4 条回放 + 2 道「试一试」防守 + 1 道 lichess 两步杀 + 快问快答 |

象棋开局（第五批，2026-11-23，项目 threads/64.md）：

| 页面                | 标题（中）                       | 标题（英）                                  | 分享图  | 结构化数据                                          | 正文                                                             |
| ------------------- | -------------------------------- | ------------------------------------------- | ------- | --------------------------------------------------- | ---------------------------------------------------------------- |
| `/openings/xiangqi` | 象棋开局入门：口诀、中炮和屏风马 | Xiangqi Openings: Chinese Chess First Moves | `learn` | + **Article**、BreadcrumbList（首页 › 学下棋 › 页） | 整页 + 5 张图 + 2 个回放 + 2 道「试一试」+ 口诀和出处 + 快问快答 |

每个公开页面都有：`<title>`、`description`、`keywords`（百度 / 必应会看）、`robots: index, follow, max-image-preview:large`、canonical（自己）、hreflang `en` / `zh` / `x-default`（= 英文，不带前缀的地址）、Open Graph（`og:title/description/url/type/site_name/locale/locale:alternate`、`og:image` + 宽高 + `alt`）、Twitter 卡片（`summary_large_image`）。所有页面还有 `applicable-device: pc,mobile`（百度）、theme-color、manifest、apple-touch-icon（P3），以及两个图标：`/favicon.svg` 和 `/favicon.ico`（16 / 32 / 48 px，给必应、RSS 阅读器和老浏览器；由 `favicon.svg` 生成：`node scripts/pwa-icons.mjs --favicon`）。

**不进搜索的页面**（`noindex, nofollow`，没有 canonical / hreflang；同时在 `robots.txt` 里 `Disallow`）：房间 `/r/CODE`（分享图 `room`，标题带房间号）、登录注册和账号（`/signin` `/signup` `/forget-password` `/reset-password` `/verify-email` `/account/*` `/feedback`）、`/prices`（隐藏）、404、`/offline`、`/dev/*`、`/panel`。登记在 `NOINDEX_PREFIXES`。

## 2. 写法：页面的 meta

`lib/seo.ts`：

```ts
createPageMeta({
  locale: params.locale,
  title,
  description, // 页面字典的 meta（标题自动加「 · 纸上谈兵」；首页 fullTitle）
  ogAlt, // 分享图的 alt（默认 = 标题）
  og: "learn", // 分享图：home | learn | ai | workshop | room（默认 home）
  url: "/learn", // 不带语言前缀的路径 → canonical / hreflang / og:url
  noIndex: true, // 不进搜索（有 noIndex 时不输出 canonical / hreflang）
});
```

- 文字放在页面字典的 `meta: { title, description, ogAlt }`，SSR 页面在 `loader` 里 `metaOf(await getIntlayerAsync(...))`；`ssr: false` 的页面在 `head` 里静态 `getIntlayer`（两种语言都进路由文件 → 主包，**只放这几行**）。见 [多语言开发.md §4](多语言开发.md)。
- 标题：中文 ≤ 30 字左右、英文 ≤ 60 个字符（含后缀「 · Paper Generals」；校验脚本对中文 > 32 字、英文 > 65 个字符给警告）；描述：中文 50–80 字（> 80 字警告）、英文 120–155 个字符（Google 约在 155–160 处截断，**英文超过 160 个字符校验脚本直接失败**）；**每页不同**（校验脚本会查重复）。写真实的内容，不堆关键词；标题里写这页能干什么（「人机对战」→「中国象棋、国际象棋人机对战」），中文品牌可以写成「纸上谈兵 · 手绘象棋」这样帮助区分成语，但不要每页都堆。
- 首页的 `<h1>` 是品牌字标加一行看得见的小字「免费在线下中国象棋和国际象棋 / Play chess & xiangqi online, free」（`home.content.ts headline`），让 H1 也说明这页是干什么的。
- 根布局（`__root.tsx`）只给默认值，后台 `/panel` 一律 noindex。

## 3. 结构化数据（JSON-LD）

`lib/json-ld.ts` 生成，`schema.org` 词汇；文字都来自页面字典，所以和页面上显示的一致。

| 类型                     | 在哪          | 怎么输出                                     | 内容                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------ | ------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Organization             | 每页          | 根 head                                      | 名字、`description`（`site.summary`，一句话：免费的国际象棋和中国象棋网站，给小朋友和家人）、`disambiguatingDescription`（`site.disambiguation`：和同名手游 Paper Generals: Drawn to War 无关，2026-11 #45）、logo（`/icons/icon-512.png`）、`email` 和 `contactPoint`（ContactPoint，`customer support`，`site.email` york@papergenerals.com，英文 / 中文）、`founder`：**Person**（`site.maker` hehehai，`url` 是关于页的作者一节 `/about#maker`，`email`，`sameAs` 是作者的 GitHub、X `site.authorLinks`）、`sameAs`：网站自己的官方账号 `site.officialLinks`（现在只有 itch.io `https://papergenerals.itch.io/`；作者的个人主页属于 Person，不放这里；以后有官方的 YouTube / B 站 / 小红书等再加）。Organization 中英共用一个，文字用英文 |
| WebSite                  | 每页          | 根 head                                      | 当前语言的站名、网址、`description`（`site.summary` / `summaryZh`）、`disambiguatingDescription`（中英各一句）、语言、publisher                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| VideoGame                | 首页          | `<JsonLd>`（`home-facts.tsx`）               | 描述、类型、平台（Web browser / PWA）、免费 Offer、单人 / 双人、语言、功能列表、受众（字典 `home-page.game`）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ItemList → Course ×2     | `/learn`      | `<JsonLd>`（`learn-rules.tsx`）              | 两门课：名称、描述、学什么（棋子）、免费、在线                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Course + BreadcrumbList  | `/learn/<棋>` | 路由 head（`ssr: false` 页面没有服务端组件） | 课程名、描述、提供者（内联的 Organization：`@type`、`@id`、`name`、`url`，不只写 `@id`）、免费；面包屑 首页 › 学下棋 › 课程                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| FAQPage + BreadcrumbList | `/faq`        | `<JsonLd>`（`faq-view.tsx`）                 | 页面上的全部问答                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

规则：

- **只标页面上看得见的东西**：FAQ 的每个问答都在页面上（校验脚本会对照页面文字检查）；没有评分、评论就不加 `aggregateRating`。
- 页面自己的数据用 `components/shared/json-ld.tsx` 的 `<JsonLd data={...} />` 和页面一起渲染（服务端输出，`<` 已转义）；全站的放在根 head。
- `HowTo` 没有用：Google 已经不展示 HowTo，课程用 `Course` 更准确。
- Google 富媒体结果：**FAQ 和 Course 的富媒体结果 Google 已经大幅收紧，不要指望出现**（FAQ 摘要基本不再给普通网站展示；课程列表至少要 3 门课，我们只有 2 门，「课程信息」这类结果也在逐步下线）。FAQPage、Course 照样保留：搜索引擎和 AI 助手用它们理解页面。面包屑可能展示。VideoGame（属于 SoftwareApplication）没有评分，不会出星级，但会被当作「这是什么」的事实来源。
- 作者 Person 在 Organization.founder 里（每页都有），**内容页的 `Article.author` 是同一个 Person**（同一个 `@id` `https://papergenerals.com/#maker`，内联 name / url / sameAs）。
- **LearningResource**（`/puzzles` 每日一题，`learningResourceSchema`）：页面名、描述、`educationalLevel: beginner`、`learningResourceType`、免费、`about` 两种棋。**不放 Question / Quiz**：题目文字离开局面图答不了，Google 的教育问答标记（要求 `eduQuestionType: Flashcard`）是给抽认卡页的，用了是误用。`SEO_PAGES` 的 `lastmod` 只在说明文字改了时才改（`changefreq: daily`）。
- **CollectionPage + ItemList**（`/printables`，`collectionPageSchema`）：页面名、描述、`dateModified`、`mainEntity` 指向文件列表；列表里每份资料是 `DigitalDocument`（名字、说明、A4 的 PDF 地址、`encodingFormat: application/pdf`、预览图、语言、免费、作者）。PDF 的地址和预览图都在页面上看得见。
- **ItemList**（`/games`，`articleListSchema`）：Google「摘要页」的写法，每局只写 `ListItem` 的 `position`、`url`、`name`；完整的 Article 在每局自己的页面上（11-13 之前这里嵌了只有几个字段的 Article，同一个 `@id` 两处字段不一样，校验工具会警告）。
- **日期**：结构化数据里的 `datePublished` / `dateModified` 都带时区：`SEO_PAGES` 的日期（北京时间的那一天）写成 `2026-11-06T00:00:00+08:00`（`withTimeZone`，`lib/json-ld.ts`）。sitemap 的 `lastmod` 仍只写日期。
- **Article**（内容页，`articleSchema`，`components/features/content/article-layout.tsx` 和页面一起渲染）：headline（= H1）、description（= meta description）、image（页面上的插图 + 分享图）、`datePublished`（`SEO_PAGES` 的 `article.published`）、`dateModified`（= `lastmod`）、author、publisher（内联 Organization + logo）、inLanguage、`about`（Chess / Xiangqi 链维基百科；名局加棋手 Person）、`articleSection`（目录）。Article 没有专门的富媒体结果，作用是帮助实体识别和 AI 引用。不用 Event（那是给将要举行的活动的）、HowTo、FAQPage。

## 4. 只在浏览器渲染的页面：服务端摘要

`/ai`、`/workshop`、`/learn/<棋>` 是 `ssr: false`（3D、本机存档），服务端原来只发一个「正在削铅笔…」。现在这些路由的 `pendingComponent` 是 `components/features/seo/page-intro.tsx`：

- 第一屏照旧是铅笔 loading（位置、大小不变，没有布局偏移）；
- 下面（第一屏以外）是一段**服务端岛**：`<h1>`、一句话介绍、要点 / 课程内容、站内链接。HTML 由 `page-intro-html.ts` 在服务端拼出来（字典 `page-intro`），放在 `dangerouslySetInnerHTML` 里——浏览器水合时不比较 innerHTML，原样保留，页面代码加载完就整个换成真正的页面。`import.meta.env.SSR` 让这段代码和字典**不进浏览器的包**（0 字节、0 请求）。
- 内容要和页面一致（改了页面的功能就改 `page-intro.content.ts`）。
- 站内链接：三类页面都有首页、人机对战、学下棋、棋子工坊、常见问题；`/ai` 另外多 5 个指向内容页（中国象棋规则、国际象棋规则、象棋基本杀法、每日一题、名局；文字和页脚一样），让只读服务端 HTML 的爬虫也能从 /ai 找到内容页。
- 每个摘要有三块：一句话介绍和要点（`points` / `outline`）、**正文 `sections`**（小标题 + 段落，写真实功能，中文 ≥ 300 字、英文同等信息量；2026-10 起的草稿待审阅）、**一张真实截图** `image`（`public/images/intro/<页>-<zh|en>.jpg`，960×600，≤ 200 KB，alt 写明画面内容；来自 `docs/screenshots`，中英各一张）。`sections` 也进 `/llms-full.txt`。

加载占位的字（「正在削铅笔 / Sharpening pencils」、首页棋盘上的「象棋，来吗？/ Chess? Ready!」便签）用 CSS 画（`content: attr(data-label)`），不在 HTML 的文字里：人和读屏照样看得到，不跑 JS 的爬虫拿到的正文更干净。

不要把 `pendingComponent` 加进代码分割（`vite.config.ts` 的 `codeSplittingOptions`）：`ssr: false` 的路由在服务端不加载拆出去的 chunk，摘要会被流式输出到页面最后的隐藏 div 里。

## 5. 可见的「关于 / 玩法 / 规则 / 常见问题」内容（GEO）

给人看、也给搜索引擎和 AI 助手引用的事实，都写在字典里、页面上看得见：

| 内容                                                                                                                                                                | 位置                                                                                                                                                                                                 | 字典                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 纸上谈兵是什么？（4 条：免费不用下载、和朋友或电脑、不会也能学、装到桌面离线玩）                                                                                    | 首页底部                                                                                                                                                                                             | `home-page`（`routes/{-$locale}/(app)/index.content.ts`）        |
| 一眼看懂（名字、能下什么、怎么玩、价格、在哪儿玩、语言、账号、作者、上线时间、适合谁）+ 第四张「跟小老师学」                                                        | 关于页                                                                                                                                                                                               | `about-page`                                                     |
| 谁做的、为什么做（作者 hehehai、上线日期、为谁做、怎么做的、邮箱 / GitHub / X 链接、最后更新日期）                                                                  | 关于页底部                                                                                                                                                                                           | `about-page` `maker`                                             |
| 隐私政策、服务条款（**草稿，法律措辞待用户审阅**）                                                                                                                  | `/privacy`、`/terms`（页脚「关于」一栏、关于页底部）                                                                                                                                                 | `privacy-page`、`terms-page`（`components/features/app/legal/`） |
| 规则一页纸（两种棋的棋盘、每种棋子怎么走、特殊规则、怎么算赢）                                                                                                      | `/learn`                                                                                                                                                                                             | `learn-rules`                                                    |
| 常见问题（4 组 16 问）                                                                                                                                              | `/faq`（页脚「常见问题」、首页、关于页链接）                                                                                                                                                         | `faq-page`                                                       |
| **内容页**：两种棋的规则、象棋基本杀法、两种棋的区别、名局（总览 `/games` 和 9 局：国际象棋 6 局、象棋 3 局）；给家长和老师的少儿入门、家长指南、打印资料、春节专题 | `/rules/*`、`/checkmates/xiangqi`、`/xiangqi-vs-chess`、`/games`、`/games/<棋种>/<slug>`（页脚「学下棋」、`/learn`、首页、人机设置页、常见问题、课程每一步的卡片、规则 / 杀法 / 对比页的「接下来」） | `rules-xiangqi-page` 等，见 [内容页开发.md](内容页开发.md)       |

**「最后更新」日期**：关于页、隐私政策、服务条款顶部 / 底部显示的日期就是 `SEO_PAGES` 里这页的 `lastmod`（`components/shared/last-updated.tsx`），改了文字就改 `lastmod`，页面和 sitemap 一起变。隐私政策里每一句都对应代码现在的做法（收集什么、存在 Cloudflare、Google Analytics、Turnstile、aihubmix、删除账号会删什么）：**改了这些功能就要改隐私政策**。

**写这些文字的规则**：只写网站现在真的能做的事（改功能时一起改）；对小朋友和家长友好、简短；品牌统一写「纸上谈兵」/「Paper Generals」，第一次出现时两种都给（「纸上谈兵（英文名 Paper Generals）」/「Paper Generals (纸上谈兵 in Chinese)」）。数字（19 步 / 20 步、四个难度、AI 润色每天有次数）变了要同步。

## 6. sitemap.xml、robots.txt、llms.txt

| 文件             | 来源                                   | 内容                                                                                                                                                                      |
| ---------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/sitemap.xml`   | `routes/sitemap[.]xml.ts`              | `SEO_PAGES` × 英中（英文 `https://papergenerals.com/learn`，中文 `…/zh/learn`），每条有 `lastmod`、`changefreq`、`priority`、全部 hreflang                                |
| `/robots.txt`    | `public/robots.txt`（静态）            | 全部允许（含 AI 爬虫）；Disallow 房间、账号（不带前缀和 `/zh/` 各一条）、`/prices`、`/offline`、`/404`、`/dev`、`/panel`、`/api/`、`/_serverFn/`、`/media/`；指向 sitemap |
| `/llms.txt`      | `routes/llms[.]txt.ts` → `lib/llms.ts` | [llmstxt.org](https://llmstxt.org) 格式：H1 站名、`>` 一句话、要点、关键页面链接（英文在前，后面是中文一节）、Optional：llms-full.txt、sitemap                            |
| `/llms-full.txt` | `routes/llms-full[.]txt.ts`            | 全部事实：要点、怎么玩、人机 / 工坊 / 两门课程的摘要、两种棋的规则、全部常见问题、**内容页全文**（规则、杀法和题目答案、对比表、名局和完整棋谱）（英文全文 + 中文全文）   |

- **robots.txt 不能挡 `/en/...`**：旧英文地址要让爬虫进得去才看得到 301（校验脚本会查）。
- **lastmod**：页面内容真的变了才改 `SEO_PAGES` 里的日期（只改代码不改）。
- **llms.txt 一个文件放两种语言**：AI 助手只会去网站根目录取 `/llms.txt`（规范里没有按语言的位置），一个文件也保证两种语言的事实同步。英文在前（大部分助手用英文检索），中文一节在后。文字全部来自页面的字典（`home-page`、`about-page`、`faq-page`、`learn-page`、`learn-rules`、`page-intro`，小标题在 `lib/llms.content.ts`），**改页面文字 = 改 llms.txt**，不用单独维护。两个文件都带 `X-Robots-Tag: noindex`（不进搜索结果，AI 照样读）。
- Service Worker 不碰它们（`src/sw/routes.ts` 的 `NETWORK_ONLY_EXACT`：sitemap、robots、llms.txt、llms-full.txt）。分享图 `public/images/og/` 也不预缓存（`plugins/pwa.ts` `SKIP_STATIC`）。

## 7. 分享图

`public/images/og/<home|learn|ai|workshop|room>-<zh|en>.jpg`，1200×630、≤ 150 KB（微信 / WhatsApp 预览要小于 300 KB）。由 `docs/design/og/og-pages.html` 生成，素材从游戏里截，步骤见 [design/og/README.md](design/og/README.md)。旧的双语 `images/og.jpg` 留着给以前分享出去的链接。

## 8. 语义化 HTML

- 每页一个 `<h1>`，标题层级不跳级（页面 → `h2` 区块 → `h3`）；教程页左边的步骤分组是 `h2`（以前是 `h3`、出现在 `h1` 前）。
- landmark：`(app)` 布局有 `header` / `main` / `footer`；全屏的人机、房间页本身是 `<main>`。
- 图片都有 `alt`（装饰性的 `alt=""`；棋子小图 alt 是棋子名）。

## 9. 校验

```bash
NODE_ENV=production pnpm --filter web build
cd apps/web && npx vite preview --port 3044        # 第一次先 apply 本地 D1 迁移（性能.md §1.1）
node scripts/seo-check.mjs                          # 默认 http://localhost:3044；--base <网址>；--json
node scripts/seo-check.mjs --base https://papergenerals.com   # 只读，可以查线上
```

`scripts/seo-check.mjs` 像不跑 JavaScript 的爬虫一样抓页面，检查：

- 每个公开页面 × 英中（英文不带前缀、中文 `/zh`）：200、`<html lang>`、标题 / 描述（有、不重复、长度）、canonical、hreflang、robots、Open Graph / Twitter 全套、分享图存在且是 1200×630 JPEG（< 300 KB）、一个非空 `<h1>`、标题不跳级（警告）、服务端文字够多（中文 ≥ 180 字、英文 ≥ 350 字符）、`<img>` 有 alt；
- JSON-LD：能解析、`@context`、每种类型的必填字段、URL 是绝对 https、Offer 免费、每页该有的类型、FAQ 问答在页面上看得见，并对照 **schema.org 官方词汇表**（第一次运行下载到 `node_modules/.cache/pg-seo/`）检查每个类型和属性存在、属性属于这个类型；
- noindex 页面（房间、登录、404、未知课程…，两种语言）：有 noindex、没有 canonical；
- 地址：带尾斜杠的地址（`/learn/`、`/zh/`）301 到不带斜杠的；公开页的大写地址（`/Rules/Chess`、`/ZH/learn`）301 到小写（`locale-routing.ts`，只对 `SEO_PAGES` 里的页面：房间号 `/r/7K3P` 这类大写有意义的地址不动）；`/prices`（隐藏）是 noindex、没有 canonical；`/learn/<不是棋种>` 返回 404 状态（页面 noindex）；
- 语言重定向：每个公开页的旧地址 `/en/...` → 301 到新地址；中文浏览器打开不带前缀的地址 → 302 `/zh/...`；没有 Accept-Language 的爬虫 → 200 英文；`?watch=1` 这类查询串保留；cookie 优先于浏览器语言；
- sitemap = `SEO_PAGES` × 中英，lastmod、hreflang 对；
- `src/routes/{-$locale}` 下每个路由文件都登记在 `SEO_PAGES` 或 `NOINDEX_PREFIXES` 里（加了页面忘了登记会失败）；
- robots.txt 放行每个公开页和旧的 `/en/...` 地址、挡住每个 noindex 前缀（两种语言）、有 Sitemap 行；
- llms.txt / llms-full.txt：text/plain、`# Paper Generals` 开头、链接到每个公开页面、不链接别的；
- **内容页**（`SEO_PAGES` 里有 `article` 的）：Article（作者 Person、`dateModified` = `lastmod` 那天 `T00:00:00+08:00`；所有 `date*` 都要带时区）+ BreadcrumbList、正文中文 ≥ 1200 字 / 英文 ≥ 5000 字符、插图 `<img src=/images/content/…>` 存在（WebP）且有宽高、链到一门课程和 `/ai`、名局的完整棋谱在 HTML 里（`data-ply` 个数 = `article.plies`）；不存在的内容页（`/rules/go`、`/games/chess/nope`、`/games/xiangqi/nope`）是 404 + noindex；`/games`（`collection.of = "games"`）要链到 `SEO_PAGES` 里的每一局，ItemList 的局数要对。

Lighthouse SEO：本机没装 Lighthouse 时可以 `npx lighthouse <url> --only-categories=seo --chrome-flags="--headless"`（`CHROME_PATH` 指向 Playwright 的 Chromium）。

## 10. 加一个公开页面

内容页（规则、杀法、名局）另有一套数据、插图和检查，先看 [内容页开发.md](内容页开发.md)。

1. 路由 + 页面字典（`meta: { title, description, ogAlt }`），`head` 里 `createPageMeta({ ..., url: "/新页面", og })`；
2. `SEO_PAGES` 加一条（lastmod 写今天）；不公开的加进 `NOINDEX_PREFIXES` 并 `noIndex: true`，在 `public/robots.txt` 加 Disallow（`/新页面` 和 `/zh/新页面` 两条）；
3. 在 `lib/llms.ts` 的 `pageLinks` 里加链接（校验脚本要求 llms.txt 链到每个公开页；llms-full.txt 的页面列表自动来自 `SEO_PAGES`）；
4. 新中文字：`pnpm --filter web fonts`；
5. 构建 + `node scripts/seo-check.mjs`。

## 11. 上线后（需要在各平台后台操作）

- **Google Search Console**：添加网域 `papergenerals.com`（DNS TXT 验证，Cloudflare 里加记录），提交 `https://papergenerals.com/sitemap.xml`；用「网址检查」看首页 `/`、`/zh`、`/learn/chess` 渲染后的 HTML 和结构化数据（「增强功能」里可能出现面包屑；课程、常见问题的富媒体结果 Google 已大幅收紧，不要指望，见 §3）。
- **换成英文默认之后（L1）**：Search Console 里重新提交 sitemap（地址不变，内容换成新网址）；「网址检查」抽查几个旧地址（`/en/learn` 应显示「已重定向」，`/learn/xiangqi` 现在是英文页面）。旧的中文无前缀地址在 Google 里会慢慢换成 `/zh/...`（同一个地址现在是英文页、hreflang 指向 `/zh/...`），几周内搜索结果里的中文标题可能和英文混着出现，正常。百度只收中文：在百度资源平台提交 sitemap 后，可以用「抓取诊断」看 `/zh`。不要在 robots.txt 里挡 `/en/`。
- **Bing Webmaster Tools**：可以直接从 Search Console 导入；提交 sitemap。必应的数据也供 ChatGPT 搜索、Copilot 使用。IndexNow 由我们的 Worker 自己推送（§13），**不要再开 Cloudflare「Crawler Hints」**（两套推送重复，出问题也分不清是谁）。
- **百度搜索资源平台**：添加站点（验证）、提交 sitemap；百度对境外主机抓取较慢，主要靠提交。
- **Cloudflare**：Security → Bots 里确认没有打开「Block AI bots / AI Scrapers and Crawlers」，AI Crawl Control 没有把 GPTBot、ClaudeBot、PerplexityBot 等设为拦截；「Managed robots.txt」保持关闭（否则会改写我们的 robots.txt）。
- 分享卡片预览：微信里发链接看卡片；[opengraph.xyz](https://www.opengraph.xyz/)、X Card Validator、Facebook Sharing Debugger（改了图要在 Facebook 里「重新抓取」）。
- 结构化数据：Google [富媒体搜索结果测试](https://search.google.com/test/rich-results)、[Schema Markup Validator](https://validator.schema.org/)。

## 12. 错误页和状态码

> 2026-11-07（#19）。起因：Google 搜索结果里首页的摘要成了「Something went wrong! Show Error.」——TanStack Router 默认错误组件的英文。

**原因（有证据）**：Googlebot 先抓 HTML，过几分钟到几小时才渲染（执行 JS），渲染时再去要页面引用的 `/assets/*.js|css`。我们每次部署都会把 `/assets/` 整个换成新构建的文件，旧文件名立刻 404。Cloudflare 的请求记录里，Googlebot 渲染器（Nexus 5X 手机 UA）在 11-04 11:39（11:37 抓 `/faq`，11:38:46 新版本部署）和 11-06 10:52 请求的旧分包 `route-*.js`、`(app)-*.js`、`index-*.css`、`getDictionaryAsync-*.js`……全部 404；分包加载失败，路由就落到了默认错误组件（本地把旧 HTML 配新构建能复现：页面只剩 `Something went wrong! Show Error`，标题为空）。

现在的四层处理：

| 层           | 做法                                                                                                                                                                                                                                                                                                                             | 代码                                                                                           |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 旧文件不消失 | 每个构建的 JS / CSS 清单写进 `/build-assets.json`；Worker 在这个构建在线时把它们复制到 R2 的 `build-assets/`（新 isolate 的第一个请求在后台做，cron 每 30 分钟兜底），`/assets/` 下找不到的文件先从 R2 取（`x-pg-archived: 1`，一年 immutable 缓存）。30 天没在线的构建和只被它们用到的文件自动删除。每个构建约 450 个文件、5 MB | `plugins/build-assets.ts`、`src/server/old-assets.ts`、`wrangler.toml` `[assets]` `[triggers]` |
| 还是加载失败 | `vite:preloadError` 和错误页里认出「分包加载失败」，自动刷新一次拿新 HTML（sessionStorage 记一分钟内不重复；没有 sessionStorage 就不刷新，免得循环）                                                                                                                                                                             | `src/lib/stale-build.ts`                                                                       |
| 错误页       | `defaultErrorComponent` 换成手绘风格的中英文错误页（重试 / 回首页）。**不输出 robots meta**（见下文 11-13）。文字写在组件里、组件在主包里：分包加载失败时也能显示                                                                                                                                                                | `components/features/app/layout/error-page.tsx`                                                |
| 状态码       | 服务端出错不能是 200：loader / beforeLoad 抛错 TanStack Start 自己返回 500；组件渲染时抛错（React 把那块 Suspense 标成 `<!--$!-->`、留给浏览器）对爬虫改成 500（爬虫的请求 TanStack 本来就等整页渲染完才回，读正文不影响普通用户的流式输出）。所有 5xx 页面加 `X-Robots-Tag: noindex` 和 `Cache-Control: no-store`               | `src/server.ts`、`src/server/render-failure.ts`                                                |

- 404 不变：未知页面、`/learn/<不是棋种>` 仍是 404 + noindex（noindex 来自路由自己的 `head`：`$.tsx`、`404.tsx`、`$variant.tsx`、隐藏的 `/prices`，不是错误页）。
- **2026-11-13（#29）：客户端出错不能让页面 noindex。** 11-12 Google 渲染 `/games/chess/immortal-game` 时判成 noindex，而服务器给的 HTML 没问题：当时错误页在浏览器里也会插 `<meta name="robots" content="noindex">`，渲染时任何一个客户端错误都会把一个正常页面变成 noindex。现在：
  - 错误页不输出 robots meta。服务端出错仍是 5xx + `X-Robots-Tag: noindex`（够了）；客户端出错只换掉页面内容，不改收录状态。
  - `(app)` 布局的 `beforeLoad` 读登录状态（`getUser()`，走 `/_serverFn`）在浏览器里出任何错（网络、被 robots.txt 挡、5xx、8 秒没回）都按未登录处理，不抛出（`lib/session-load.ts`）；离线时沿用这个标签页上次的账号。服务端照旧抛出（真出错就是 5xx）。Google 渲染器遵守 robots.txt，`/_serverFn`、`/api` 都被挡，所以渲染时这两类请求一定失败，页面必须照样显示。
  - 一个部件出错只影响它自己：内容页交互棋盘（`board-island.tsx`）和首页演示棋盘（`home-view.tsx`）外面包 `WidgetBoundary`（`components/shared/widget-boundary.tsx`），出错时交互棋盘留着服务端画的局面图，演示棋盘那块空着，页面文字不受影响。线上复现过：交互棋盘的分包 `board-island-live-*.js` 加载失败（Google 渲染时常有资源没取到）且没有 sessionStorage 时，immortal-game 整页变成出错页 + noindex；现在页面照常。以后新加的懒加载部件（尤其 3D、Worker、音频）也要包一层。
  - 浏览器没有 IntersectionObserver / ResizeObserver 时装简易替身（`lib/browser-fallbacks.ts`，`router.tsx` 里装；用 `defineProperty`，任何情况下都不抛错）。
  - 检查：`lib/__tests__/session-load.test.ts`；无头 Chrome 模拟（Googlebot UA；禁 WebGL、localStorage / sessionStorage 抛错、去掉 IntersectionObserver / ResizeObserver / requestIdleCallback / AudioContext / Service Worker / Worker；`/api/*`、`/_serverFn/*` 返回 500、被挡或一直不回）看渲染后的 DOM：没有 noindex、没有错误页、H1 和正文在、首页有棋盘。脚本思路见 threads/29。
- **2026-11-27（#68）：客户端出错不能丢掉 `<head>`。** GSC 里 3 个中文页（`/zh/rules/chess/castling`、`/zh/rules/xiangqi/pieces`、`/zh/history-of-xiangqi`，11-20 渲染）成了「重复网页，用户未选定规范网页」，索引记录「没有声明的规范网址」，Google 选的规范网页是 `/zh/puzzles`；服务器给的 HTML 是对的。线上复现：根布局里懒加载的小部件（提示条 `sonner-*.js`、偏好同步 `prefs-sync-session-*.js`）的分包没取到时，错误冒到**根路由**的错误边界，根路由的组件画的是整份 `<html>`，于是 `<head>` 也被换掉：canonical、hreflang、title、description 全没了，每页都只剩同一句「哎呀，这一页没摆好」——Google 把它们当成彼此的重复。有 sessionStorage 时刷新一次后再失败也一样。现在：
  - 根路由分成 `shellComponent: RootShell`（`<html>`、`<head><HeadContent/></head>`、`<body>`、`<Scripts/>`，在错误边界外面）和 `component: RootDocument`（Provider、`<Outlet/>`、各种附加部件，在错误边界里面）。根部出任何错，错误页只换 `<body>` 里的内容，`<head>` 照旧。**RootShell 里只放不会出错的东西**，懒加载、读浏览器状态的都放 RootDocument。
  - 页面正文以外的附加部件一律包 `LazySlot`（`components/shared/widget-boundary.tsx`：错误边界 + Suspense，默认不刷新页面）：根布局的提示条、确认框、PWA 层、偏好同步；PWA 的离线提示 / 安装按钮；页头的账号菜单和手机菜单（失败时留着服务端画的按钮）。新加这类部件也用它，不要用裸 `<Suspense>`（测试 `src/__tests__/page-shell.test.ts` 会查这几个文件）。
  - 3D 棋盘加载 three.js 之前先探一下 WebGL（`game/webgl-support.ts`）：没有就直接 2D，不下载 three.js、不报错（Google 渲染器没有 GPU）。
  - 仍然会出错页的情况：页面自己的路由分包（如 `castling-*.js`）取不到。这时正文换成错误页，但 `<head>` 在（canonical、标题都对）。正常浏览器会自动刷新一次；旧构建的分包由 R2 兜底。
  - 检查：Playwright + Googlebot 手机 UA + `--disable-gpu --disable-webgl --disable-3d-apis`，视口拉到整页高度（WRS 也这样，所有懒加载棋盘都会进视口），再让某个分包失败（`route.abort`），看渲染后的 `link[rel=canonical]`、`title`、`h1`、正文长度。脚本见 threads/68-files/script/sim68.js。
- 浏览器 API 缺失要能降级（爬虫渲染器、隐私模式、内嵌浏览器）：没有 Service Worker（或 `register()` 返回空）、localStorage / sessionStorage 抛错、没有 IndexedDB、没有 `requestIdleCallback`、没有 WebGL、超高视口（1024×9000），首页都要正常显示、棋盘在。用过的检查脚本思路：Playwright + Googlebot UA，`addInitScript` 去掉对应 API，看 `document.body.innerText` 里没有错误页、有棋盘。
- 本地验证：构建 → `vite preview` → `curl -sI` 看状态码；旧 HTML + 新构建：先存一份首页 HTML，改代码重新构建并预览，用 Playwright 把首页换成旧 HTML，旧分包应当从 R2 返回（响应头 `x-pg-archived`）。

**Google Search Console 里确认**：网址检查 → 输入 `https://papergenerals.com/` → 「测试实际网址」→「查看已测试的网页」：截图里有棋盘和标题、HTML 里没有「Something went wrong」、「更多信息」里页面资源没有大片「无法加载」→ 「请求编入索引」。`/zh` 同样做一遍。搜索结果里的摘要要等 Google 重新渲染后才会换（几天到几周）。

## 13. IndexNow（必应、Yandex 等的主动推送）

> 2026-11-11（#21）。[IndexNow](https://www.indexnow.org/documentation) 是必应、Yandex、Seznam、Naver 等共用的协议：网站把新增或改动的网址 POST 给 IndexNow 端点，各家共享（我们先发 `www.bing.com/indexnow`，遇到 429、5xx 或网络错误再换 `api.indexnow.org`：2026-11-11 第一次从 Worker 推送时 api.indexnow.org 回了 429，同样的请求从别处发给必应是 202），比等爬虫快得多。Google 和百度不用它（Google 看 sitemap 和 GSC，百度用资源平台）。

| 项         | 做法                                                                                                                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| key        | `99a1cf9ca4a422fbbc7379d66fa34978`（32 位十六进制）。不是机密：常量 `INDEXNOW_KEY`（`src/server/indexnow.ts`）+ 静态文件 `public/<key>.txt`（内容就是 key），单测和 `seo-check` 保证两处一致 |
| 什么时候推 | Worker 的 cron（`wrangler.toml` `[triggers]`，每 30 分钟，和旧构建归档同一个 cron、互不影响）。部署后最多 30 分钟推出去                                                                      |
| 推什么     | `SEO_PAGES` × 英中的绝对网址（和 sitemap 一样）里**新增的、`lastmod` 变了的**，加上从 `SEO_PAGES` 删掉的（让搜索引擎回来看到 404 / noindex）。第一次全推。没变化就不发请求（只读一次 R2）    |
| 记在哪     | R2 `indexnow/state.json`：上次被接受的 `{网址: lastmod}`、时间、状态码；`indexnow/last-attempt.json`：最近一次尝试（时间、状态码、网址数、成功与否、说明）                                   |
| 开关       | `[vars] INDEXNOW = "1"`，只在生产的顶层配置里（`[env.development.vars]` 没有），所以本地 / 开发环境永远不推                                                                                  |

- **只有 200 / 202 才写 `state.json`**，失败的下一轮重试：网络错误、5xx 下一个 cron 就重试；429（太频繁）等 2 小时；400 / 403（key 不对）/ 422（网址不属于这个域名或 key 不匹配）等 24 小时（不会自己好，要看日志修）。推送前先读一下自己的 `/<key>.txt`，不对就不推（记 `key-file`，1 小时后再试）。
- **所以：页面内容真的改了就改 `lastmod`**（§6）——这既是 sitemap 的 lastmod，也是 IndexNow 推不推的依据。只改代码不改 lastmod，不推（符合 IndexNow「只推真的变了的网址」的要求，乱推会被降低信任）。
- 想强制全部重推：删掉 R2 里的 `indexnow/state.json`（`wrangler r2 object delete papergenerals/indexnow/state.json --remote`），下一个 cron 全推。
- 本地不会推：`vite preview` 不跑 cron。单测（`src/server/__tests__/indexnow.test.ts`）用假的 fetch 和 R2 覆盖：首次全推、只推变化、各状态码的重试和等待、key 文件不对不推、超过 1 万条分批。

**上线后怎么看**：

1. `curl https://papergenerals.com/99a1cf9ca4a422fbbc7379d66fa34978.txt` 返回 key；`seo-check --base https://papergenerals.com` 也会查。
2. Cloudflare 控制台 → Workers → papergenerals → 日志（Observability），筛 `indexnow`：成功是 `indexnow { ok: true, status: 200, submitted: 58 }`（或 202：key 还在验证中，也算成功），失败是 warn。
3. R2 → `papergenerals` → `indexnow/last-attempt.json`。
4. Bing Webmaster Tools → IndexNow：能看到推送的网址和时间（一般几小时到一天后出现）。

## 14. 可嵌入的每日一题（`/embed/puzzle`）

> 2026-11-12（项目 threads/22.md，外链计划见 threads/20.md §7）。给棋社、学校、老师、家长的网站放一个每日一题的小窗口，底部「Daily puzzle by Paper Generals」链回 `/puzzles`。

- 地址：英文 `/embed/puzzle?variant=chess|xiangqi`，中文 `/zh/embed/puzzle?variant=…`（`variant` 不对就是 chess）。路由 `routes/{-$locale}/embed.puzzle.tsx`，组件 `components/features/puzzles/puzzle-embed.tsx`，字典 `puzzle-embed`（小字典；难度、目标、提示和 `puzzles-page` 的重复，改了要两边一起改）。
- 内容：今天这道题（和 `/puzzles` 同一道，`content/puzzles/today.ts`，UTC 0 点换；页面开过 0 点会重新取：获得焦点、重新可见，或者到下一个 UTC 0 点的定时器）、题目说明、服务端画的局面图，然后换成**只有 2D** 的「试一试」棋盘（`BoardIsland` 的 `board="2d"`：没有 3D/2D 开关，不加载 three.js）；走错会说原因、「看答案」按钮、折叠的提示（答案只有「看答案」一个入口；棋盘下第一句只说「点一个棋子…」，`tapOnly`，题目说明已在标题里）。没有「和电脑接着下」那一行（`noAi`，窗口高度有限）。底部两条链接都 `target=_blank`、普通链接（不加 nofollow）：「Daily puzzle by Paper Generals」→ `/puzzles`，「3D board & more ↗」→ `/puzzles#<棋种>`。
- 不在 `(app)` 布局里（没有页头页脚）；根布局对 `/embed` 不加载 Google Analytics、不查登录、不弹安装提示和 toast（`isEmbedPath`）；不写做题记录（不调用 `saveSolve`）；不读写 cookie。
- 语言：按地址，不按浏览器语言和 cookie 跳转，也不写语言 cookie（`locale-routing.ts`）；旧的 `/en/embed/…` 照样 301，但不写 cookie。
- 安全头（`server/security-headers.ts`）：只有 `/embed/puzzle` 和 `/zh/embed/puzzle`（`EMBED_PATH`，整条路径匹配；`/embed/` 下别的地址如 404 不算）的 HTML 页面去掉 `X-Frame-Options`、`frame-ancestors *`，加 `X-Robots-Tag: noindex`。其他页面照旧 `DENY` + `frame-ancestors 'none'`。
- 搜索：`<meta name="robots" content="noindex, follow">`、`X-Robots-Tag: noindex`；`NOINDEX_PREFIXES` 有 `/embed/`；**robots.txt 不挡它**（Google 要求 noindex 页面不能被 robots 屏蔽，否则读不到 noindex，地址被大量 iframe 引用时可能只按网址收录），seo-check 会查 robots 放行；不在 sitemap、llms.txt。Service Worker 不缓存（`sw/routes.ts` NETWORK_ONLY）。
- 推荐尺寸（`lib/embed.ts` `EMBED_SIZE`）：国际象棋 400×640，象棋 400×700（400 宽时英文实测要 626 / 688，留了余量）；`max-width:100%`，手机上窄一点也放得下。复制用的代码由 `embedCode()` 生成：iframe 下面一行纯文字署名 `<p>Daily puzzle by <a href="https://papergenerals.com/puzzles">Paper Generals</a></p>`（中文「每日一题来自<a>纸上谈兵</a>」，链到 `/zh/puzzles`）。**锚文字只用品牌名**，不用关键词（Google 把 widget 里的关键词锚文字当作链接作弊）；前面的字在字典 `puzzles-page` 的 `embed.credit`。`/puzzles` 最后一节「把每日一题放到你的网站」和 `/press` 都用它（`EmbedCode` 组件，带「复制代码」按钮）。
- 体积：打开小窗口下载的东西和 `/puzzles` 的 2D 棋盘一样（React、主包、2D 棋盘和规则代码，不含 three.js），数字见 threads/22.md。
- 检查：`content/__tests__/puzzle-embed.test.ts`（选题、跨日换题、代码）、`security-headers.test.ts`（只有 embed 能被 iframe）、`locale-routing.test.ts`（不跳转、不写 cookie）、`seo-check.mjs`（线上 / 预览：头、noindex、没有 cookie、链接、其他页面仍禁止 iframe；`/puzzles`、`/press` 两种语言的嵌入代码都带署名行）。

## 15. 媒体素材页（`/press`）

> 2026-11-12（项目 threads/22.md，外链计划 threads/20.md §6–7）。所有外联、目录提交、媒体联系都指向这一页。

- 页面：`routes/{-$locale}/(app)/press.tsx` → `components/features/press/press-page.tsx`，字典 `press-page`。入口：页脚「关于」一栏「媒体素材 / Press kit」、关于页底部。`SEO_PAGES` 有它（lastmod 改简介时改），llms.txt「关于」一节有链接。Organization 的 `sameAs` 只放网站自己的账号（`site.officialLinks`，现在是 itch.io）。
- 内容：一眼看懂（事实）、简介（英文约 50 / 150 / 300 词，两种语言的页面都显示，字典里不用 `t()`；中文短 / 长**只在中文页**显示，英文页链到 `/zh/press#about`——英文字典里出现的汉字会进每个英文页都要下载的手写字体 glyphs 子集，见 `scripts/fonts.mjs`）、logo（兵字 SVG、透明 PNG 512 / 1024、带中英文名字的横版 PNG）、分享图（首页 OG 中英）、截图（电脑 8 张 2560×1600、手机 3 张 1170×2532，JPEG；页面上显示 640 宽的 WebP 小图）、作者和联系方式、怎么链接（推荐链接文字 = 品牌名；可复制的 HTML）、每日一题嵌入代码（§14）、使用说明。
- **数字以代码为准**：四个难度、课程 19 / 20 步、九盘名局、八份打印资料（A4 和 US Letter 共 20 个 PDF；printables.json 里中英文证书各算一条，所以是 10 条）、十二套手绘套装、每种棋 400 多道题。改了这些功能就改字典里的简介和事实，再跑一次 `press-kit.mjs`（zip 里的 about-*.txt 来自字典）。
- 文件：`public/press/`（`logo/`：兵字 SVG、PNG 512 / 1024、横版深色字和浅色字 `-light` 各中英；`screenshots/`：JPEG q80 + 640 宽 WebP 小图；`og-<en|zh>.jpg`；`about-<en|zh>.txt`：事实、简介、作者、怎么链接、**使用说明**），由 `apps/web/scripts/press-kit.mjs` 生成（生产构建 + `vite preview`，Playwright 截图，浏览器里编码 JPEG / WebP；`--only logo|shots|zip`、`--shot puzzles,printables` 只做一部分）。**zip 不进 git**：`plugins/press-zip.ts` 在构建时从 `public/press/` 打包成 `/press/paper-generals-press-kit.zip`（同样的文件得到同样的字节），脚本只算它的大小写进 `components/features/press/press-kit.json`（页面显示文件大小用）；seo-check 会查 zip 存在且大小一致。改了图或简介：跑脚本、提交 public/press 和 press-kit.json。截图前设了 2D 画质 / 一次性提示已看过等本机设置，见脚本。

## 16. 免费棋子素材页（`/pieces`）

> 2026-11-13（项目 threads/26.md）。开放的森林套装（CC BY 4.0），细节见 docs/套装与贴纸开发.md §7。

- 页面：`routes/{-$locale}/(app)/pieces.tsx` → `components/features/pieces/pieces-page.tsx`，字典 `pieces-page`。入口：页脚「关于」一栏「免费棋子素材 / Free piece set」、/press 使用说明、工坊套装画廊。
- 结构化数据：lead 下面直接显示的总览图 `overview-1200x630.png` 一个 `ImageObject`，带 `license`（CC BY 4.0）、`acquireLicensePage`（本页）、`creditText`、`creator`（Organization）、`copyrightNotice`（Copyright (c) 2026 hehehai (Paper Generals)）。Google 的图片许可标记要求图在页面上真的显示，所以只标显示出来的这张。
- H1 用 `titleClassName`（ArticleLayout 新参数）加 `word-break:keep-all; overflow-wrap:anywhere; text-wrap:balance`：中文只在标点处断行（手机上是「免费棋子素材：/ 森林套装」），英文两行均衡。
- 文件和 zip：`public/pieces/`（`tools/piece-export/forest-pack.mjs` 生成），zip 由构建生成（`plugins/press-zip.ts`），seo-check 查大小和 `pieces.json` 一致。
