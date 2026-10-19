# 需求：性能优化 · 代码整理 · 手绘 loading · PWA · SEO/GEO

> 写于 2026-10-19，guanwei 提出。项目背景见 [README](../README.md)，约定见 [多语言开发.md](多语言开发.md)、[棋种开发.md](棋种开发.md)、[教程开发.md](教程开发.md)。**最大的问题是性能**，其余按顺序做。

## 1. 性能（最高优先级）

目标：首页和各页面打开更快，对局（3D 棋盘、动画、引擎）运行更流畅，手机上也流畅。

- **先测量再优化**：生产构建（`vite preview` / workerd）下，桌面和手机（CPU 4× 降速 + 慢速 4G 模拟）测首页、/ai、/r/$code、/workshop、/learn 的 LCP、FCP、TBT/INP、JS 传输量、首屏请求数；对局中测帧率（走子、吃子特效、转视角）、长任务、内存。给出前后对比表。
- **充分利用 TanStack Start 和 Vite 的能力**：路由级代码分割与预加载（`preload`/`defaultPreload: "intent"`、loader 缓存）、SSR 与流式渲染、`ssr:false` 页面的骨架、server functions、静态资源长缓存与 hash、chunk 拆分策略（`manualChunks` / rolldown 选项）、Three.js 按需引入与 tree-shaking、字体子集化和 `preload`、图片（AVIF/WebP、尺寸、懒加载）、音频懒加载、`modulepreload`、压缩、Workers 端缓存（Cache API / `cache-control`）。
- **游戏性能**：`BoardScene` 渲染循环（按需渲染而不是一直 60fps 空转、视口外暂停、页面隐藏暂停）、draw call / 材质 / 纹理复用、canvas 绘制缓存、抖动线条的计算开销、阴影、像素比上限（手机）、Worker 引擎通信、React 重渲染（对局 HUD、聊天、计时器）、WebSocket 消息处理。
- 不能改变画面风格和功能；每项优化有数据说明效果。

## 2. 代码整理：简化、抽离、降低耦合

- 找出过大的文件和组件（如 `board-scene.ts`、`workshop-view.tsx`、`ai-game-view.tsx`、`room-view.tsx`、`game-hud.tsx`），按职责拆分；重复逻辑（房间和人机共用的对局逻辑、棋盘交互、声音、存档）抽成共用模块/hooks；明确 `packages/game`（纯逻辑）、`apps/web/src/game`（渲染与运行时）、组件层的边界，组件不直接依赖渲染细节。
- 去掉死代码、未使用的依赖和导出；统一命名。
- **纯重构不改行为**：每一步都跑全部检查和回归，截图对比关键页面。

## 3. 手绘风格的 loading

- 现在打开网页时的 loading（`apps/web/src/router.tsx` 的 `defaultPendingComponent` 等）和网站风格不搭。设计一套符合纸张彩铅风格的 loading：例如铅笔在纸上画圈/画棋盘线、棋子小角色跳一跳、纸片翻页；包括：首屏/路由切换的 pending、3D 棋盘加载、对局连接中、引擎思考、AI 润色生成中等场景统一风格。
- 轻量（不依赖大图片，CSS/SVG/小 canvas），支持 `prefers-reduced-motion`，中英文案；不能因为 loading 本身拖慢首屏（短于阈值的加载不闪 loading）。

## 4. PWA（可安装、可更新）

- Web App Manifest（中英名称、图标——手绘风格的应用图标各尺寸含 maskable、主题色、启动画面、`display: standalone`、快捷方式：人机对战 / 创建房间 / 学下棋 / 棋子工坊）。
- Service Worker（推荐 `vite-plugin-pwa` / Workbox，或手写，需与 TanStack Start + Cloudflare Workers 兼容）：静态资源预缓存、运行时缓存策略（页面网络优先、静态资源缓存优先、`/media/tutorial` 等音频缓存）、离线时：**人机对战和教程可以离线玩**（引擎在本地），联网功能给出手绘风格的离线提示页；`/api`、WebSocket、`/panel` 不缓存。
- **更新**：新版本可用时显示手绘风格的「有新版本啦，刷新一下」提示（不打断对局；对局中延后到结束），一键更新；版本号可见（关于页）。
- **安装引导**：在合适的地方（首页、关于页、设置）提供「安装到桌面/主屏幕」按钮（`beforeinstallprompt`；iOS Safari 给出「分享 → 添加到主屏幕」图文说明），UI 由实现者按网站风格设计，中英双语。
- 验收：Lighthouse PWA/可安装检查通过；Chrome 安装后独立窗口运行；离线打开人机和教程可用；发布新版本后提示更新且更新后正常。

## 5. SEO 与 GEO

- **SEO**：每页 title/description（中英）、canonical、hreflang、OG/Twitter 卡片（每页合适的分享图，可以按语言生成）、`sitemap.xml`（含 /learn、两种语言）、`robots.txt`、结构化数据（JSON-LD：`WebSite`、`VideoGame`/`WebApplication`、`Organization`、教程页 `HowTo`/`Course`、FAQ）、语义化 HTML 和标题层级、图片 alt、SSR 内容可被抓取（重要页面不要只有客户端渲染的空壳）、Core Web Vitals（与第 1 项联动）。
- **GEO（生成式引擎优化）**：让 AI 搜索/问答能正确理解和引用本站——`/llms.txt`（以及可选的 `llms-full.txt`），清晰的「关于 / 玩法 / 规则 / 常见问题」页面内容（中英），结构化、可引用的事实（支持哪些棋、怎么玩、免费、无需下载、可安装 PWA、儿童友好），一致的品牌命名（纸上谈兵 / Paper Generals）。
- 验收：Lighthouse SEO 满分或接近；结构化数据通过校验（schema.org 校验脚本）；`sitemap.xml`、`robots.txt`、`llms.txt` 可访问且内容正确。

## 6. 执行方式

按顺序分几个线程依次做（同一时间只运行一个线程）：

1. **P1 性能测量 + 游戏与加载性能优化**（含必要的局部重构）
2. **P2 代码整理**（拆分大文件、抽离共用逻辑、降低耦合，纯重构）
3. **P3 手绘 loading + PWA（安装、离线、更新）**
4. **P4 SEO + GEO**

每个阶段：独立分支完成，交付前 `pnpm -r check-types`、`pnpm format` 后 `pnpm run check`、game/api/web 测试、`pnpm --filter web build` 全部通过；生产构建回归（人机、房间、工坊、教程、头像、AI 润色 mock、中英）；关键截图；数据对比。合并到 main 后再进入下一阶段。
