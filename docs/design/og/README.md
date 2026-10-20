# 分享卡片（OG 图）

每个页面、每种语言一张分享卡片：`apps/web/public/images/og/<页面>-<语言>.jpg`（1200×630，JPEG 85），页面用哪张见 `apps/web/src/lib/seo.ts`（`OG_IMAGES`，`createPageMeta({ og })`）和 [docs/SEO.md](../../SEO.md)。

| 卡片       | 用在                                                    |
| ---------- | ------------------------------------------------------- |
| `home`     | 首页、关于、常见问题（默认）                            |
| `learn`    | 学下棋、两门新手教程                                    |
| `ai`       | 人机对战                                                |
| `workshop` | 棋子工坊                                                |
| `room`     | 房间邀请链接 `/r/CODE`（分享到微信 / 聊天里看到的那张） |

## 重新生成

1. 起一个构建（`vite preview` 或开发服务器），从游戏里截素材：`BASE=http://localhost:3044 node docs/design/og/capture-pages.mjs` → 本目录的 `learn-xq.jpg`、`learn-chess.jpg`（教程棋盘）、`teacher-a.png` / `teacher-b.png`（豆豆 / 米粒）、`robot.png`（电脑）、`workshop.jpg` / `workshop-en.jpg`（示例线稿 + 3D 预览）。
2. `node docs/design/og/shot-pages.mjs`：用 `og-pages.html?page=<页面>&lang=<语言>` 拼出 10 张卡片，直接写进 `apps/web/public/images/og/`。文字在 `og-pages.html` 的 `TEXT` 里（中英各一份），右边的图在 `RIGHT` 里。

两个脚本用性能脚本的浏览器设置（`apps/web/scripts/perf/lib.mjs`：`PLAYWRIGHT_CORE`、`CHROME`）；字体从 Google Fonts 加载（要联网）。

## 原来的双语卡片

`apps/web/public/images/og.jpg`（2400×1260）由 `og.html` 拼出来：两张棋盘截图贴在笔记本纸上，加上抠好的角色贴纸和中英标题。页面已经不再引用它（换成上面每页一张），文件留着给以前分享出去、被缓存的链接。重新生成：`CHROME=<chromium 路径> node docs/design/og/shot.mjs`，再把 `og.png` 转成 JPEG（质量 88）。棋盘图来自 `capture-boards.mjs`（开发服务器 :3020 的人机页，2× 截取开局、隐藏 HUD）；角色贴纸从 `/dev/sets?set=forest` 的 3× 截图抠出。
