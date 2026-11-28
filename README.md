# Paper Generals · 纸上谈兵

**English** | [简体中文](README.zh-CN.md)

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Forest Pieces](https://img.shields.io/badge/Forest_Pieces-CC_BY_4.0-green.svg)](https://papergenerals.com/pieces)
[![Live](https://img.shields.io/badge/Play-papergenerals.com-orange.svg)](https://papergenerals.com)

**Xiangqi (Chinese Chess) & Chess on notebook paper** — a bilingual (English / Chinese) 3D board game where you can draw your own pieces, play friends with a link, learn with interactive voice tutorials, solve daily puzzles, and print free boards & cheat sheets.

Built on **Cloudflare Workers + Durable Objects**, designed to run free at small scale and scale smoothly.

- **Live site**: <https://papergenerals.com> (English) · <https://papergenerals.com/zh> (中文)
- **Free SVG piece pack (CC BY 4.0)**: <https://papergenerals.com/pieces>
- **Free printable PDFs**: <https://papergenerals.com/printables>
- **Embeddable daily puzzle**: <https://papergenerals.com/embed/puzzle>

![Paper Generals home page](apps/web/public/press/screenshots/home-en.jpg)

---

## Features

- **Two Classic Games, One Notebook**: Play both **Chess** and **Xiangqi** on a 3D graph-paper board with paper-cutout pieces (plus an automatic/manual **2D mode** for low-end devices or environments without WebGL).
- **Play Friends with a Link**: No account required. Create a room and share a link or QR code, or join an open room from the home page. Server-authoritative rules on Durable Objects with timers, spectator mode, chat, 30 animated stickers, and 90-second reconnect.
- **Play vs. Computer**: Custom built-in Xiangqi and Chess engines (Apache-2.0, zero GPL code) running in a Web Worker, with 4 difficulty levels and offline play via PWA.
- **Piece Workshop**: **12 built-in character sets** (Forest Friends, Ocean, Sweets, Cats, Heroes, Space, Dinos, Journey to the West, Ink Spirits, Dragons & Knights, Paper Bots, Stationery Heroes) plus a drawing canvas, stickers, and optional AI line-art touch-up.
- **Interactive Tutorials**: Guided voice lessons for complete beginners (19 steps for Xiangqi, 20 steps for Chess) with interactive practice and completion certificates.
- **Daily Puzzles & Embed Widget**: 410 curated puzzles per game (**820 total**) rotating daily at UTC 00:00, plus a lightweight iframe widget at `/embed/puzzle`.
- **Bilingual Guides & Printables**: **53 bilingual pages** (41 rules, checkmates, tactics, endgames, openings, classic games, and history pages) and **28 free printable PDFs** (A4 & US Letter) for families, schools, and clubs.
- **Open Forest Friends Piece Pack**: 56 standalone SVGs (Chess, Xiangqi, and Jieqi covered pieces) released under **CC BY 4.0** at `/pieces`.

---

## Screenshots

| 3D Match                                                   | Piece Workshop                                                    |
| ---------------------------------------------------------- | ----------------------------------------------------------------- |
| ![3D Match](apps/web/public/press/screenshots/play-3d.jpg) | ![Piece Workshop](apps/web/public/press/screenshots/workshop.jpg) |

| Interactive Tutorial                                                 | Daily Puzzles                                                   |
| -------------------------------------------------------------------- | --------------------------------------------------------------- |
| ![Interactive Tutorial](apps/web/public/press/screenshots/learn.jpg) | ![Daily Puzzles](apps/web/public/press/screenshots/puzzles.jpg) |

---

## Tech Stack & Architecture

| Layer              | Technology                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------- |
| Frontend           | React 19, TanStack Start / Router, Tailwind CSS v4, Three.js (3D) + Canvas (2D)                   |
| Backend & Realtime | Cloudflare Workers, Durable Objects (`GameRoom`, `PlayerRooms`), Hono, oRPC                       |
| Data & Storage     | Cloudflare D1 (SQLite + Drizzle ORM), Cloudflare R2, Cloudflare Email Service                     |
| Auth & i18n        | Better Auth, Intlayer (EN default, `/zh` for Chinese)                                             |
| Game Logic         | Custom Xiangqi rules & engine + `chess.js` (BSD-2-Clause) + custom Chess engine (`packages/game`) |
| Tooling            | pnpm workspaces, Vite+, TypeScript, Vitest                                                        |

```text
Browser (React + Three.js / 2D Canvas + Engine Web Worker)
  ├── SSR / API / oRPC  ──▶ Cloudflare Worker (TanStack Start) ──▶ D1 + R2
  └── Realtime Match    ──▶ Durable Object (GameRoom / PlayerRooms, WebSocket + polling fallback)
```

---

## Quick Start

**Prerequisites**: Node.js `>= 24` and `pnpm` (`10.x`).

```bash
# 1. Install dependencies
pnpm install

# 2. Configure local environment variables
cp apps/web/.env.example apps/web/.env
# Set a random BETTER_AUTH_SECRET in apps/web/.env
# Keep AI_MOCK="1" to test AI touch-up locally without an external API key

# 3. Run local D1 database migrations
pnpm db:migrate:local

# 4. Start the development server (http://localhost:3020)
pnpm dev:web
```

Optional: `pnpm db:seed` inserts a local demo admin account (`admin@papergenerals.com` / `password123`).

### Common Commands

| Command                                       | Description                                                                   |
| --------------------------------------------- | ----------------------------------------------------------------------------- |
| `pnpm dev:web`                                | Start local dev server (`http://localhost:3020`)                              |
| `pnpm check`                                  | Lint, format check, architecture boundary check (`pnpm arch`), and i18n check |
| `pnpm check-types`                            | TypeScript typecheck across all workspaces                                    |
| `pnpm -r test`                                | Run all unit tests                                                            |
| `NODE_ENV=production pnpm --filter web build` | Production Cloudflare Workers build                                           |
| `pnpm --filter web fonts`                     | Rebuild subsetted Chinese web fonts                                           |

---

## Deployment

Paper Generals deploys directly to **Cloudflare Workers** (Workers Builds or `pnpm deploy`).

1. Create a D1 database and R2 bucket in Cloudflare and update `apps/web/wrangler.toml` (see `apps/web/.env.example` for required secrets such as `BETTER_AUTH_SECRET`).
2. Run remote migrations: `pnpm db:migrate:remote`.
3. Deploy via Cloudflare Workers Builds or `pnpm deploy`.

See [`docs/部署指南.md`](docs/部署指南.md) for the full Cloudflare setup guide, free-tier estimates, and scaling checklist.

---

## Project Structure & Docs

```text
├── apps/web/               # TanStack Start app, 3D/2D board, Durable Objects, wrangler.toml
├── packages/
│   ├── game/               # Variant-agnostic game logic, Xiangqi & Chess rules & engines
│   ├── api/                # oRPC API routers & services
│   ├── auth/               # Better Auth configuration
│   ├── db/                 # Drizzle schema & D1 migrations
│   ├── email/              # Bilingual transactional email templates
│   └── common/             # Shared constants & validation
├── tools/piece-export/     # Standalone SVG exporter for the CC BY 4.0 Forest Friends pack
├── scripts/                # Architecture boundary checker (arch.mjs)
└── docs/                   # Engineering & architecture docs (Chinese)
```

Key engineering docs (in Chinese): [`docs/架构.md`](docs/架构.md) · [`docs/部署指南.md`](docs/部署指南.md) · [`docs/棋种开发.md`](docs/棋种开发.md) · [`docs/多语言开发.md`](docs/多语言开发.md) · [`docs/内容页开发.md`](docs/内容页开发.md) · [`docs/套装与贴纸开发.md`](docs/套装与贴纸开发.md) · [`docs/音频授权.md`](docs/音频授权.md)

---

## License & Asset Rights

| Scope                                                                          | License / Terms                                                                                      |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| **Source code** (app, rules, built-in engines, Web Audio synth, tools)         | [Apache License 2.0](LICENSE) (see also [NOTICE](NOTICE))                                            |
| **Forest Friends SVG pack** (`apps/web/public/pieces/`)                        | [CC BY 4.0](apps/web/public/pieces/LICENSE.txt) — credit `Paper Generals (papergenerals.com/pieces)` |
| **Printable PDFs** (`apps/web/public/printables/`)                             | Free to print, photocopy & share for home, school, and club use; **no commercial resale**            |
| **Other 11 piece sets, 30 stickers, illustrations, editorial copy & branding** | **All rights reserved** — see [`LICENSE-ASSETS.md`](LICENSE-ASSETS.md)                               |
| **Sound effects & web fonts**                                                  | Kenney CC0 (`apps/web/public/audio/`) & SIL OFL 1.1 fonts                                            |

> **AI-assisted creation disclosure**: The piece characters, stickers, and doodles are drawn in code in a colored-pencil style; their designs, drawing code, history timeline illustrations, and much of the site's code were created with AI assistance and reviewed/curated by the author (`hehehai`).
