# Asset, Content & Brand Licensing

While the **source code** of Paper Generals is licensed under the [Apache License 2.0](LICENSE), the visual artwork, piece sets, printable PDFs, editorial content, and branding in this repository are governed by separate terms below.

---

## 1. Source Code — Apache-2.0

All software source code in this repository (unless specifically excluded below) is licensed under the [Apache License 2.0](LICENSE), including:

- Game rules, move validation, and custom built-in engines for Xiangqi and Chess (`packages/game/`)
- Web application, API, Durable Objects room server, database schema, and email templates (`apps/web/`, `packages/`)
- Web Audio API synthesized sound effects and background music (`apps/web/src/game/audio/`)
- Build, verification, and SVG export tools (`scripts/`, `tools/`)

## 2. Forest Friends Piece Set (SVG Export Pack) — CC BY 4.0

The exported **Forest Friends** piece SVGs and preview images in `apps/web/public/pieces/` (56 SVGs covering Chess, Xiangqi, and Jieqi covered pieces) are licensed under **[Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)**.

- Full terms & attribution format: see [`apps/web/public/pieces/LICENSE.txt`](apps/web/public/pieces/LICENSE.txt) and <https://papergenerals.com/pieces>.
- Suggested credit: `Forest Friends pieces by Paper Generals (papergenerals.com/pieces), CC BY 4.0 – creativecommons.org/licenses/by/4.0/`

## 3. Printable PDFs — Free for Home & School Use (Non-Commercial)

The printable PDFs in `apps/web/public/printables/` (28 files, A4 & US Letter) may be freely downloaded, printed, photocopied, and distributed for **home, school, Chinese school, and chess club use**.

- **Do not sell** or commercially redistribute these PDFs.
- See <https://papergenerals.com/printables> for details.

## 4. Other Artwork, Editorial Content & Branding — All Rights Reserved

Copyright © 2026 hehehai (Paper Generals). **All rights reserved** for the following assets, which are kept in this repository so the application can be built and run as a whole, and are **not** licensed under Apache-2.0 or CC BY 4.0:

- The other **11 built-in piece sets** (`apps/web/src/game/sets/` except the Forest Friends artwork exported under CC BY 4.0)
- **30 chat stickers/emotes** and notebook doodles (`apps/web/src/game/emotes/`, `apps/web/src/game/art/`)
- **Illustrations, diagrams, and images** in `apps/web/public/images/` (including the 28 history timeline illustrations, board diagrams, printable previews, and Open Graph images)
- **Press kit materials** in `apps/web/public/press/` (may be used to write about, review, or list Paper Generals per <https://papergenerals.com/press>)
- **Original bilingual editorial content** (rules guides, checkmates, tactics, endgames, openings, classic game annotations, history articles, and interactive tutorial scripts)
- **Trademarks & branding**: the names **"Paper Generals"** and **"纸上谈兵"**, and the Paper Generals logo

If you fork or self-host this project, please replace the branding and non-open artwork with your own (or use the CC BY 4.0 Forest Friends set with attribution). For licensing inquiries, contact `york@papergenerals.com`.

## 5. Third-Party Assets

- **Sound effects** (`apps/web/public/audio/*.mp3`): Kenney Interface/Impact/Audio packs, licensed under **CC0 1.0** (see [`docs/音频授权.md`](docs/音频授权.md)).
- **Fonts**: Ma Shan Zheng, Long Cang, ZCOOL KuaiLe, and other bundled web fonts are licensed under **SIL Open Font License 1.1 (OFL-1.1)**.
- **Open-source dependencies**: Managed via `pnpm` (MIT, Apache-2.0, BSD-2-Clause, ISC, etc.; no GPL/AGPL dependencies).

## 6. AI-Assisted Creation Disclosure

In the spirit of transparency (consistent with <https://papergenerals.com/about> and <https://papergenerals.com/pieces>):

- The character pieces, stickers, and doodles are drawn in code in a colored-pencil style; their visual designs, drawing code, and much of the website's code were written with AI assistance and reviewed/curated by the author (`hehehai`).
- The 28 timeline illustrations on the Chess & Xiangqi history pages were generated with AI and curated by the author.
