# 棋子导出（独立 SVG）

把站里的套装导出成一个个独立的 SVG 文件，命名按 lichess（国际象棋）和 pychess-variants（象棋）的习惯，
给「开放一套棋子」做准备用。一般导出放在仓库外；**开放的森林套装（CC BY 4.0）**由 `forest-pack.mjs`
导出到 `apps/web/public/pieces/`（进 git，带 LICENSE.txt 和 README.md），见 docs/套装与贴纸开发.md §7。

## 怎么跑

```bash
source ~/helper/.pg-env.sh            # 或：export PATH=~/.local/node24/bin:~/bin-pg:$PATH
cd apps/web                           # 在 apps/web 里跑：tsx 要用它的 tsconfig（@/ 路径）
pnpm exec tsx ../../tools/piece-export/export.ts --sets forest,dinos,classic --out /tmp/pg-piece-export
cd ../..
node tools/piece-export/preview.mjs --in /tmp/pg-piece-export --sets forest,dinos,classic --all
```

`export.ts` 的选项：

| 选项         | 默认                   | 说明                                                                            |
| ------------ | ---------------------- | ------------------------------------------------------------------------------- |
| `--sets`     | `forest,dinos,classic` | 套装 id（`apps/web/src/game/sets/<id>.ts`），外加 `classic`（经典棋子）         |
| `--out`      | `/tmp/pg-piece-export` | 输出目录（放仓库外）；每套先清空再写                                            |
| `--palette`  | `site`                 | `site` = 站里的红 / 蓝；`bw` = 象牙白 / 墨黑（给国际象棋用，输出到 `<id>-bw/`） |
| `--digits`   | `1`                    | 坐标保留几位小数（角色坐标单位约 1/100 画布，1 位足够）                         |
| `--pad`      | `1.2`                  | 45×45 方框里留的边                                                              |
| `--no-hanzi` |                        | 角色套装不出 `xiangqi-hanzi/`                                                   |

`preview.mjs` 需要 playwright-core + Chromium（和 `apps/web/scripts/perf/lib.mjs` 一样：
`PLAYWRIGHT_CORE=/path/to/playwright-core`，`CHROME=` 可选，默认 `~/.cache/ms-playwright/chromium-1248`）。

## 输出

```
<out>/<set>/chess/wK.svg wQ wR wB wN wP bK bQ bR bB bN bP      ← lichess 命名（white = 站里的红方）
<out>/<set>/xiangqi/red_king.svg … black_pawn.svg              ← pychess 命名（king advisor elephant horse chariot cannon pawn）
<out>/<set>/xiangqi-hanzi/…                                    ← 角色套装：角色 + 右下角一个汉字小圆片
<out>/classic/chess/     经典国际象棋剪影（白方空心、黑方实心）
<out>/classic/chess-disc/ 剪影画在纸圆片上（站里的经典棋子）
<out>/classic/xiangqi/   汉字圆片（站里的经典棋子）
<out>/previews/<set>.png  总览：国际象棋开局 + 浅 / 深格各一排；象棋开局 + 浅 / 深底各一排
<out>/previews/all-sets.png  （--all）所有导出的套装各一排
```

pychess 的象棋子集合里两种命名都有（`2dhanzi/RK.svg` 这种，和 Ka、ct2w、ct3、eventhanzi 等用的 `red_king.svg` 这种；ct2 是 `red_king2.svg`），多数用 `red_king.svg`；
真要提交时再看对方当时的约定（翻面象棋还要 `red_covered.svg` / `black_covered.svg`，这里没出）。

每个 SVG：`viewBox="0 0 45 45"`，没有外部引用、没有 `<text>` / `<image>` / 字体（汉字是字形轮廓转成的 path），
只有 `<path>`、`<g>` 和内部的 `<clipPath>`（`clip-path="url(#k0)"`）。`preview.mjs` 会检查这些，
并把每个文件单独当 `<img>` 画一遍，确认不是空白。

## 原理

- **角色套装**：`svg-canvas.ts` 是一个只会记录的假 `CanvasRenderingContext2D`（路径、填充、描边、裁剪、变换、透明度）
  加一个 rough.js 的替身（`rough.generator()` + `toPaths`，选项和随机种子同站里一样）。套装的 `Body` 代码原样跑三遍，
  和 `sets/cutout.ts` 一样：墨色轮廓（粗描边 = 外扩）、白色剪纸边、彩铅画——三层叠成一个 SVG，剪纸白边也是矢量的。
  画出来的线条和站里的 canvas 一笔不差（同样的种子）。
- **经典棋子**：直接调 `game/art/pencil.ts`、`game/art/pieces.ts` 的 `chessGlyph` / `hatch` / `pencilCircle` / `scrawl`；
  `scrawl` 的汉字由 `hanzi.ts` 用马善政体（OFL-1.1，和 `scripts/fonts.mjs` 同一个固定版本的 TTF，缓存在
  `apps/web/node_modules/.cache/pg-fonts/`）经 harfbuzzjs 转成轮廓。圆片在站里是方形贴图贴在 3D 圆柱上，这里改成一张圆纸。
- **排版**：同一种棋的棋子共用一个缩放（最高的那个顶满 45 格减边距），太宽的单独缩小；水平居中，站在同一条底线上。
- 不改站点代码；只 import 站里的模块。
