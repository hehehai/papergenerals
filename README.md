# Paper Generals · 纸上谈兵

Chinese chess, doodled on notebook paper — draw your own pieces and play friends with a link.

画在笔记本上的中国象棋：亲手画棋子，发个链接就能和朋友对弈。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Features

- **3D xiangqi on notebook paper**: Three.js board drawn in pencil / colored pencil, line "boil", hop-and-squash moves, dotted ink trails, captured pieces napping beside the board
- **Share-a-link rooms**: get together by room link / QR code, by typing the room code, or from the public **room list (房间列表 · 等人来下)** on the home page (rooms are listed by default via `settings.listed`; rooms auto-created by typing an unknown code are private). One Cloudflare Durable Object per room (WebSocket hibernation), server-authoritative rules, clocks (5+3 / 10+5 / 15+10), draw offers, resign, rematch with side swap, chat, spectators, 90 s reconnect grace; networks that break WebSockets fall back to HTTP polling automatically (「兼容模式」)
- **人机对战** (`/ai`): built-in engine running in a Web Worker in the browser — free, no server cost
- **森林套装 (default pieces)**: colored-pencil cartoon characters — crowned owl 帅/将, bee guards 仕/士, little elephants 相/象, horses 马, carts 车, cannons 炮, mushroom soldiers 兵/卒 — in vermilion vs ballpoint blue, standing on the discs as paper standees. Drawn on the client with rough.js (deterministic, no network) and shared by all 32 pieces; also available as 2D illustrations (`<PieceCharacter type side size />`)
- **Piece workshop (棋子工坊)**: start from a built-in set (森林套装 / 线条套装 / 经典棋子) and switch each piece between its character (角色), your own drawing (自绘) and AI art; draw any piece as vector strokes; every stroke becomes a 3D colored-pencil "wire" sculpture standing on the classic disc (the Chinese character always stays readable). Sets sync to the account and to your opponent in the room

- **Decorations (装饰)**: stick doodle stickers (top hat, crown, flower, bow, scarf, glasses, star, heart, sprout, moustache) on drawn or classic pieces — paper cut-outs in 3D — and pick set-wide idle (呼吸 / 摇摆 / 跳跳 / 不动) and capture animations (墨迹涂掉 / 纸团飞走 / 橡皮擦除, played by the capturing side's set). 「只看经典棋子」 hides them
- **AI 线稿润色**: signed-in players turn a piece's doodle into a colored-pencil / crayon / ink-and-wash illustration (Cloudflare Workers AI, FLUX.2 klein); the picture is cut out (background removed, white border, ink outline) and stands on the disc as a paper standee (纸片立牌, L1.5). Per piece 线条版 / AI 纸片版 toggle; 3 polishes per user per day on every plan (`aiPolishPerDay`) plus a site-wide daily cap `AI_DAILY_GLOBAL_CAP` (wrangler var, default 100) so Workers AI stays in the free 10k neurons/day — when it is reached the panel says 「今天全站的 AI 润色名额用完啦」; `AI_MOCK=1` echoes the sketch locally
- **Accounts & 战绩**: Better Auth (email/password, email OTP, magic link, GitHub, Google; Cloudflare Turnstile on email sign-up); guests can play without an account; signed-in players get 战绩 — wins / losses / draws and recent games, computed from the `games` table (`app.game.me`). No ratings / ranks / leaderboard (could come back later)
- **Doodle UI**: pages follow the hand-drawn mockups (`docs/design/mockups`) using the doodle design system in `apps/web/src/components/doodle` ([README](apps/web/src/components/doodle/README.md)); live style guide at `/dev/doodle`
- **Profile & settings**: bio, social links, sessions, linked accounts, appearance
- **Subscription billing**: Better Auth + Polar plans (`Free` / `Pro` / `Pro+`), monthly and yearly
- **Feedback workflow**: users send feedback with screenshots, and admins reply from the panel
- **Admin panel**: user stats and growth chart, user management (ban, roles), feedback inbox

## Tech Stack

| Category            | Technology                                        |
| ------------------- | ------------------------------------------------- |
| **Frontend**        | React 19, TanStack Start (SSR), TanStack Router   |
| **Styling**         | Tailwind CSS v4, shadcn/ui (base-nova)            |
| **API Layer**       | oRPC (end-to-end type-safe RPC)                   |
| **Database**        | Cloudflare D1 + Drizzle ORM                       |
| **Authentication**  | Better Auth                                       |
| **File Storage**    | Cloudflare R2 Workers binding                     |
| **Email**           | React Email + Resend                              |
| **Deployment**      | Cloudflare Workers + Wrangler                     |
| **Code Quality**    | Vite+ (Oxlint + Oxfmt), tsgo                      |
| **Package Manager** | pnpm 10 (monorepo workspaces, `@papergenerals/*`) |

## Project Structure

```
papergenerals/
├── apps/
│   └── web/                      # Full-stack app (TanStack Start on Workers, port 3020)
│       └── src/
│           ├── routes/
│           │   ├── (auth)/       # signin / signup / reset / verify
│           │   ├── (app)/        # Play (/), workshop, about, prices, account, feedback, /dev/doodle
│           │   ├── r.$code.tsx   # Room page (/r/:code)
│           │   ├── ai.tsx        # 人机对战 (/ai)
│           │   ├── (admin)/      # Admin panel (/panel)
│           │   └── api/          # auth + oRPC handlers
│           ├── components/
│           │   ├── doodle/       # Hand-drawn design system (see its README)
│           │   ├── ui/           # shadcn/ui components
│           │   ├── shared/       # Shared components (logo, dialogs, data-table…)
│           │   └── features/     # Feature-specific components
│           ├── lib/              # auth-client, orpc, seo, utils
│           ├── hooks/
│           └── stores/
│
├── packages/
│   ├── api/                      # oRPC routers (app / panel / common / auth) + services
│   ├── auth/                     # Better Auth configuration + Polar
│   ├── db/                       # Drizzle schema, migrations (single 0000_init.sql), seeds
│   ├── email/                    # React Email templates
│   ├── common/                   # Site constants, shared types and validations
│   └── game/                     # Xiangqi rules, notation, game state, engine, room protocol, piece designs (+ tests)
```

### Game architecture

```
browser ── /r/:code ── WebSocket /api/rooms/:code/ws ──► Worker (src/server.ts)
          (兼容模式) GET  /api/rooms/:code/state   ──►   │  auth: Better Auth session, or ?guest=<id>&name=
                     POST /api/rooms/:code/send    ──►   ▼
                                              GameRoom Durable Object (src/game-server/game-room.ts)
                                              · seats, moves, clocks, chat, designs
                                              · validates every move with @papergenerals/game
                                              · keep-alive {"t":"ping"} → auto-response (does not wake the DO)
                                              · one alarm: clock flags, reconnect grace, poller sweep, idle TTL
                                              · on game end → D1 `games` (战绩; when a registered player took part)
                                              · listed room waiting with one seated player → D1 `open_rooms` row;
                                                deleted on start / leave / expiry (~2 D1 writes per room)
browser ── oRPC app.game.* ── createRoom (RL_ROOM rate limit) / openRooms / roomSummary / me (战绩) / pieceSet.get|save
browser ── home 房间列表 ── app.game.openRooms every 30 s while visible (rooms updated within the last hour)
browser ── oRPC app.ai.quota|polish (RL_AI, 3/day per user, AI_DAILY_GLOBAL_CAP site-wide) ── Workers AI (FLUX.2 klein 4B) → R2 ai/<user>/<id>.png ── GET /media/ai/… (media.ts)
browser ── /signup ── Turnstile widget → x-captcha-response → Better Auth captcha plugin (/sign-up/email)
browser ── /ai ── engine.worker.ts (in-browser engine, no server)
```

- `apps/web/src/game/` — client rendering: `board-scene.ts` (Three.js board), `figure3d.ts` (strokes → 3D tubes), `stickers.ts` / `decor3d.ts` (doodle stickers, 2D + 3D cut-outs; `buildPieceFigure` picks wire or paper), `paper3d.ts` (AI picture → cut-out → paper standee, cached per URL; built-in characters too), `forest-set.ts` (森林套装 characters drawn with rough.js → paper cut-outs, cached per type + side), `capture-fx.ts` / `piece-anim.ts` (capture + idle animations), `art.ts` (hand-drawn canvas helpers), `use-room.ts` (room client: WebSocket, HTTP-polling fallback after a WebSocket failure, same hook API)
- `apps/web/src/game-server/` — `router.ts` (room WebSocket + polling endpoints), `identity.ts` (session/guest identity), `game-room.ts` (incl. `open_rooms` sync), `media.ts` (R2 media for AI art)
- Piece sets (`packages/game/src/design.ts`) are `{ pieces: { [type]: { strokes, decor?: { stickers }, art?: { kind: "paper", url, aiId? } | { kind: "builtin", id: "forest" }, display?: "wire" | "paper" } }, anim: { idle, capture } }` — a `builtin` art is the 森林套装 character of the piece's type (`FOREST_SET` = all 7, the default set for guests, new accounts, the computer and the home demo); an AI `art.url` must be one of our own `/media/ai/<user>/<id>.<png|jpeg|jpg|webp>` images (sets are rendered on the opponent's screen); the older flat `{ [type]: design }` shape (D1 rows, persisted rooms, localStorage) is migrated transparently by `pieceSetDesignsSchema`

- `apps/web/src/components/features/game/` — home (create / join / `open-rooms.tsx` room list), room waiting / HUD / result, workshop, `/ai`
- `packages/game/src/engine/` — built-in xiangqi engine (own code, MIT): mailbox board + Zobrist, PVS alpha-beta with TT / quiescence, levels 新手 → 大师; runs in a Web Worker (`apps/web/src/game/engine.worker.ts`) for 人机对战 at `/ai`. Strength check: `pnpm --filter @papergenerals/game selfplay`
- `docs/design/` — product analysis (方案分析.md) and scene mockups

## Cloudflare 能力

站点按 **Workers 免费计划** 能跑起来的方式设计，详细的额度测算、部署步骤和「流量上来以后再做」清单见 [docs/部署指南.md](docs/部署指南.md)。

| 能力                                                  | 用在哪                                                                                             |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Workers + 静态资源                                    | SSR、API、WebSocket 入口（`apps/web/src/server.ts`）                                               |
| Durable Objects（SQLite 后端，WebSocket Hibernation） | `GameRoom`（每个房间一个，迁移只有 `v1`）                                                          |
| D1 / R2                                               | 账号、对局（战绩）、房间列表 `open_rooms`、棋子套装 / AI 纸片立牌图片                              |
| Workers AI                                            | AI 线稿润色（每人每天 3 次 + 全站每天 `AI_DAILY_GLOBAL_CAP` 张，守住每天 10,000 neurons 免费额度） |
| Turnstile                                             | 只保护邮箱注册（Better Auth captcha 插件，`x-captcha-response`）                                   |
| Rate Limiting 绑定                                    | `RL_AI`：AI 润色每人每分钟 6 次；`RL_ROOM`：开房间每人（游客按 IP）每分钟 10 次；绑定缺失时放行    |

省额度的关键点：

- **兼容模式**：WebSocket 5 秒内连不上或 1 分钟内断 3 次 → 改为每 5 秒 `GET /api/rooms/:code/state` + `POST /api/rooms/:code/send`（同样的身份与消息校验）；15 秒没拉取算离线；标签页隐藏时暂停（对局中改为 12 秒一次），对局结束 3 分钟后停止，空房间久等会放慢再停止。开发时 `?transport=poll` 可强制进入。
- **心跳不唤醒 DO**：房间用 `setWebSocketAutoResponse` 回应 `{"t":"ping"}`；开发环境 `GET /api/rooms/:code/debug` 可以看到心跳不会让 `webSocketMessage` 计数增加。
- **房间只有一个 alarm 且只往前挪**（每次 `setAlarm` 都是一行存储写入）；轮询玩家由 alarm 每 30 秒清理，不用会阻止休眠的 `setTimeout`。
- **房间列表**：只在「上架 / 下架」状态变化时写 D1（每个房间约 2 次写入）；首页只在标签页可见时每 30 秒拉一次。
- **CPU**：免费计划每次请求 10 ms CPU，密码哈希和较重的 SSR 可能触发 1102 —— 上线时建议直接用 $5 的 Workers Paid，或引导用户用邮箱验证码 / 魔法链接登录。
- **聊天节流**在 DO 内存里做（每人每秒 1 条、每分钟 20 条）。

## Getting Started

### Prerequisites

- **Node.js 24+**
- **pnpm 10** (`packageManager` is pinned to `pnpm@10.29.3`; `corepack enable` picks it up)
- A Cloudflare account (only for remote D1 and deploys; local dev runs fully on Wrangler's emulators)

### Setup

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Configure local Worker secrets:

   ```bash
   cp apps/web/.dev.vars.example apps/web/.dev.vars
   ```

   Set at least `BETTER_AUTH_SECRET` (generate with `pnpm dlx @better-auth/cli@latest secret`). See [Environment Variables](#environment-variables) below.
   `apps/web/.env` is only a legacy fallback for plain Node-based tooling.

3. Initialize the local D1 database:

   ```bash
   pnpm run db:migrate   # applies packages/db/src/migrations to apps/web/.wrangler/state
   pnpm run db:seed      # optional: demo users + feedback (resets those tables)
   ```

   Seeded users all use the password `password123`; the admin is `admin@papergenerals.com`.

## Development

```bash
pnpm run dev:web
```

This applies local D1 migrations and then starts Vite on [http://localhost:3020](http://localhost:3020).

### Commands

```bash
# Development
pnpm run dev:web      # Start the web app on :3020 (applies local D1 migrations first)
pnpm run dev          # Run every workspace package's dev script

# Type checking & code quality
pnpm --filter @papergenerals/game test  # rules (perft), repetition, engine, piece designs
pnpm run check-types  # tsgo --noEmit
pnpm run lint         # Oxlint (via Vite+)
pnpm run format       # Oxfmt (via Vite+)
pnpm run check        # lint + format check

# Database
pnpm run db:generate            # Generate a migration from the Drizzle schema (packages/db/src/schema)
pnpm run db:migrate             # Alias of db:migrate:local
pnpm run db:migrate:local       # Apply migrations to local D1 (development env)
pnpm run db:migrate:remote      # Apply migrations to remote D1 (development env)
pnpm run db:migrate:production  # Apply migrations to production D1
pnpm run db:seed                # Reset and seed local D1 with sample data
pnpm run cf-typegen             # Generate Wrangler/Cloudflare runtime types from development env
```

## Environment Variables

### Files and loading

- `apps/web/.dev.vars` holds local Worker secrets (git-ignored; template in `apps/web/.dev.vars.example`).
- Non-secret runtime defaults live in [`apps/web/wrangler.toml`](apps/web/wrangler.toml). In development, `CORS_ORIGIN` and `BETTER_AUTH_URL` are `http://localhost:3020`; in production they are `https://papergenerals.com`.
- Server-side code reads Worker bindings/env first.
- Only variables prefixed with `VITE_` are exposed to the browser. **Never** put secrets in `VITE_` variables.

### Core

| Variable          | Required | Description                                           |
| ----------------- | -------- | ----------------------------------------------------- |
| `CORS_ORIGIN`     | Yes      | Allowed origin for auth and API requests              |
| `BETTER_AUTH_URL` | Yes      | Base URL used by Better Auth for redirects and emails |

### Workers AI

| Variable              | Required | Description                                                                   |
| --------------------- | -------- | ----------------------------------------------------------------------------- |
| `AI_DAILY_GLOBAL_CAP` | Optional | Site-wide AI polish images per day (`[vars]` in `wrangler.toml`, default 100) |
| `AI_MOCK`             | Dev only | `1` echoes the sketch instead of calling Workers AI (never set in production) |

### Database (D1)

- D1 is configured through the `DB` binding in `wrangler.toml` (production database `papergenerals`, development database `papergenerals-dev`).
- Local D1 state is persisted in `apps/web/.wrangler/state`.
- The production `database_id` is a placeholder. Run `pnpm --filter web exec wrangler d1 create papergenerals` and paste the returned id before running remote migrations or deploying.

### Authentication

| Variable               | Required | Description                |
| ---------------------- | -------- | -------------------------- |
| `BETTER_AUTH_SECRET`   | Yes      | Token signing secret       |
| `GITHUB_CLIENT_ID`     | Optional | GitHub OAuth client ID     |
| `GITHUB_CLIENT_SECRET` | Optional | GitHub OAuth client secret |
| `GOOGLE_CLIENT_ID`     | Optional | Google OAuth client ID     |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth client secret |

### Turnstile (email sign-up)

| Variable                  | Required | Description                                                                                  |
| ------------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `TURNSTILE_SECRET_KEY`    | Prod     | Worker secret of your Turnstile widget. Dev without it: Cloudflare's always-pass test secret |
| `VITE_TURNSTILE_SITE_KEY` | Prod     | Public site key, baked in at build time. Dev without it: the always-pass test site key       |

Set both or neither (secret only → sign-ups are rejected for a missing token; site key only → not verified). Test keys: <https://developers.cloudflare.com/turnstile/troubleshooting/testing/>. Scripts that call `/api/auth/sign-up/email` locally must send `x-captcha-response: XXXX.DUMMY.TOKEN.XXXX`.

### Rate limiting

`RL_AI` and `RL_ROOM` are Workers Rate Limiting bindings in `wrangler.toml` (also enforced locally by Miniflare). Pick account-unique `namespace_id`s; without the bindings the code allows everything.

### Email (Resend)

| Variable         | Required | Description                                     |
| ---------------- | -------- | ----------------------------------------------- |
| `EMAIL_USER`     | Yes      | From address for transactional emails           |
| `RESEND_API_KEY` | Yes      | Resend API key (verification, OTP, magic links) |

### Polar billing

| Variable                            | Required | Description                                     |
| ----------------------------------- | -------- | ----------------------------------------------- |
| `POLAR_ACCESS_TOKEN`                | Yes      | Polar organization access token                 |
| `POLAR_WEBHOOK_SECRET`              | Yes      | Verifies webhooks at `/api/auth/polar/webhooks` |
| `POLAR_ENVIRONMENT`                 | Yes      | `sandbox` or `production`                       |
| `POLAR_PRODUCT_PRO_MONTHLY_ID`      | Yes      | Product for checkout slug `pro-monthly`         |
| `POLAR_PRODUCT_PRO_YEARLY_ID`       | Yes      | Product for checkout slug `pro-yearly`          |
| `POLAR_PRODUCT_PRO_PLUS_MONTHLY_ID` | Yes      | Product for checkout slug `pro-plus-monthly`    |
| `POLAR_PRODUCT_PRO_PLUS_YEARLY_ID`  | Yes      | Product for checkout slug `pro-plus-yearly`     |

### Cloudflare R2

The Worker uses native `R2` bindings: bucket `papergenerals` for production and `papergenerals-dev` for development (local dev uses Wrangler's R2 emulator). Create both buckets before deploying. For public media delivery, connect a custom domain to the production bucket and set `VITE_CLOUD_FLARE_R2_URL`.

| Variable                  | Required | Description                       |
| ------------------------- | -------- | --------------------------------- |
| `VITE_CLOUD_FLARE_R2_URL` | Optional | Public base URL for reading media |

### API namespaces

- `app.*`: user-facing APIs (`user`, `feedback`, `game`, `ai`)
- `panel.*`: admin APIs (`user`, `stat`, `feedback`)
- `common.*` / `auth.*`: shared and auth-related endpoints

## Deployment

The Worker is named `papergenerals-web` and is configured in [`apps/web/wrangler.toml`](apps/web/wrangler.toml). Step-by-step guide in Chinese (free-plan quotas, API token permissions, Turnstile, custom domain, staging, China access): [docs/部署指南.md](docs/部署指南.md).

1. Create the D1 database and R2 buckets, then put the real `database_id` into `wrangler.toml`.
2. Apply the schema to the production database (a single migration, `packages/db/src/migrations/0000_init.sql`; the GameRoom Durable Object migration `v1` is applied by `wrangler deploy`):

   ```bash
   pnpm run db:migrate:production
   ```

3. Set production secrets:

   ```bash
   cd apps/web
   wrangler secret put BETTER_AUTH_SECRET
   wrangler secret put TURNSTILE_SECRET_KEY   # plus VITE_TURNSTILE_SITE_KEY at build time
   wrangler secret put RESEND_API_KEY
   wrangler secret put POLAR_ACCESS_TOKEN
   wrangler secret put POLAR_WEBHOOK_SECRET
   ```

4. Build and deploy:

   ```bash
   pnpm run deploy
   ```

## License

[MIT License](LICENSE)
