# Doodle design system (纸上谈兵)

Hand-drawn UI kit for user-facing pages, ported from the mockups in
`docs/design/mockups` (`style.css` + `doodles.js`). Live style guide:
**`/dev/doodle`** (unlisted, `noindex`).

```tsx
import {
  DoodleButton,
  DoodleCard,
  StickyNote,
  Underline,
  Whale,
} from "@/components/doodle";
```

## Principles

- **CSS first.** Paper, sticky notes, tape, badges and highlights are plain CSS
  (`doodle.css`). rough.js is only used where a sketchy outline or hachure fill
  matters (buttons, cards, chips, inputs, toggle, progress, avatar frame) and
  for the decorations.
- **No per-frame JS.** `RoughBox` draws once on mount and again only when the
  element's size changes (ResizeObserver). Seeds come from `useId()`, so lines
  never jump on re-render. On the server it renders an empty layer with a CSS
  fallback border; rough.js draws right after hydration.
- **Decorations and underlines are deterministic** (fixed seeds, rounded path
  data), so they are server-rendered and hydrate without mismatches.
- Motion is CSS only and switched off under `prefers-reduced-motion`.

## Page setup (already done globally)

- `body.pg-paper-theme.paper-grid` is set by `routes/__root.tsx` on every route
  except `/panel`. It forces the light notebook theme (shadcn tokens remapped to
  paper / ink, `dark:` variants disabled), sets ZCOOL KuaiLe as the UI font and
  restyles shadcn dialogs, sheets, dropdowns, popovers, selects, tooltips and
  toasts as paper sheets with ink borders.
- `<PaperOverlay />` (grain + vignette) is rendered once by the root.
- A page or block that should be **ruled** paper instead of grid:
  `<PaperPage variant="ruled" className="min-h-dvh">…</PaperPage>`
  (or the classes `paper-grid` / `paper-ruled` / `paper-plain` / `paper-torn`).

## Tokens (Tailwind)

| Purpose      | Classes                                                                                                                                                                                   |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Paper        | `bg-paper`, `bg-paper-2`, `bg-paper-card`, `bg-paper-white`                                                                                                                               |
| Ink / pencil | `text-ink`, `text-ink-soft`, `text-pencil`, `text-pencil-muted`, `text-faint`                                                                                                             |
| Pencils      | `crayon-{red,blue,yellow,green,pink,purple}` + `-fill` / `-light` / `-line` (e.g. `bg-crayon-red-light`, `text-crayon-red`, `text-crayon-green-text`)                                     |
| Fonts        | `font-brush` (Ma Shan Zheng, big titles), `font-hand` (Long Cang, notes/labels), `font-cute` (ZCOOL KuaiLe, UI + numbers — page default), `font-read` (Google Sans Flex, long paragraphs) |
| Misc         | `shadow-paper`, CSS vars `--dd-*` (see `doodle.css`), `var(--dd-wobble)` wobbly radius                                                                                                    |

Typography guide: titles `font-brush` or `font-hand`, buttons/labels/numbers
KuaiLe (default), handwritten asides `font-hand text-faint`, paragraphs longer
than two lines `font-read`. Keep KuaiLe ≥ 15px.

## Components

```tsx
// Buttons — tones: red|orange blue green yellow purple pink plain ghost; sizes xs sm md lg xl
<DoodleButton tone="red" size="xl" icon={<Pencil color="red" className="-rotate-45" />} hint="约 8 秒" block align="start">快速匹配</DoodleButton>
<DoodleButton render={<Link to="/workshop" />} tone="green">棋子工坊</DoodleButton>   // link with button look
<DoodleButton type="submit" loading={pending}>保存</DoodleButton>                        // disabled → grey pencil look

// Paper
<DoodleCard tape rotate={-1} className="p-6">…</DoodleCard>      // tone: paper | white | ghost | red | blue…, hatched, tape: "top-left" | "corners"
<StickyNote tone="pink" rotate={4}>将军!</StickyNote>             // yellow | blue | green | pink, tape={false}
<Tape position="top-right" />                                     // inside any relative element

// Choices
<DoodleSegmented value={mode} onValueChange={setMode} tone="blue"
  options={[{ value: "ranked", label: "积分赛" }, { value: "friendly", label: "友谊赛" }]} aria-label="对局类型" />
<DoodleSegmented variant="circle" tone="red" outlined={false} … />   // pencil loop around the choice (执子)
<DoodleTabs defaultValue="draw">
  <DoodleTabsList>
    <DoodleTab value="draw">✎ 绘制</DoodleTab>                     // variant: chip | circle | underline
  </DoodleTabsList>
  <DoodleTabsPanel value="draw">…</DoodleTabsPanel>
</DoodleTabs>

// Form
<DoodleInput placeholder="输入房间号" start={<span>🔗</span>} end={<DoodleButton size="sm">复制</DoodleButton>} />
<DoodleTextarea rows={3} />                                         // aria-invalid → red pencil
<DoodleToggle checked={on} onCheckedChange={setOn} label="允许对方用自定义棋子" hint="关掉则双方都用经典棋子" />
<DoodleRange value={v} min={0} max={1} step={0.05} onChange={setV} aria-label="音量" />   // paper track, pencil thumb; onCommit on release
<Swatch color="#e03131" label="红色" selected={c === "#e03131"} onClick={() => setC("#e03131")} /> // hatched colour dot (workshop, avatars)

// Ask (instead of window.confirm / alert — those are banned on user pages)
const ok = await askConfirm({ title: "认输吗？", description: "这一盘就算电脑赢啦。", confirmText: "认输", tone: "danger" });
await askConfirm({ title: "删除？", tone: "danger", onConfirm: () => mutation.mutateAsync() }); // busy until done
await askConfirm({ title: "添加到主屏幕", description: <Steps />, onlyConfirm: true });      // one button
// <ConfirmHost /> is mounted once in routes/__root.tsx (user pages)

// Loading (SVG + CSS, invisible for the first 250 ms, still under reduced motion)
<PageLoader />  <PageLoader label="正在进入房间…" />          // full page: the pencil drawing a 兵 disc
<DoodleLoader label="电脑思考中…" delay={false} />           // inline; tone ink | red | blue
<DoodleButton loading>保存</DoodleButton>                   // LoaderMark in the icon slot

// Status
<DoodleProgress value={72} max={100} bonus={18} label="距书生还差 102 分" height={36} />
<DoodleAvatar src={user.image} name={user.name} size={44} tone="red" />   // falls back to initial / doodle face / `fallback`
<DoodleBadge tone="green">已完成 ✓</DoodleBadge>

// Emphasis
<Underline color="#e0572e">纸上谈兵</Underline>   <Scribble>马5进4</Scribble>   <Highlight>积分赛</Highlight>
<DoodleDivider label="或者" />   <DoodleDivider dashed />

// Decorations (size with a width class; aria-hidden unless `title` is given; animate="bob|sway|spin")
<Sun /> <Rainbow /> <Cloud /> <StarGarland /> <Whale animate="bob" /> <Grass /> <Flower color="blue" />
<PaperPlane /> <Heart /> <Star color="green" /> <Mushroom /> <Pencil color="purple" /> <DoodleFace mood="open" />
```

### Building something new

`RoughBox` is the primitive behind everything rough: put it as the first child
of a `position: relative; isolation: isolate` element.

```tsx
<div className="relative isolate p-4">
  <RoughBox
    shape="ellipse"
    bg="#fff1e2"
    fill="#fbc9a6"
    stroke="#8f3a20"
    hachureGap={6}
    shadow
  />
  …
</div>
```

Props: `shape` (rect | ellipse | pill), `radius`, `stroke`, `strokeWidth`,
`fill` + `fillStyle` (hachure | zigzag | cross-hatch | solid | dots), `hachureGap`,
`bg`, `shadow`, `double`, `roughness`, `seed`, `front` (draw over the content).
Its outline paths carry `data-k="s"` and fills `data-k="f"`, so CSS can recolor
them (see `.dd-field:focus-within`). `TONES` (lib/tones.ts) holds the mockup
pencil palettes; `Pen` (lib/pen.tsx) ports doodles.js' `blob` / `line` /
`curve` for new decorations.

## Legacy `pg-*` classes

`apps/web/src/game/game.css` (`pg-btn`, `pg-card`, `pg-sticky`, `pg-surface`, …)
still works and is used by the game screens. Prefer these components for new
or restyled UI; migrate pages as you redesign them.
