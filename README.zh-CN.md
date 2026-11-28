# 纸上谈兵 · Paper Generals

[English](README.md) | **简体中文**

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Forest Pieces](https://img.shields.io/badge/森林套装-CC_BY_4.0-green.svg)](https://papergenerals.com/zh/pieces)
[![Live](https://img.shields.io/badge/在线体验-papergenerals.com-orange.svg)](https://papergenerals.com/zh)

**画在方格笔记本上的中国象棋与国际象棋** —— 中英双语 3D 对弈网站。不用注册，发个链接就能和朋友下棋；内置棋子工坊、交互式语音教程、每日一题与免费可打印资料。

基于 **Cloudflare Workers + Durable Objects** 构建，按「初期低成本、人多平滑扩容」设计。

- **在线体验**：<https://papergenerals.com/zh>（中文） · <https://papergenerals.com>（English）
- **免费森林套装 SVG（CC BY 4.0）**：<https://papergenerals.com/zh/pieces>
- **免费打印资料 PDF**：<https://papergenerals.com/zh/printables>
- **嵌入式每日一题**：<https://papergenerals.com/zh/embed/puzzle>

![纸上谈兵首页](apps/web/public/press/screenshots/home-zh.jpg)

---

## 核心特性

- **双棋合一的笔记本棋盘**：同时支持**中国象棋**与**国际象棋**，3D 彩铅纸片立牌风格，并在低配或无 WebGL 环境下自动/手动切换为 **2D 模式**。
- **发个链接就能对局**：免注册建房，支持链接/二维码邀请或首页公开房加入。基于 Durable Objects 实现服务端权威判规，含计时、观战、聊天、30 个动态贴图与 90 秒断线重连。
- **自研双棋人机对战**：内置自研中国象棋与国际象棋引擎（Apache-2.0，不含 GPL 代码），运行在 Web Worker 中，提供 4 档难度并支持 PWA 离线游玩。
- **棋子工坊**：内置 **12 套原创彩铅风格角色套装**（森林伙伴、海洋、甜品、猫咪、英雄、太空、恐龙、西游取经、水墨神兽、龙与骑士、纸盒机器人、文具英雄），支持亲手绘制棋子、贴贴纸与可选的 AI 线稿润色。
- **零基础交互教程**：配音小老师分步讲解（中国象棋 19 步、国际象棋 20 步），边学边走，完成后颁发毕业证书。
- **每日一题与嵌入式组件**：两种棋各 410 道精选谜题（共 **820 题**），UTC 0 点每日更新，支持通过 `/embed/puzzle` 嵌入外部网页。
- **双语科普与免费打印资料**：**53 个中英双语页面**（含 41 篇规则、杀法、战术、残局、开局、经典名局与双棋历史）及 **28 份免费打印 PDF**（A4 / Letter，适合家庭、学校与棋社）。
- **开源森林套装棋子**：56 个独立 SVG（国际象棋、中国象棋与揭棋暗子），以 **CC BY 4.0** 协议在 `/pieces` 免费开放下载。

---

## 页面预览

| 3D 对局                                                   | 棋子工坊                                                    |
| --------------------------------------------------------- | ----------------------------------------------------------- |
| ![3D 对局](apps/web/public/press/screenshots/play-3d.jpg) | ![棋子工坊](apps/web/public/press/screenshots/workshop.jpg) |

| 新手教程                                                 | 每日一题                                                   |
| -------------------------------------------------------- | ---------------------------------------------------------- |
| ![新手教程](apps/web/public/press/screenshots/learn.jpg) | ![每日一题](apps/web/public/press/screenshots/puzzles.jpg) |

---

## 技术栈与架构

| 层级           | 技术选型                                                                                 |
| -------------- | ---------------------------------------------------------------------------------------- |
| 前端           | React 19、TanStack Start / Router、Tailwind CSS v4、Three.js（3D）+ Canvas（2D）         |
| 后端与实时对局 | Cloudflare Workers、Durable Objects（`GameRoom`、`PlayerRooms`）、Hono、oRPC             |
| 数据与存储     | Cloudflare D1（SQLite + Drizzle ORM）、Cloudflare R2、Cloudflare Email Service           |
| 认证与多语言   | Better Auth、Intlayer（英文默认无前缀，中文走 `/zh`）                                    |
| 棋类逻辑       | 自研中国象棋规则与引擎 + `chess.js`（BSD-2-Clause）+ 自研国际象棋引擎（`packages/game`） |
| 工程工具       | pnpm workspaces、Vite+、TypeScript、Vitest                                               |

```text
浏览器（React + Three.js / 2D Canvas + 引擎 Web Worker）
  ├── SSR / API / oRPC  ──▶ Cloudflare Worker（TanStack Start）──▶ D1 + R2
  └── 实时对战房间      ──▶ Durable Object（GameRoom / PlayerRooms，WebSocket + 轮询降级）
```

---

## 本地开发

**环境要求**：Node.js `>= 24` 与 `pnpm`（`10.x`）。

```bash
# 1. 安装依赖
pnpm install

# 2. 配置本地环境变量
cp apps/web/.env.example apps/web/.env
# 在 apps/web/.env 中填入任意随机字符串作为 BETTER_AUTH_SECRET
# 保持 AI_MOCK="1" 可在无外部 API Key 时联调 AI 润色

# 3. 执行本地 D1 数据库迁移
pnpm db:migrate:local

# 4. 启动开发服务器（http://localhost:3020）
pnpm dev:web
```

可选：`pnpm db:seed` 可写入本地演示管理员账号（`admin@papergenerals.com` / `password123`）。

### 常用命令

| 命令                                          | 说明                                                          |
| --------------------------------------------- | ------------------------------------------------------------- |
| `pnpm dev:web`                                | 启动本地开发服务器（`http://localhost:3020`）                 |
| `pnpm check`                                  | 代码检查、格式化检查、架构边界检查（`pnpm arch`）与多语言检查 |
| `pnpm check-types`                            | 全仓库 TypeScript 类型检查                                    |
| `pnpm -r test`                                | 运行全部单元测试                                              |
| `NODE_ENV=production pnpm --filter web build` | 生产构建（Cloudflare Workers）                                |
| `pnpm --filter web fonts`                     | 重新生成中文字体子集                                          |

---

## 部署

项目面向 **Cloudflare Workers** 设计（支持 Workers Builds 自动部署或 `pnpm deploy`）：

1. 在 Cloudflare 创建 D1 数据库与 R2 存储桶，更新 `apps/web/wrangler.toml` 并按 `apps/web/.env.example` 配置生产 Secrets（如 `BETTER_AUTH_SECRET`）。
2. 执行远端建表迁移：`pnpm db:migrate:remote`。
3. 通过 Cloudflare Workers Builds 或 `pnpm deploy` 发布上线。

完整部署步骤、免费额度测算与扩容清单见 [`docs/部署指南.md`](docs/部署指南.md)。

---

## 目录结构与文档

```text
├── apps/web/               # TanStack Start 应用、3D/2D 棋盘、Durable Objects、wrangler.toml
├── packages/
│   ├── game/               # 棋种抽象、中国象棋与国际象棋规则及自研引擎
│   ├── api/                # oRPC API 路由与服务
│   ├── auth/               # Better Auth 配置
│   ├── db/                 # Drizzle Schema 与 D1 迁移
│   ├── email/              # 中英双语系统邮件模板
│   └── common/             # 共享常量与校验规则
├── tools/piece-export/     # CC BY 4.0 森林套装独立 SVG 导出工具
├── scripts/                # 架构边界检查脚本（arch.mjs）
└── docs/                   # 工程与架构文档
```

工程文档：[`docs/架构.md`](docs/架构.md) · [`docs/部署指南.md`](docs/部署指南.md) · [`docs/棋种开发.md`](docs/棋种开发.md) · [`docs/多语言开发.md`](docs/多语言开发.md) · [`docs/内容页开发.md`](docs/内容页开发.md) · [`docs/套装与贴纸开发.md`](docs/套装与贴纸开发.md) · [`docs/音频授权.md`](docs/音频授权.md)

---

## 开源协议与资产授权

| 范围                                                               | 许可 / 条款                                                                                         |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| **源代码**（前后端、规则与自研引擎、Web Audio 合成音效、工具脚本） | [Apache License 2.0](LICENSE)（另见 [NOTICE](NOTICE)）                                              |
| **森林套装 SVG 导出包**（`apps/web/public/pieces/`）               | [CC BY 4.0](apps/web/public/pieces/LICENSE.txt) —— 署名 `Paper Generals (papergenerals.com/pieces)` |
| **可打印 PDF 资料**（`apps/web/public/printables/`）               | 家庭、学校、中文学校与棋社可免费打印、复印与分发；**禁止出售**                                      |
| **其余 11 套棋子、30 个贴纸、插图、原创文章与品牌标识**            | **保留所有权利（All Rights Reserved）** —— 详见 [`ASSETS-LICENSE.md`](ASSETS-LICENSE.md)            |
| **音效与网页字体**                                                 | Kenney CC0（`apps/web/public/audio/`）与 SIL OFL 1.1 开源字体                                       |

> **AI 辅助创作说明**：棋子角色、贴纸与涂鸦以彩铅风格由代码绘制；其造型、绘制代码、历史时间轴插图及大部分网站代码均在 AI 辅助下编写，并由作者（`hehehai`）审定。
