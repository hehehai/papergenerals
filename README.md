# Paper Generals · 纸上谈兵

Chinese chess, doodled on notebook paper — draw your own pieces and play friends with a link.

画在笔记本上的中国象棋：亲手画棋子，发个链接就能和朋友对弈。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Features

- **3D xiangqi on notebook paper**: Three.js board drawn in pencil / colored pencil, line "boil", hop-and-squash moves, dotted ink trails, captured pieces napping beside the board
- **Share-a-link rooms**: one Cloudflare Durable Object per room (WebSocket hibernation), server-authoritative rules, clocks (5+3 / 10+5 / 15+10), draw offers, resign, rematch with side swap, chat, spectators, 90 s reconnect grace
- **森林套装 (default pieces)**: colored-pencil cartoon characters — crowned owl 帅/将, bee guards 仕/士, little elephants 相/象, horses 马, carts 车, cannons 炮, mushroom soldiers 兵/卒 — in vermilion vs ballpoint blue, standing on the discs as paper standees. Drawn on the client with rough.js (deterministic, no network) and shared by all 32 pieces; also available as 2D illustrations (`<PieceCharacter type side size />`)
- **Piece workshop (棋子工坊)**: start from a built-in set (森林套装 / 线条套装 / 经典棋子) and switch each piece between its character (角色), your own drawing (自绘) and AI art; draw any piece as vector strokes; every stroke becomes a 3D colored-pencil "wire" sculpture standing on the classic disc (the Chinese character always stays readable). Sets sync to the account and to your opponent in the room
- **Decorations (装饰)**: stick doodle stickers (top hat, crown, flower, bow, scarf, glasses, star, heart, sprout, moustache) on drawn or classic pieces — paper cut-outs in 3D — and pick set-wide idle (呼吸 / 摇摆 / 跳跳 / 不动) and capture animations (墨迹涂掉 / 纸团飞走 / 橡皮擦除, played by the capturing side's set). 「只看经典棋子」 hides them
- **AI 线稿润色**: signed-in players turn a piece's doodle into a colored-pencil / crayon / ink-and-wash illustration (Cloudflare Workers AI, FLUX.2 klein); the picture is cut out (background removed, white border, ink outline) and stands on the disc as a paper standee (纸片立牌, L1.5). Per piece 线条版 / AI 纸片版 toggle; daily quota per plan (`aiPolishPerDay`, 精绘 for members); `AI_MOCK=1` echoes the sketch locally
- **Accounts & ratings**: Better Auth (email/password, email OTP, magic link, GitHub, Google); guests can play friendly games; ranked games use Glicko-2 with ranks 白纸 → 铅笔 → 墨客 → 书生 → 丹青 → 谈兵宗师 and a leaderboard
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
│           │   ├── (app)/        # Play (/), workshop, leaderboard, about, prices, account
│           │   ├── (admin)/      # Admin panel (/panel)
│           │   └── api/          # auth + oRPC handlers
│           ├── components/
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
│   ├── db/                       # Drizzle schema, migrations, seeds
│   ├── email/                    # React Email templates
│   ├── common/                   # Site constants, shared types and validations
│   └── game/                     # Xiangqi rules, notation, game state, Glicko-2, room protocol, piece designs (+ tests)
```

### Game architecture

```
browser ── /r/:code ── WebSocket /api/rooms/:code/ws ──► Worker (src/server.ts)
                                                         │  auth: Better Auth session, or ?guest=<id>&name=
                                                         ▼
                                              GameRoom Durable Object (src/game-server/game-room.ts)
                                              · seats, moves, clocks (alarms), chat, designs
                                              · validates every move with @papergenerals/game
                                              · on game end → D1: games, user_ratings (Glicko-2)
browser ── oRPC app.game.* ── createRoom / me / leaderboard / pieceSet.get|save
browser ── oRPC app.ai.quota|polish ── Workers AI (FLUX.2 klein) → R2 ai/<user>/<id>.png ── GET /media/ai/… (media.ts)
browser ── 快速匹配 ── WebSocket /api/match/ws?mode=&tc= ──► Matchmaker Durable Object (src/game-server/matchmaker.ts)
                                              · one global queue; entries live in socket attachments (hibernation-safe)
                                              · pairs same mode + time control (ranked: rating window ±100 → ±500)
                                              · on a pair: GameRoom.init(code, …, { reserved: [a, b] }) → {t:"matched", code}
```

- `apps/web/src/game/` — client rendering: `board-scene.ts` (Three.js board), `figure3d.ts` (strokes → 3D tubes), `stickers.ts` / `decor3d.ts` (doodle stickers, 2D + 3D cut-outs; `buildPieceFigure` picks wire or paper), `paper3d.ts` (AI picture → cut-out → paper standee, cached per URL; built-in characters too), `forest-set.ts` (森林套装 characters drawn with rough.js → paper cut-outs, cached per type + side), `capture-fx.ts` / `piece-anim.ts` (capture + idle animations), `art.ts` (hand-drawn canvas helpers), `use-room.ts` (WebSocket client), `use-matchmaking.ts` (quick-match client)
- `apps/web/src/game-server/` — `router.ts` (WebSocket upgrades), `identity.ts` (session/guest identity + rating lookup), `game-room.ts`, `matchmaker.ts`, `media.ts` (R2 media for AI art); pairing rules are pure functions in `packages/game/src/matchmaking.ts`
- Piece sets (`packages/game/src/design.ts`) are `{ pieces: { [type]: { strokes, decor?: { stickers }, art?: { kind: "paper", url, aiId? } | { kind: "builtin", id: "forest" }, display?: "wire" | "paper" } }, anim: { idle, capture } }` — a `builtin` art is the 森林套装 character of the piece's type (`FOREST_SET` = all 7, the default set for guests, new accounts, the computer and the home demo); an AI `art.url` must be one of our own `/media/ai/<user>/<id>.<png|jpeg|jpg|webp>` images (sets are rendered on the opponent's screen); the older flat `{ [type]: design }` shape (D1 rows, persisted rooms, localStorage) is migrated transparently by `pieceSetDesignsSchema`
- `apps/web/src/components/features/game/` — home/lobby, room HUD, workshop, leaderboard
- `packages/game/src/engine/` — built-in xiangqi engine (own code, MIT): mailbox board + Zobrist, PVS alpha-beta with TT / quiescence, levels 新手 → 大师; runs in a Web Worker (`apps/web/src/game/engine.worker.ts`) for 人机对战 at `/ai`. Strength check: `pnpm --filter @papergenerals/game selfplay`
- `docs/design/` — product analysis (方案分析.md) and scene mockups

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
pnpm --filter @papergenerals/game test  # rules (perft), repetition, Glicko-2, protocol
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

- `app.*`: user-facing APIs (`user`, `feedback`)
- `panel.*`: admin APIs (`user`, `stat`, `feedback`)
- `common.*` / `auth.*`: shared and auth-related endpoints

## Deployment

The Worker is named `papergenerals-web` and is configured in [`apps/web/wrangler.toml`](apps/web/wrangler.toml).

1. Create the D1 database and R2 buckets, then put the real `database_id` into `wrangler.toml`.
2. Apply the schema to the production database:

   ```bash
   pnpm run db:migrate:production
   ```

3. Set production secrets:

   ```bash
   cd apps/web
   wrangler secret put BETTER_AUTH_SECRET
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
