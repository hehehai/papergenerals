/**
 * Colored-pencil decorations ported from docs/design/mockups/doodles.js.
 * Deterministic (fixed seeds), so they render on the server and hydrate
 * without mismatches. Size them with a width class: <Sun className="w-24" />.
 */
import type { CSSProperties, ReactNode } from "react";
import { drawFace, type FaceMood, Pen } from "./lib/pen";
import { ellipsePath as E, type Point } from "./lib/rough";
import { cn } from "@/lib/utils";

type Draw = (p: Pen) => ReactNode[];

const cache = new Map<string, ReactNode[]>();
function drawCached(key: string, seed: number, draw: Draw) {
  const k = `${key}#${seed}`;
  let out = cache.get(k);
  if (!out) {
    out = draw(new Pen(seed));
    if (cache.size > 200) cache.clear();
    cache.set(k, out);
  }
  return out;
}

export interface DecorationProps {
  className?: string;
  style?: CSSProperties;
  /** Accessible name; decorations are aria-hidden without one. */
  title?: string;
  /** Gentle idle motion (disabled under prefers-reduced-motion). */
  animate?: "bob" | "sway" | "spin";
  seed?: number;
}

function Doodle({
  viewBox,
  name,
  draw,
  seed = 7,
  className,
  style,
  title,
  animate,
}: DecorationProps & { viewBox: string; name: string; draw: Draw }) {
  return (
    <svg
      aria-hidden={title ? undefined : true}
      className={cn(
        "pointer-events-none overflow-visible",
        animate && `dd-anim-${animate}`,
        className
      )}
      focusable="false"
      role={title ? "img" : undefined}
      style={style}
      viewBox={viewBox}
    >
      {title && <title>{title}</title>}
      {drawCached(name, seed, draw)}
    </svg>
  );
}

const CREAM = { fill: "#e3b98a", light: "#fdf0da" };

// ---------- drawings ----------

function drawStar(
  p: Pen,
  c: { color?: string; light?: string; stroke?: string } = {}
) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 7.5 : 18;
    pts.push(`${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`);
  }
  return p.blob(`M${pts.join(" L")} Z`, {
    fill: c.color ?? "#f0b020",
    light: c.light ?? "#fde68f",
    stroke: c.stroke ?? "#b98410",
    sw: 1.4,
    gap: 2.6,
  });
}

export function Sun(props: DecorationProps) {
  return (
    <Doodle
      {...props}
      draw={(p) => {
        const out: ReactNode[] = [];
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const r2 = i % 2 ? 46 : 54;
          out.push(
            p.line(
              [
                [Math.cos(a) * 33, Math.sin(a) * 33],
                [Math.cos(a) * r2, Math.sin(a) * r2],
              ],
              { stroke: "#e9a020", sw: 2.4 }
            )
          );
        }
        out.push(
          p.blob(E(0, 0, 27, 27), {
            fill: "#f0b020",
            light: "#fde28a",
            stroke: "#c98a10",
            sw: 1.8,
            gap: 3.2,
          })
        );
        out.push(...drawFace(p, 0, 0, 1.2, "joy"));
        return out;
      }}
      name="sun"
      viewBox="-60 -60 120 120"
    />
  );
}

export function Rainbow(props: DecorationProps) {
  return (
    <Doodle
      {...props}
      draw={(p) => {
        const cols = [
          "#e8584a",
          "#f29a3a",
          "#f3cd45",
          "#7fbf5a",
          "#5a9ad8",
          "#8a6cc8",
        ];
        const out = cols.map((c, i) => {
          const r = 92 - i * 9;
          return p.blob(`M${-r},0 A${r},${r * 0.68} 0 0 1 ${r},0`, {
            stroke: c,
            sw: 5.5,
            rough: 0.8,
          });
        });
        for (const x of [-92, 92])
          out.push(
            p.blob(
              `M${x - 24},6 q-4,-12 8,-12 q2,-10 14,-6 q10,-6 16,4 q12,0 8,12 Z`,
              { light: "#ffffff", stroke: "#8fa6c8", sw: 1.5, rough: 0.8 }
            )
          );
        return out;
      }}
      name="rainbow"
      viewBox="-120 -70 240 84"
    />
  );
}

export function Cloud(props: DecorationProps) {
  return (
    <Doodle
      {...props}
      draw={(p) => [
        p.blob(
          "M-48,14 q-10,-20 10,-22 q2,-20 24,-16 q10,-16 30,-6 q20,-6 22,14 q16,4 6,22 Q0,22 -48,14 Z",
          {
            fill: "#a7c4ea",
            light: "#eaf2ff",
            stroke: "#6f8fc0",
            sw: 1.6,
            gap: 4,
          }
        ),
      ]}
      name="cloud"
      viewBox="-62 -36 124 64"
    />
  );
}

export function Whale(props: DecorationProps) {
  return (
    <Doodle
      {...props}
      draw={(p) => {
        const spouts: [Point, Point][] = [
          [
            [-6, -26],
            [-12, -46],
          ],
          [
            [0, -27],
            [0, -50],
          ],
          [
            [6, -26],
            [12, -46],
          ],
        ];
        const out = spouts.map(([a, b]) =>
          p.line([a, b], { stroke: "#5a9ad8", sw: 2 })
        );
        out.push(
          p.blob(
            "M-55,10 C-58,-22 -20,-30 8,-24 C34,-18 50,-4 52,14 C50,30 20,36 -10,34 C-40,32 -54,26 -55,10 Z",
            {
              fill: "#4a6fc4",
              light: "#bcd0f2",
              stroke: "#2a3f8a",
              sw: 1.8,
              gap: 3.4,
            }
          ),
          p.blob(
            "M50,10 C60,0 70,-10 76,-4 C72,4 68,8 72,18 C64,20 58,18 50,18 Z",
            {
              fill: "#4a6fc4",
              light: "#bcd0f2",
              stroke: "#2a3f8a",
              sw: 1.6,
              gap: 3,
            }
          ),
          p.blob("M-50,16 Q-10,26 40,18 Q20,34 -10,33 Q-40,32 -50,16 Z", {
            light: "#eef4ff",
            stroke: "#2a3f8a",
            sw: 1,
            op: 0.95,
          }),
          ...drawFace(p, -28, 4, 1.1, "happy")
        );
        for (const x of [-60, -20, 30])
          out.push(
            p.plain(`M${x},44 q8,-6 16,0 q8,6 16,0`, {
              stroke: "#8fb4e0",
              strokeWidth: 1.8,
            })
          );
        return out;
      }}
      name="whale"
      viewBox="-80 -60 160 110"
    />
  );
}

export interface StarProps extends DecorationProps {
  color?: "yellow" | "red" | "blue" | "green";
}

const STAR_COLORS = {
  yellow: { color: "#f0b020", light: "#fde68f", stroke: "#b98410" },
  red: { color: "#e8643a", light: "#fbc9a6", stroke: "#a63a1f" },
  blue: { color: "#4357b8", light: "#c9d0f2", stroke: "#232b6e" },
  green: { color: "#7fae5a", light: "#d6ecbf", stroke: "#4f7a34" },
} as const;

export function Star({ color = "yellow", ...props }: StarProps) {
  return (
    <Doodle
      {...props}
      draw={(p) => [drawStar(p, STAR_COLORS[color])]}
      name={`star-${color}`}
      viewBox="-22 -22 44 44"
    />
  );
}

/** String of colored stars hanging in an arc (top of most mockups). */
export function StarGarland(props: DecorationProps) {
  return (
    <Doodle
      {...props}
      draw={(p) => {
        const pts: Point[] = [];
        for (let i = 0; i <= 30; i++)
          pts.push([i * 20, 10 + Math.sin((i / 30) * Math.PI) * 38]);
        const out = [p.curve(pts, { stroke: "#8a7a6a", sw: 1.3 })];
        const cols = [
          STAR_COLORS.red,
          STAR_COLORS.yellow,
          STAR_COLORS.blue,
          STAR_COLORS.green,
        ];
        for (let i = 1; i < 10; i++) {
          const x = i * 60;
          const y = 10 + Math.sin((x / 600) * Math.PI) * 38 + 2;
          out.push(
            p.line(
              [
                [x, y - 2],
                [x, y + 6],
              ],
              { stroke: "#8a7a6a", sw: 1 }
            )
          );
          out.push(
            p.g(
              {
                transform: `translate(${x},${y + 16}) rotate(${((i * 37) % 30) - 15}) scale(.75)`,
              },
              [drawStar(p, cols[i % 4])]
            )
          );
        }
        return out;
      }}
      name="garland"
      viewBox="0 -10 600 90"
    />
  );
}

export function Grass(props: DecorationProps) {
  return (
    <Doodle
      {...props}
      draw={(p) =>
        (
          [
            [[-10, 0], [-14, -16], "#6f9e4a"],
            [[-3, 0], [-3, -22], "#7fae5a"],
            [[4, 0], [8, -18], "#5d8c3c"],
            [[10, 0], [16, -10], "#7fae5a"],
          ] as [Point, Point, string][]
        ).map(([a, b, c]) =>
          p.curve([a, [(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2], b], {
            stroke: c,
            sw: 1.8,
          })
        )
      }
      name="grass"
      viewBox="-20 -26 40 28"
    />
  );
}

export interface FlowerProps extends DecorationProps {
  color?: "pink" | "blue" | "yellow";
}

const FLOWER_COLORS = {
  pink: { color: "#f07a8a", light: "#fcd0d6", stroke: "#b84a5a" },
  blue: { color: "#8ab4f0", light: "#dce8fb", stroke: "#4a6fb0" },
  yellow: { color: "#f3c24a", light: "#fff1c4", stroke: "#a07a10" },
} as const;

export function Flower({ color = "pink", ...props }: FlowerProps) {
  const c = FLOWER_COLORS[color];
  return (
    <Doodle
      {...props}
      draw={(p) => {
        const out = [
          p.curve(
            [
              [0, 22],
              [2, 6],
              [0, -10],
            ],
            { stroke: "#5d8c3c", sw: 1.8 }
          ),
          p.blob("M1,10 q10,-10 14,-2 q-6,8 -14,2 Z", {
            fill: "#7fae5a",
            light: "#cfe8b4",
            stroke: "#4f7a34",
            sw: 1,
            gap: 2,
          }),
        ];
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          out.push(
            p.blob(E(Math.cos(a) * 9, -14 + Math.sin(a) * 9, 6.5, 6.5), {
              fill: c.color,
              light: c.light,
              stroke: c.stroke,
              sw: 1,
              gap: 2.2,
            })
          );
        }
        out.push(
          p.blob(E(0, -14, 5.5, 5.5), {
            fill: "#f0b020",
            light: "#fde68f",
            stroke: "#b98410",
            sw: 1,
            gap: 2,
          })
        );
        return out;
      }}
      name={`flower-${color}`}
      viewBox="-24 -40 48 64"
    />
  );
}

export function Heart(props: DecorationProps) {
  return (
    <Doodle
      {...props}
      draw={(p) => [
        p.blob(
          "M0,14 C-22,0 -18,-16 -6,-14 C-2,-13 0,-9 0,-7 C0,-9 2,-13 6,-14 C18,-16 22,0 0,14 Z",
          {
            fill: "#e8584a",
            light: "#fbc0b8",
            stroke: "#a63a2f",
            sw: 1.4,
            gap: 2.4,
          }
        ),
      ]}
      name="heart"
      viewBox="-20 -18 40 36"
    />
  );
}

export function PaperPlane(props: DecorationProps) {
  return (
    <Doodle
      {...props}
      draw={(p) => [
        p.plain("M-58,22 C-40,26 -30,6 -46,2 C-60,-2 -50,22 -20,14", {
          stroke: "#9a93a0",
          strokeWidth: 1.4,
          strokeDasharray: "4 5",
        }),
        p.blob("M-20,10 L52,-22 L10,22 Z", {
          light: "#ffffff",
          stroke: "#4a5070",
          sw: 1.6,
        }),
        p.blob("M-20,10 L52,-22 L2,6 L4,22 Z", {
          fill: "#c9d0f2",
          light: "#eef0fb",
          stroke: "#4a5070",
          sw: 1.3,
        }),
      ]}
      name="plane"
      viewBox="-60 -30 120 60"
    />
  );
}

/** A fallen acorn: brown nut, criss-crossed cup, a curly stalk. */
export function Acorn(props: DecorationProps) {
  return (
    <Doodle
      {...props}
      draw={(p) => [
        p.blob("M-11,-14 C-12.5,-4 -6,2.5 0,4.5 C6,2.5 12.5,-4 11,-14 Z", {
          fill: "#b9652c",
          light: "#f2c79a",
          stroke: "#6e3a17",
          sw: 1.2,
          gap: 2.6,
        }),
        p.ellipse({
          cx: -5.5,
          cy: -7,
          rx: 1.6,
          ry: 3.2,
          fill: "#fff",
          opacity: 0.7,
        }),
        p.blob("M0,-27 C-0.5,-31 1,-34 4.5,-35.5", {
          stroke: "#6a4525",
          sw: 2.2,
        }),
        p.blob(
          "M-14,-13 C-15,-22 -8,-28 0,-28 C8,-28 15,-22 14,-13 Q10.5,-9.5 7,-13 Q3.5,-9.5 0,-13 Q-3.5,-9.5 -7,-13 Q-10.5,-9.5 -14,-13 Z",
          {
            fill: "#8a5f33",
            light: "#ecd2a6",
            stroke: "#6a4525",
            sw: 1.3,
            gap: 3,
            fs: "cross-hatch",
          }
        ),
      ]}
      name="acorn"
      viewBox="-24 -40 48 48"
    />
  );
}

export interface PencilProps extends DecorationProps {
  color?: "red" | "blue" | "green" | "yellow" | "purple";
}

const PENCIL_COLORS = {
  red: ["#e8643a", "#fbc9a6"],
  blue: ["#4357b8", "#c9d0f2"],
  green: ["#7fae5a", "#d6ecbf"],
  yellow: ["#f0b020", "#fde68f"],
  purple: ["#8a6cc8", "#e2d8f6"],
} as const;

/** Colored pencil (horizontal, tip to the right). Rotate with CSS. */
export function Pencil({ color = "red", ...props }: PencilProps) {
  const [c, light] = PENCIL_COLORS[color];
  return (
    <Doodle
      {...props}
      draw={(p) => [
        p.blob("M-60,-9 L40,-9 L40,9 L-60,9 Z", {
          fill: c,
          light,
          stroke: "#5a4030",
          sw: 1.4,
        }),
        p.blob("M40,-9 L64,0 L40,9 Z", {
          fill: "#e3b98a",
          light: "#fdf0da",
          stroke: "#5a4030",
          sw: 1.3,
          gap: 2.4,
        }),
        p.blob("M57,-2.6 L64,0 L57,2.6 Z", {
          fill: c,
          light: c,
          stroke: "#5a4030",
          sw: 1,
          gap: 1.5,
        }),
        p.blob("M-72,-9 L-60,-9 L-60,9 L-72,9 Q-76,0 -72,-9 Z", {
          fill: "#f08ca0",
          light: "#fcd0d8",
          stroke: "#5a4030",
          sw: 1.3,
          gap: 2.2,
        }),
        p.blob("M-62,-9 L-56,-9 L-56,9 L-62,9 Z", {
          fill: "#a8a8b0",
          light: "#dcdce2",
          stroke: "#5a4030",
          sw: 1.1,
          gap: 1.6,
        }),
      ]}
      name={`pencil-${color}`}
      viewBox="-80 -14 148 28"
    />
  );
}

export interface DoodleFaceProps extends DecorationProps {
  mood?: FaceMood;
}

/** Yellow pencil smiley (chat emoji, avatar fallback). */
export function DoodleFace({ mood = "joy", ...props }: DoodleFaceProps) {
  return (
    <Doodle
      {...props}
      draw={(p) => [
        p.blob(E(0, 0, 18, 18), {
          fill: "#f0b020",
          light: "#fde68f",
          stroke: "#b98410",
          sw: 1.4,
          gap: 3,
        }),
        ...drawFace(p, 0, -2, 1.05, mood),
      ]}
      name={`face-${mood}`}
      viewBox="-22 -22 44 44"
    />
  );
}
