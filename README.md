# Paper Generals · 纸上谈兵

Chinese chess, doodled on notebook paper — draw your own pieces and play friends with a link.

画在笔记本上的中国象棋：亲手画棋子，发个链接就能和朋友对弈。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Features

- **3D xiangqi on notebook paper**: the board and pieces look drawn in pencil and ballpoint pen _(in progress)_
- **Share-a-link rooms**: open a room, send the link, and play in real time _(in progress)_
- **Piece workshop (棋子工坊)**: draw your own custom pieces _(in progress)_
- **Accounts & ratings**: Better Auth (email/password, email OTP, magic link, GitHub, Google), with a rating leaderboard _(in progress)_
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
│   └── common/                   # Site constants, shared types and validations
```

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
