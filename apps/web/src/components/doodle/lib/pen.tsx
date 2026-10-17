/**
 * A tiny React port of the mockups' doodles.js drawing helpers.
 *
 * `blob` = solid light underlay + rough hachure fill + rough outline, which is
 * what gives every doodle its colored-pencil look. Each call bumps the seed, so a
 * drawing made with the same starting seed is identical on server and client.
 */
import type { ReactNode, SVGProps } from "react";
import {
  type Point,
  type RoughPath,
  roughCurve,
  roughLinear,
  roughPath,
} from "./rough";

export const INK = "#2b2430";

export interface BlobOptions {
  /** Hachure color. */
  fill?: string;
  /** Solid underlay color (drawn first, flat). */
  light?: string;
  stroke?: string;
  sw?: number;
  gap?: number;
  rough?: number;
  fw?: number;
  angle?: number;
  bow?: number;
  /** Underlay opacity. */
  op?: number;
  /** rough.js fill style, default hachure. */
  fs?: "hachure" | "solid" | "zigzag" | "cross-hatch" | "dots";
}

export interface StrokeOptions {
  stroke?: string;
  sw?: number;
  rough?: number;
  bow?: number;
  fill?: string;
  gap?: number;
}

export function renderRoughPaths(paths: RoughPath[], key: string): ReactNode[] {
  return paths.map((p, i) => (
    <path
      d={p.d}
      data-k={p.kind}
      fill={p.fill}
      key={`${key}.${i}`}
      stroke={p.stroke}
      strokeLinecap="round"
      strokeWidth={p.strokeWidth}
    />
  ));
}

export class Pen {
  private seed: number;
  private n = 0;

  constructor(seed = 7) {
    this.seed = Math.max(1, Math.floor(seed));
  }

  private key() {
    return `p${this.n++}`;
  }

  private nextSeed() {
    return this.seed++;
  }

  blob(d: string, o: BlobOptions = {}): ReactNode {
    const k = this.key();
    const parts: ReactNode[] = [];
    if (o.light)
      parts.push(
        <path
          d={d}
          fill={o.light}
          key={`${k}.l`}
          opacity={o.op ?? 1}
          stroke="none"
        />
      );
    const paths = roughPath(d, {
      fill: o.fill,
      fillStyle: o.fs ?? "hachure",
      stroke: o.stroke ?? "none",
      strokeWidth: o.sw ?? 1.5,
      hachureGap: o.gap ?? 3.5,
      roughness: o.rough ?? 1,
      fillWeight: o.fw ?? 0.9,
      hachureAngle: o.angle ?? -41,
      bowing: o.bow ?? 0.8,
      seed: this.nextSeed(),
    });
    parts.push(...renderRoughPaths(paths, k));
    return <g key={k}>{parts}</g>;
  }

  line(pts: Point[], o: StrokeOptions = {}): ReactNode {
    const k = this.key();
    const paths = roughLinear(pts, {
      stroke: o.stroke ?? INK,
      strokeWidth: o.sw ?? 1.5,
      roughness: o.rough ?? 0.9,
      bowing: o.bow ?? 1,
      seed: this.nextSeed(),
    });
    return <g key={k}>{renderRoughPaths(paths, k)}</g>;
  }

  curve(pts: Point[], o: StrokeOptions = {}): ReactNode {
    const k = this.key();
    const paths = roughCurve(pts, {
      stroke: o.stroke ?? INK,
      strokeWidth: o.sw ?? 1.5,
      roughness: o.rough ?? 0.9,
      fill: o.fill,
      fillStyle: "hachure",
      hachureGap: o.gap ?? 3,
      seed: this.nextSeed(),
    });
    return <g key={k}>{renderRoughPaths(paths, k)}</g>;
  }

  /** Plain (non-rough) round-capped path. */
  plain(d: string, attrs: SVGProps<SVGPathElement> = {}): ReactNode {
    return (
      <path
        d={d}
        fill="none"
        key={this.key()}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...attrs}
      />
    );
  }

  path(attrs: SVGProps<SVGPathElement>): ReactNode {
    return <path key={this.key()} {...attrs} />;
  }

  ellipse(attrs: SVGProps<SVGEllipseElement>): ReactNode {
    return <ellipse key={this.key()} {...attrs} />;
  }

  circle(attrs: SVGProps<SVGCircleElement>): ReactNode {
    return <circle key={this.key()} {...attrs} />;
  }

  rect(attrs: SVGProps<SVGRectElement>): ReactNode {
    return <rect key={this.key()} {...attrs} />;
  }

  text(content: string, attrs: SVGProps<SVGTextElement>): ReactNode {
    return (
      <text key={this.key()} {...attrs}>
        {content}
      </text>
    );
  }

  g(attrs: SVGProps<SVGGElement>, children: ReactNode[]): ReactNode {
    return (
      <g key={this.key()} {...attrs}>
        {children}
      </g>
    );
  }
}

// ---------- faces (doodles.js `face`) ----------

export type FaceMood =
  | "happy"
  | "joy"
  | "sleepy"
  | "smug"
  | "angry"
  | "open"
  | "worried";

export function drawFace(
  p: Pen,
  x: number,
  y: number,
  s = 1,
  mood: FaceMood = "happy"
): ReactNode[] {
  const out: ReactNode[] = [];
  const eyeDx = 7 * s;
  if (mood === "sleepy" || mood === "joy") {
    for (const dx of [-eyeDx, eyeDx])
      out.push(
        p.plain(
          mood === "joy"
            ? `M${x + dx - 3 * s},${y + 1 * s} Q${x + dx},${y - 3.5 * s} ${x + dx + 3 * s},${y + 1 * s}`
            : `M${x + dx - 3 * s},${y} Q${x + dx},${y + 3 * s} ${x + dx + 3 * s},${y}`,
          { stroke: INK, strokeWidth: 1.6 * s }
        )
      );
  } else {
    for (const dx of [-eyeDx, eyeDx]) {
      out.push(
        p.ellipse({ cx: x + dx, cy: y, rx: 2.7 * s, ry: 3.3 * s, fill: INK })
      );
      out.push(
        p.circle({
          cx: x + dx + 0.9 * s,
          cy: y - 1.3 * s,
          r: 1 * s,
          fill: "#fff",
        })
      );
    }
    if (mood === "smug")
      for (const dx of [-eyeDx, eyeDx])
        out.push(
          p.plain(
            `M${x + dx - 3.5 * s},${y - 2.2 * s} L${x + dx + 3.5 * s},${y - 1.6 * s}`,
            { stroke: INK, strokeWidth: 1.6 * s }
          )
        );
    if (mood === "angry") {
      out.push(
        p.plain(
          `M${x - eyeDx - 3.5 * s},${y - 5.5 * s} L${x - eyeDx + 3 * s},${y - 3.5 * s}`,
          { stroke: INK, strokeWidth: 1.4 * s }
        )
      );
      out.push(
        p.plain(
          `M${x + eyeDx + 3.5 * s},${y - 5.5 * s} L${x + eyeDx - 3 * s},${y - 3.5 * s}`,
          { stroke: INK, strokeWidth: 1.4 * s }
        )
      );
    }
  }
  for (const dx of [-12 * s, 12 * s])
    out.push(
      p.ellipse({
        cx: x + dx,
        cy: y + 5 * s,
        rx: 3.8 * s,
        ry: 2.3 * s,
        fill: "#f08c8c",
        opacity: 0.55,
      })
    );
  if (mood === "open" || mood === "joy")
    out.push(
      p.path({
        d: `M${x - 3 * s},${y + 4 * s} Q${x},${y + 10 * s} ${x + 3 * s},${y + 4 * s} Z`,
        fill: "#c2414b",
      })
    );
  else if (mood === "angry" || mood === "worried")
    out.push(
      p.plain(
        `M${x - 2.5 * s},${y + 6.5 * s} Q${x},${y + 4 * s} ${x + 2.5 * s},${y + 6.5 * s}`,
        { stroke: INK, strokeWidth: 1.3 * s }
      )
    );
  else
    out.push(
      p.plain(
        `M${x - 3 * s},${y + 4 * s} Q${x},${y + 7.5 * s} ${x + 3 * s},${y + 4 * s}`,
        { stroke: INK, strokeWidth: 1.3 * s }
      )
    );
  return out;
}
