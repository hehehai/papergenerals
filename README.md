# 纸上谈兵 · Paper Generals

> 画在笔记本上的中国象棋和国际象棋 —— 亲手画棋子，发个链接就能和朋友对弈。
>
> Xiangqi and chess, doodled on notebook paper — draw your own pieces and play friends with a link.

![纸上谈兵首页](docs/screenshots/home.jpg)

纸上谈兵是一个手绘风格的 3D 象棋网页游戏，**中国象棋和国际象棋**都能下：棋盘画在方格笔记本上，棋子是彩铅画的卡通角色，以「纸片立牌」的样子站在棋盘上；走子会跳一下、留下虚线墨迹，吃子时棋子被涂掉、飞到场边「睡觉」。玩家可以在「棋子工坊」里画自己的棋子、贴贴纸、用 AI 把线稿润色成插画，然后用自己的一套和朋友对战。

整个应用跑在 **Cloudflare Workers** 上（每个房间一个 Durable Object），按「初期零成本、人多再扩容」设计。

---

## 目录

- [功能](#功能)
- [截图](#截图)
- [原型与设计](#原型与设计)
- [技术栈](#技术栈)
- [架构](#架构)
- [本地开发](#本地开发)
- [环境变量](#环境变量)
- [部署](#部署)
- [目录结构](#目录结构)
- [文档](#文档)

---

## 功能

> 全站中英双语（**英文默认、网址不带前缀，中文走 `/zh`**；中文浏览器自动进 `/zh`，旧的 `/en/...` 链接 301 到新地址；默认棋种是国际象棋）：页面、对局、工坊、提示、错误信息、账号邮件都有两种语言；英文界面里象棋棋子保留汉字。见 [docs/多语言开发.md](docs/多语言开发.md)。

### ♟️ 两种棋

- **中国象棋**和**国际象棋**：建房、人机对战、工坊时选棋种（第一次默认国际象棋，之后记住上次的选择），房间列表、等待页、邀请文案、战绩都标出棋种
- 国际象棋：8×8 方格笔记本棋盘（深色格是铅笔排线，坐标 a–h / 1–8 手写），白方在下、执黑时整页纸转过来；规则用 chess.js（王车易位、吃过路兵、升变、将死 / 逼和、子力不足、三次重复、五十回合），记谱用国际通用的 SAN（Nf3、O-O、exd8=Q+）
- 一套棋子两种棋共用：帅→王、相→象，车 / 马 / 兵不变，每套还有一个只在国际象棋出场的「**后**」（孔雀女王、美人鱼女王、纸杯蛋糕女王、猫女王、巾帼女将、月亮女王、腕龙女王），兵升变成后时变成这套的后；经典棋子是纸片圆片上的手绘剪影，白方空心、黑方实心
- 走子动画：王车易位时王和车一起跳、吃过路兵时旁边那格的兵被涂掉、升变时兵跳起来转一圈变成新棋子；被将军的王脚下画红圈；兵到底线弹出小面板选 后 / 车 / 象 / 马
- 界面按棋种叫「红方 / 黑方」或「白方 / 黑方」；开发约定见 [docs/棋种开发.md](docs/棋种开发.md)

### 🎲 两人对局

- **三种方式凑一局**：分享房间链接 / 二维码、输入房间号、首页的「**房间列表 · 等人来下**」一键加入（建房时默认公开，可关闭）
- **3D 笔记本棋盘**：Three.js 渲染，线条会轻微「抖动」像逐帧手绘；可拖动旋转视角，手机竖屏自动适配
- **首页演示棋盘**：国际象棋和中国象棋轮流演示（先演示国际象棋），换棋种时纸页翻过去（同一个 3D 场景，不重建），点棋盘下方的「中国象棋 / 国际象棋」也能切换；「减少动态效果」时不自动切换
- **完整象棋规则**：蹩马腿、塞象眼、炮架、飞将、将死 / 困毙、长将判负、三次重复判和、六十回合无吃子判和；中文界面中文记谱（炮二平五、马8进7…），英文界面 WXF 记谱（C2.5、H8+7…）
- **对局功能**：计时（5+3 / 10+5 / 15+10 / 不限时）、求和、认输、再来一局（自动交换红黑）、聊天和快捷短语（只发编号，双方各按自己的语言显示）、观战、掉线 90 秒内可重连
- **服务器权威**：每一步都在服务端用同一份规则校验，防作弊
- **兼容模式**：网络不支持 WebSocket 时自动改为 HTTP 轮询，照常下棋
- **战绩**：登录后记录胜 / 负 / 和与最近对局；游客无需注册也能玩

### 🤖 人机对战

- 自研引擎（MIT，非 GPL；中国象棋、国际象棋各一个，国际象棋不用 Stockfish），四档难度：新手 / 普通 / 高手 / 大师
- 在浏览器的 Web Worker 里计算，**不占服务器资源**；支持提示、悔棋、刷新续玩
- 进入时先选棋种；两种棋各存一盘没下完的棋，设置页顶部「继续上一盘」一键回去；对局中「新的一局」可以重新开始、换成另一种棋（或回到那盘）、改设置、结束这一盘

### 🎓 新手教程（学下棋）

- 「学下棋」（`/learn`）：两位小老师**豆豆和米粒**一步一步教**中国象棋和国际象棋**。中国象棋 19 步：认识棋盘、楚河汉界、红先黑后 → 帅 / 仕 / 相 / 马 / 车 / 炮 / 兵（九宫、田字、塞象眼、马走日、蹩马腿、炮架、过河横走）→ 将军、谁在将军、应将的三种办法、将帅不能见面、将死、困毙 → 三道一步杀（车、马后炮、双车）→ **毕业实战**（车马对士将，和很弱的教学电脑下到将死，可以提示、悔棋），赢了发手绘**毕业证书**（可以改名字、保存图片）
- 国际象棋 20 步：棋盘与摆子（浅色格在右下角、后站同色格、白先）→ 王 / 车 / 象 / 后 / 马 / 兵（王不能走进被攻击的格子、象永远同色格、马能跳、兵第一步两格、斜着吃）→ **王车易位**（先把挡路的象走开再易位；黑象盯着的那边不能易位）、**吃过路兵**（黑兵刚走两格就吃）、**升变**（弹出选子面板）→ 将军、应将三种办法、将死、**逼和是和棋**（和中国象棋困毙算输对比）→ 三道一步杀（底线杀、王和后、闷杀；走成逼和会被拦下说明）→ 毕业实战（后 + 车对单王），证书写国际象棋
- 左边步骤列表（分组、打勾、任意一步都能跳过去）+ 步骤卡片，右边是同一个 3D 手绘棋盘：高亮会一明一暗的目标点、拐弯的马步箭头、圈、叉、九宫 / 河界排线；练习必须真的走对，走错了小老师会温柔地说为什么（「蹩马腿啦！」「炮吃子要隔一个子」「帅和将会见面」），对方按剧本应着；测验点选项或点棋盘作答
- **每一句都有童声配音**（Edge TTS 离线生成：中文云夏 + 晓伊，英文 Ana + Maisie，两位小老师轮流讲），字幕跟着声音标出读到哪里；第一次点一下开始，之后每一步自动读（可以关），切步时停下；音量是声音设置里的「教程配音」，全站静音时也不读。音频放在 R2（`/media/tutorial/...`，文件名带文案哈希、长缓存）
- 手机上棋盘在上、卡片在下（可以收起），步骤列表在抽屉里；进度存在本机（每种棋分开），`?step=` 定位到某一步，刷新回到这一步；入口：页头「学下棋」、手机菜单、首页、人机设置页「不会下？先学规则」（跟着选中的棋种），人机没赢时结算页「去新手课学一学」
- 配音读法可以单独覆盖（字幕不变，只改送给 TTS 的字，如象棋「车」读 jū），现在都关着，见 [docs/教程开发.md §4.6](docs/教程开发.md)
- 开发说明（加一步、改文案并重新生成配音、上传到线上 R2）见 [docs/教程开发.md](docs/教程开发.md)

### 🎨 棋子工坊

- **两种棋一套棋子**：工坊顶部选「中国象棋 / 国际象棋」（记住选择），棋子列表按棋种显示——中国象棋 7 种（帅仕相马车炮兵），国际象棋 6 种（王后车象马兵）；王车马象兵和帅车马相兵是同一份设计，只画一次。底座、提示、3D 预览、「白方看看 / 黑方看看」、套装卡片都跟着棋种走
- **森林套装**（默认棋子）：猫头鹰帅、蜜蜂仕、小象、小马、小木车、小火炮、橡果兵和孔雀女王（后），红方朱红 / 黑方圆珠笔蓝
- **套装画廊**：7 套内置角色按主题分组（每套 8 个角色，含国际象棋的后），每种棋子还能单独混搭别的套装的角色；新增套装见 [docs/套装与贴纸开发.md](docs/套装与贴纸开发.md)
  - 动物：森林套装、**海洋派对**（章鱼船长、海马、横走的螃蟹、拿三叉戟的美人鱼女王…）、**喵喵军团**（猫大王、纸箱车猫、毛线球猫、穿礼服的猫女王…）、**恐龙乐园**（霸王龙、甲龙、恐龙蛋宝宝、戴珍珠项链的腕龙女王…）
  - 美食：**甜品铺**（草莓蛋糕国王、姜饼小马、爆米花机、拿棒棒糖权杖的纸杯蛋糕女王…）
  - 奇幻：**太空探险**（外星大王、火箭、飞碟、小机器人、拿星星魔杖的月亮女王…）
  - 古风：**古风小将**（Q 版大将军、羽扇谋士、乌纱帽文官、投石机、插翎子的巾帼女将…）
  - 另有线条套装（会转的 3D 线条，也有一个后）和经典棋子
  - 以前保存的套装没有后：用了内置角色的套装自动补上同一套的后，自己画的 / AI 的套装在国际象棋里用经典的后，去工坊画一个就有了
- **自己画棋子**：随手画线稿，默认「剪」成带白边的纸片立在棋子上，和内置角色一个样子；也可以换成会转的 3D 彩铅「铁丝」。底座永远保留棋子标记（中国象棋是汉字，国际象棋是棋子剪影），对手一眼认得是什么棋
- **装饰**：50+ 张手绘贴纸，分头饰 / 脸部 / 配饰 / 自然 / 节日 / 特效六类；「一键装扮」11 个主题（绅士、花园、春节、圣诞、生日派对、海盗、万圣节、中秋、酷酷、学霸、萌萌）给整套棋子（含后）一起换装，可选待机动画（呼吸 / 摇摆 / 跳跳）和吃子动画（墨迹涂掉 / 纸团飞走 / 橡皮擦除）
- **AI 线稿润色**：把线稿交给 aihubmix 上的 doubao-seedream-5.0-flash 重画成彩铅 / 蜡笔 / 钢笔淡彩卡通插画（1024² JPEG，约 10–20 秒），浏览器自动抠图做成纸片立牌；一次润色同时画红方、黑方两张（同一份线稿，阵营色笔画分别用朱红和蓝色，自定义颜色不变），棋盘上按棋子阵营取对应的一张（旧的单图设计两方共用那一张）；每人每天 3 次（北京时间，一次润色算 1 次），同一时间只能有一次在画，全站每日上限 `AI_DAILY_GLOBAL_CAP` 按图片张数计（一次润色 = 2 张）控制费用
- 套装保存到账号，对局时**对手能看到你画的棋子**；也可以切换「只看经典棋子」

### 🔊 声音

- 轻快可爱的音效：选子、落子（木头 + 纸面轻敲，在棋子落地那一刻响）、吃子（铅笔涂掉 + 纸片沙沙）、将军、胜 / 负 / 和小乐句、对手入座、聊天「啵」、自己最后 10 秒读秒
- **棋子语音**：每种棋子走动时有自己的小叫声（猫头鹰帅「呼呼」、蜜蜂仕「嗡嗡」、小象「嘟」、小马哒哒、小车咕噜噜、炮「嘭·啵」、兵「嘿！」），红黑音高略有不同；工坊里可给每个棋子换成弹簧 / 木鱼 / 口哨 / 小鼓 / 啵啵 / 铃铛 / 喵 / 叮咚 / 小锣 / 战鼓 / 哔哔 / 嗷呜 / 静音，选整套时自动换上该套的推荐叫声，随套装一起发给对手
- **背景音乐**：浏览器里实时合成的卡林巴琴小调，只在下棋时播放（首页、等人、结算时不放），默认音量 25%
- 对局右上角 🔊 和「账号 · 设置」里可以一键静音、分别调节 音效 / 棋子语音 / 背景音乐，或「棋子用经典声音」（不听对手自定义的叫声）；设置只存在本机
- 音频文件全部是 Kenney 的 **CC0** 素材（共约 51 KB，打开声音后才下载），其余声音用 Web Audio 合成，来源见 [docs/音频授权.md](docs/音频授权.md)

### 🔐 账号与后台

- 邮箱验证码 / 邮箱链接 / 密码 / Google / GitHub 登录，注册、登录、发验证码 / 登录链接 / 重置密码邮件都有 Cloudflare Turnstile 人机验证（平时不可见，Cloudflare 觉得可疑时才要点一下；Google / GitHub 登录不经过它）
- 个人资料、账号安全、意见反馈
- **手绘组合头像**：12 个角色 × 6 种表情 × 6 种背景 × 6 种配色（共 30 个程序绘制的元素，和棋子同一套彩铅纸片画风）+ 最多 3 张贴纸，组合出大量不同的头像；注册时随机送一个，「账号 · 头像」或用户菜单「换头像」里随时改（大预览一打开就画好，手机上往下选贴纸时顶部吸着一个小预览）；游客和老账号按 id 算出一个固定头像（刷新不变），人机对战的电脑是小机器人。页头、账号页、首页房间列表、房间座位、对局卡片和结算页都显示它，**对手能看到你的头像**；用户端不显示 Google / GitHub 照片
- 管理后台：用户统计、用户管理（封禁 / 角色）、反馈处理
- **付费会员默认隐藏**：会员 / 订阅 / 价格页（Polar 支付）的代码还在，但 `packages/common/src/site.ts` 的 `billingEnabled` 为 `false` 时用户端看不到任何入口，`/prices`、`/account/subscription` 显示 404；后台仍显示订阅信息。重新打开见 [部署指南 · 付费会员](docs/部署指南.md#410-付费会员默认隐藏)

---

## 截图

| 首页                                            | 创建房间 · 分享邀请                                 |
| ----------------------------------------------- | --------------------------------------------------- |
| ![首页](docs/screenshots/home.jpg)              | ![创建房间](docs/screenshots/room-waiting.jpg)      |
| **对局中**                                      | **结算**                                            |
| ![对局](docs/screenshots/room-ingame.jpg)       | ![结算](docs/screenshots/room-result.jpg)           |
| **棋子工坊 · 绘制**                             | **棋子工坊 · 装饰 & 套装**                          |
| ![工坊绘制](docs/screenshots/workshop-draw.jpg) | ![工坊装饰](docs/screenshots/workshop-decorate.jpg) |
| **人机对战**                                    | **登录**                                            |
| ![人机对战](docs/screenshots/ai-setup.jpg)      | ![登录](docs/screenshots/signin.jpg)                |

**国际象棋**（开局 · 经典棋子 · 升变选子 · 将死结算 · 各套的后 · 工坊；更多见 [docs/screenshots/chess/](docs/screenshots/chess/)）

| 开局（角色棋子，白方是海洋派对、黑方是森林套装）                      | 开局（经典棋子）                                                    |
| --------------------------------------------------------------------- | ------------------------------------------------------------------- |
| ![国际象棋开局](docs/screenshots/chess/p6-open-ocean-oldset-d-zh.jpg) | ![经典棋子](docs/screenshots/chess/open-classic-d-zh.jpg)           |
| **甜品铺的后（纸杯蛋糕女王）**                                        | **兵升变成后（变成这套的后）**                                      |
| ![甜品铺](docs/screenshots/chess/p6-open-sweets-d-zh.jpg)             | ![升变](docs/screenshots/chess/p6-promoted-queen-sweets-d-zh.jpg)   |
| **升变选子**                                                          | **将死结算（后站在王旁边）**                                        |
| ![升变选子](docs/screenshots/chess/promo-picker-d-zh.jpg)             | ![将死](docs/screenshots/chess/p6-result-queen-d-zh.jpg)            |
| **棋子工坊 · 国际象棋（画后）**                                       | **棋子工坊 · 国际象棋套装（6 种棋子）**                             |
| ![工坊画后](docs/screenshots/chess/p6-workshop-chess-queen-d-zh.jpg)  | ![工坊套装](docs/screenshots/chess/p6-workshop-chess-sets-d-zh.jpg) |
| **建房选棋种**                                                        | **人机设置（王和后）**                                              |
| ![建房](docs/screenshots/chess/create-room-d-zh.jpg)                  | ![人机设置](docs/screenshots/chess/p6-ai-setup-d-zh.jpg)            |
| **人机 · 继续上一盘（两种棋各一盘）**                                 | **对局中「新的一局」**                                              |
| ![继续上一盘](docs/screenshots/chess/p8-setup-two-d-zh.jpg)           | ![新的一局](docs/screenshots/chess/p8-new-game-panel-d-zh.jpg)      |

**每套的后**（`/dev/sets?only=queens`，两边是同套的王）

![每套的后](docs/screenshots/chess/p6-sets-queens-d-zh.jpg)

**AI 润色一个后**（真实调用：红方、黑方两张）

![AI 润色的后](docs/screenshots/chess/p6-ai-queen-real-pair.jpg)

**新手教程**（更多见 [docs/screenshots/learn/](docs/screenshots/learn/)）

| 练习：走错了小老师说为什么                                    | 毕业证书                                                        |
| ------------------------------------------------------------- | --------------------------------------------------------------- |
| ![蹩马腿](docs/screenshots/learn/practice-wrong-d-zh.jpg)     | ![毕业证书](docs/screenshots/learn/certificate-d-zh.jpg)        |
| **配音中（字幕跟着走）**                                      | **手机 · English**                                              |
| ![配音](docs/screenshots/learn/speaking-d-zh.jpg)             | ![手机](docs/screenshots/learn/practice-wrong-m-en.jpg)         |
| **国际象棋：王车易位**                                        | **国际象棋：升变选子**                                          |
| ![王车易位](docs/screenshots/learn/chess-castling-d-zh.jpg)   | ![升变](docs/screenshots/learn/chess-promotion-picker-d-zh.jpg) |
| **国际象棋：逼和是和棋**                                      | **国际象棋毕业证书 · English**                                  |
| ![逼和](docs/screenshots/learn/chess-quiz-stalemate-d-zh.jpg) | ![证书](docs/screenshots/learn/chess-certificate-d-en.jpg)      |

**房间列表 · 等人来下**

![房间列表](docs/screenshots/home-room-list.jpg)

**森林套装（默认棋子）**

![森林套装](docs/screenshots/forest-set.jpg)

**AI 润色**（一次润色画红方、黑方两张，棋盘上按阵营显示）

![AI 润色红黑两张](docs/screenshots/ai-doubao/11-panel-pair-real.jpg)

**首页演示棋盘**（中国象棋 → 翻页 → 国际象棋；更多见 [docs/screenshots/home-demo/](docs/screenshots/home-demo/)）

| 中国象棋                                                         | 翻页中                                                    | 国际象棋（意大利开局）                                         |
| ---------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------- |
| ![中国象棋](docs/screenshots/home-demo/p7-home-xiangqi-d-zh.jpg) | ![翻页](docs/screenshots/home-demo/p7-home-turn-d-zh.jpg) | ![国际象棋](docs/screenshots/home-demo/p7-home-chess-d-zh.jpg) |

**手绘组合头像**（角色 × 表情 × 背景 × 配色 + 贴纸）

![手绘头像](docs/screenshots/avatars/dev-avatars-40-random.jpg)

| 头像编辑器：打开 1.5 秒时（以前 / 现在）                                                                                         | 手机上选贴纸时顶部的小预览                                      |
| -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| ![以前](docs/screenshots/avatars/p7-editor-before-1.5s-d-zh.jpg) ![现在](docs/screenshots/avatars/p7-editor-after-1.5s-d-zh.jpg) | ![小预览](docs/screenshots/avatars/p7-editor-controls-m-zh.jpg) |

**手机端**（首页 / 结算 / 棋子工坊）

![手机端](docs/screenshots/mobile.jpg)

---

## 原型与设计

项目从一段「把国际象棋画在笔记本上」的视频得到灵感，先做了可行性分析和分场景草图，再按草图还原界面。

| 用户流程总览                                          | 首页 · 登录                                               |
| ----------------------------------------------------- | --------------------------------------------------------- |
| ![流程总览](docs/design/img/00-overview.jpg)          | ![首页原型](docs/design/img/01-home-login.jpg)            |
| **创建房间 · 分享**                                   | **3D 对局**                                               |
| ![建房原型](docs/design/img/02-room-share.jpg)        | ![对局原型](docs/design/img/03-match-3d.jpg)              |
| **棋子工坊 · 绘制**                                   | **棋子工坊 · 装饰**                                       |
| ![工坊绘制原型](docs/design/img/04-workshop-draw.jpg) | ![工坊装饰原型](docs/design/img/05-workshop-decorate.jpg) |

- 方案分析（可行性、技术选型、路线图、风险）：[docs/design/方案分析.md](docs/design/方案分析.md)
- 原型 HTML 源码（rough.js 手绘组件库）：[docs/design/mockups](docs/design/mockups)
- 实现用的手绘设计系统：[apps/web/src/components/doodle](apps/web/src/components/doodle/README.md)，本地运行后访问 `/dev/doodle` 查看组件样式页

> 原型图里的积分 / 段位 / 排行榜 / 快速匹配在产品简化时去掉了，当前版本只保留两人对局 + 战绩。

---

## 技术栈

| 分类      | 技术                                                                                                                                      |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 前端      | React 19、TanStack Start（SSR）、TanStack Router、TanStack Query                                                                          |
| 3D / 手绘 | Three.js、rough.js、Canvas 程序化纹理                                                                                                     |
| 样式      | Tailwind CSS v4、shadcn/ui（base-nova）、自研 doodle 组件                                                                                 |
| 多语言    | Intlayer（English 默认不带前缀，中文走 `/zh`）                                                                                            |
| 接口      | oRPC（端到端类型安全）                                                                                                                    |
| 实时对战  | Cloudflare Durable Objects（SQLite 后端，WebSocket Hibernation）                                                                          |
| 数据库    | Cloudflare D1 + Drizzle ORM                                                                                                               |
| 存储      | Cloudflare R2                                                                                                                             |
| AI        | aihubmix · doubao-seedream-5.0-flash（图生图）                                                                                            |
| 账号      | Better Auth + Cloudflare Turnstile                                                                                                        |
| 统计      | Google Analytics 4（`G-HPJMC81DVH`，写在 `apps/web/src/lib/analytics.ts`；只在 papergenerals.com 上、页面空闲后加载，后台 /panel 不统计） |
| 邮件      | React Email + Cloudflare Email Service                                                                                                    |
| 支付      | Polar（可选，默认隐藏）                                                                                                                   |
| 部署      | Cloudflare Workers + Wrangler                                                                                                             |
| 工程      | pnpm 10 monorepo、Vite+（Oxlint + Oxfmt）、tsgo、Vitest                                                                                   |

---

## 架构

```
浏览器 ── /r/:code ── WebSocket /api/rooms/:code/ws ──► Worker（apps/web/src/server.ts）
        （兼容模式）GET /state · POST /send            │  身份：Better Auth 会话，或游客 ?guest=<id>&name=
                                                       ▼
                                   GameRoom Durable Object（每个房间一个）
                                   · 座位、走子、棋钟、聊天、双方棋子套装
                                   · 用 @papergenerals/game 校验每一步
                                   · 心跳由平台自动应答，不唤醒 DO；一个 alarm 负责计时 / 掉线 / 过期
                                   · 结束时写 D1 `games`（战绩）；等人时同步 D1 `open_rooms`（房间列表）

浏览器 ── oRPC app.game.* ── createRoom / openRooms / me（战绩）/ pieceSet.get|save
浏览器 ── oRPC app.ai.*   ── aihubmix doubao 重画线稿 → R2 → GET /media/ai/…
浏览器 ── /ai ── engine.worker.ts（浏览器内引擎，无服务器开销）
```

- `packages/game`：与平台无关的核心 —— 规则、记谱、对局状态、引擎、房间协议、棋子设计数据（含单元测试）
- **棋种（variant）**：规则、对局、记谱、引擎、协议、存档和 3D 棋盘几何都按棋种分派（`Variant = "xiangqi" | "chess"`，两种都已实现）：服务端和页面只用 `createGame(variant)` / `VariantGame`、`engineSearch(variant, …)`、`boardGeometry(variant)`；房间设置、`games` / `open_rooms` 记录棋种，没有棋种的旧数据都当中国象棋。一套棋子两种棋共用（帅↔王、车、马、相↔象、兵）。怎么加一种棋见 [docs/棋种开发.md](docs/棋种开发.md)
- `apps/web/src/game-server`：依赖 Cloudflare 的部分 —— 房间 DO、路由、身份、媒体
- `apps/web/src/game`：浏览器端渲染 —— 3D 棋盘、线稿转 3D、纸片立牌、森林套装、贴纸、动画、房间连接
- 分层、每个目录管什么、谁可以依赖谁（lint 和 `pnpm arch` 检查）、BoardScene 等关键接口：见 [docs/架构.md](docs/架构.md)

省额度的设计（心跳不唤醒、单 alarm、房间列表每房约 2 次写入、AI 全站日上限）和免费额度测算见 [docs/部署指南.md](docs/部署指南.md)。

---

## 本地开发

**环境要求**：Node.js 24+、pnpm 10（`packageManager` 固定为 `pnpm@10.29.3`）。本地开发完全跑在 Wrangler 模拟器上，不需要 Cloudflare 账号。

```bash
pnpm install
cp apps/web/.env.example apps/web/.env             # 至少填 BETTER_AUTH_SECRET
pnpm run dev:web                                   # 自动应用本地 D1 迁移，启动 http://localhost:3020
```

可选：`pnpm run db:seed` 写入演示用户和反馈（管理员 `admin@papergenerals.com` / `password123`）。

模板里默认 `AI_MOCK="1"`：AI 润色不调模型，约 1.5 秒后原样返回线稿用于联调（红黑两张各是对应颜色的线稿；额度、并发限制照常生效；`AI_MOCK_FAIL="b"` 可模拟黑方那张失败）。想在本地真实调用，在 `.env` 里填 `AIHUBMIX_API_KEY` 并把 `AI_MOCK` 设为 `0`（按张计费，每次润色 2 张）。

### 常用命令

```bash
pnpm run dev:web                          # 启动 web（:3020）
pnpm --filter @papergenerals/game test    # 规则 / 引擎 / 棋子设计测试
pnpm --filter @papergenerals/game selfplay # 引擎自对弈强度测试
pnpm run check-types                      # 类型检查（tsgo）
pnpm run check                            # lint + 格式检查 + 层规则 / 循环依赖（pnpm arch）+ 漏翻检查（先 pnpm run format）
pnpm arch:report                          # 模块地图（见 docs/架构.md）
pnpm run db:generate                      # 由 Drizzle schema 生成迁移
pnpm run db:migrate                       # 应用迁移到本地 D1
pnpm run cf-typegen                       # 生成 Cloudflare 绑定类型
pnpm run build                            # 生产构建
pnpm --filter web tutorial:audio          # 新手教程配音（两门课）：生成有变化的台词并上传到本地 R2（见 docs/教程开发.md）
pnpm --filter web fonts                   # 改了中文文案后：重新生成中文字体子集（见 docs/性能.md §3.1）
node apps/web/scripts/perf/load.mjs       # 性能测量（加载 / 对局 / 跳转，见 docs/性能.md §1）
```

---

## 环境变量

**所有环境变量只有一个模板：[`apps/web/.env.example`](apps/web/.env.example)**，每一项都写了中文说明、本地和生产分别怎么填。

| 用途     | 做法                                                                                        |
| -------- | ------------------------------------------------------------------------------------------- |
| 本地开发 | `cp apps/web/.env.example apps/web/.env`，至少填 `BETTER_AUTH_SECRET`                       |
| 生产部署 | `cp apps/web/.env.example apps/web/.env.production`，按「生产」提示填好后 `pnpm run deploy` |

- `.env` / `.env.production` 已被 git 忽略；**不要再建 `.dev.vars`**（它存在时 Cloudflare 会忽略 `.env`）。
- 同一个文件同时给两边用：Vite 读取 `VITE_*` 变量打包进前端；Worker 读取其余变量（本地由 Wrangler 加载 `.env`，部署时用 `wrangler deploy --secrets-file .env.production` 作为密钥上传）。
- 只有 `VITE_` 开头的变量会暴露给浏览器，**机密不要用 `VITE_` 开头**。
- 非机密配置（站点地址 `CORS_ORIGIN` / `BETTER_AUTH_URL`、`POLAR_ENVIRONMENT`、`AI_DAILY_GLOBAL_CAP`）在 [`apps/web/wrangler.toml`](apps/web/wrangler.toml) 的 `[vars]` 里。

| 变量                                               | 必填 | 说明                                                                            |
| -------------------------------------------------- | ---- | ------------------------------------------------------------------------------- |
| `NODE_ENV`                                         | 是   | 本地 `development`，生产 `production`                                           |
| `BETTER_AUTH_SECRET`                               | 是   | 会话签名密钥                                                                    |
| `EMAIL` 绑定 / `EMAIL_FROM`（wrangler.toml）       | 生产 | Cloudflare Email Service 发验证码、登录链接邮件；本地没有绑定，验证码打印在终端 |
| `VITE_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | 生产 | 注册 / 登录 / 发邮件的人机验证，两个要么都设要么都空；本地留空自动用测试密钥    |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`        | 否   | Google 登录                                                                     |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`        | 否   | GitHub 登录                                                                     |
| `AIHUBMIX_API_KEY`                                 | 生产 | AI 润色（aihubmix 密钥，按张计费，每次润色 2 张）；本地可空                     |
| `AI_MOCK`                                          | 否   | 本地 `1`（不调模型），生产 `0`                                                  |
| `VITE_CLOUD_FLARE_R2_URL`                          | 否   | R2 公开访问域名                                                                 |
| `POLAR_*`                                          | 否   | Polar 会员支付（付费默认隐藏，打开开关后才需要）                                |

脚本在本地调用注册、登录、发验证码等接口时需带请求头 `x-captcha-response: XXXX.DUMMY.TOKEN.XXXX`（Turnstile 测试 token）。

---

## 部署

部署到 Cloudflare Workers（Worker 名 `papergenerals`）。完整中文步骤（创建 D1 / R2、Turnstile、限流绑定、密钥、自定义域名、API Token 权限、国内访问、免费额度测算）见 **[docs/部署指南.md](docs/部署指南.md)**。简要：

```bash
pnpm --filter web exec wrangler d1 create papergenerals   # 把 database_id 填进 wrangler.toml
pnpm run db:migrate:production                            # 只有一个迁移 0000_init.sql
cp apps/web/.env.example apps/web/.env.production        # 填生产环境的值
pnpm run deploy                                           # 构建 + 上传密钥 + 部署（同时应用 DO 迁移 v1）
```

> 费用提示：免费套餐每个请求限 10 ms CPU（等待数据库 / 网络的时间不算）。普通请求和对局同步都很轻；密码哈希和较重的页面渲染可能超限（错误 1102）。建议先部署后在 Workers 日志里看实际 CPU，再决定是否升级每月 5 美元的 Workers Paid。

---

## 目录结构

```
papergenerals/
├── apps/web/                    # 全栈应用（TanStack Start on Workers）
│   ├── src/routes/              # {-$locale}/：(app) 首页 / 工坊 / 账号… · (auth) 登录注册 · r.$code 房间 · ai 人机（英文无前缀，中文 /zh）；(admin) 后台只中文
│   ├── src/locale-routing.ts    # 语言判断与重定向（Worker 入口里跑）；文案在各组件旁的 *.content.ts（check-i18n 扫整个 src）
│   ├── intlayer.config.ts       # Intlayer 配置（en 默认 / zh）
│   ├── src/components/doodle/   # 手绘设计系统
│   ├── src/components/features/ # 页面组件（game/ 按页面分 ai room home workshop，共用的 board hud common；learn/ 教程，app/ 账号，panel/ 后台）
│   ├── src/game/                # 渲染与运行时：BoardScene（部件在 board/）、2D 手绘 art/、套装 / 贴纸 / 头像、音频、引擎 Worker、房间客户端、存档
│   ├── src/game-server/         # GameRoom Durable Object、路由、身份、媒体
│   └── wrangler.toml            # Cloudflare 绑定配置
├── packages/
│   ├── game/                    # 纯逻辑：棋种（variant.ts）、规则与引擎（xiangqi/、chess/）、协议、棋子设计（design/）、头像（平台无关，含测试）
│   ├── api/                     # oRPC 路由
│   ├── auth/                    # Better Auth 配置
│   ├── db/                      # Drizzle schema 与迁移
│   ├── email/                   # 邮件模板（中英两份，按请求语言）
│   └── common/                  # 站点常量、校验规则
└── docs/                        # 方案、原型、截图、部署指南
```

---

## 文档

| 文档                                                                                 | 内容                                                                                 |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| [docs/design/方案分析.md](docs/design/方案分析.md)                                   | 可行性分析、技术选型、路线图、风险                                                   |
| [docs/部署指南.md](docs/部署指南.md)                                                 | Cloudflare 部署步骤、免费额度测算、国内访问、扩容清单                                |
| [docs/进展报告.md](docs/进展报告.md)                                                 | 开发进展记录                                                                         |
| [docs/音频授权.md](docs/音频授权.md)                                                 | 音效来源（Kenney CC0）与合成声音说明                                                 |
| [docs/套装与贴纸开发.md](docs/套装与贴纸开发.md)                                     | 新增角色套装 / 贴纸 / 一键装扮的约定与预览页                                         |
| [docs/多语言开发.md](docs/多语言开发.md)                                             | 中英双语：怎么加文案、命名、检查漏翻、哪些地方只中文                                 |
| [docs/规划-国际象棋与双语.md](docs/规划-国际象棋与双语.md)                           | 中英双语 + 国际象棋的规划（6 个阶段）                                                |
| [docs/棋种开发.md](docs/棋种开发.md)                                                 | 棋种抽象（规则、协议、存档、棋盘几何）、国际象棋的规则 / 电脑 / 界面与怎么加一种棋   |
| [docs/教程开发.md](docs/教程开发.md)                                                 | 新手教程：课程数据、步骤引擎、棋盘标记、配音生成与上传、读音覆盖、怎么加一步         |
| [docs/内容页开发.md](docs/内容页开发.md)                                             | 内容页（规则、杀法、名局、每日一题）：数据和引擎校验、交互棋盘岛、插图导出、题库生成 |
| [docs/需求-新手教程.md](docs/需求-新手教程.md)                                       | 新手教程的需求（页面、步骤类型、课程大纲、配音）                                     |
| [docs/性能.md](docs/性能.md)                                                         | 性能：测量脚本和方法、前后对比、字体子集、按需渲染、给后续的建议                     |
| [docs/架构.md](docs/架构.md)                                                         | 代码地图：分层、目录职责、边界规则（lint + `pnpm arch`）、BoardScene 等关键接口      |
| [docs/需求-下一批功能.md](docs/需求-下一批功能.md)                                   | 已完成：AI 润色换 doubao、隐藏付费、手绘组合头像                                     |
| [apps/web/src/components/doodle/README.md](apps/web/src/components/doodle/README.md) | 手绘组件用法                                                                         |
| [docs/design/mockups](docs/design/mockups)                                           | 原型 HTML 源码                                                                       |

## License

[MIT](LICENSE)
