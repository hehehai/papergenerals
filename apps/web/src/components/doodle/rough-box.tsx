import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { renderRoughPaths } from "./lib/pen";
import {
  ellipsePath,
  hashSeed,
  pillPath,
  type RoughPath,
  rectPath,
  roughPath,
} from "./lib/rough";
import { cn } from "@/lib/utils";

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Seed that is stable across renders (and between SSR and hydration). */
export function useStableSeed(seed?: number | string): number {
  const id = useId();
  if (typeof seed === "number") return Math.max(1, Math.floor(seed));
  return hashSeed(seed ?? id);
}

/** Size of an element, rounded to whole pixels; null until mounted. */
export function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

export type RoughShape = "rect" | "ellipse" | "pill";

export interface RoughBoxProps {
  shape?: RoughShape;
  /** Corner radius for rect (px). */
  radius?: number;
  stroke?: string;
  strokeWidth?: number;
  /** Hachure (or zigzag/solid) fill color; omit for no fill. */
  fill?: string;
  fillStyle?: "hachure" | "zigzag" | "solid" | "cross-hatch" | "dots";
  hachureGap?: number;
  hachureAngle?: number;
  fillWeight?: number;
  /** Flat paper tint drawn under the hachure. */
  bg?: string;
  /** Offset translucent "paper shadow" (mockup `data-shadow`). */
  shadow?: boolean;
  roughness?: number;
  bowing?: number;
  /** Extra, thinner and rougher outline on top (mockup `data-double`). */
  double?: boolean;
  /** Draw single-pass outline instead of rough.js's default double pass. */
  singleStroke?: boolean;
  seed?: number | string;
  /** Inset of the drawn shape from the element edge (px). */
  inset?: number;
  /** Draw on top of the content instead of behind it. */
  front?: boolean;
  className?: string;
  style?: CSSProperties;
}

interface Drawing {
  shadowD: string | null;
  bgD: string | null;
  paths: RoughPath[];
  extra: RoughPath[];
}

function shapePath(
  shape: RoughShape,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
) {
  if (shape === "ellipse")
    return ellipsePath(x + w / 2, y + h / 2, w / 2, h / 2);
  if (shape === "pill") return pillPath(x, y, w, h);
  return rectPath(x, y, w, h, radius);
}

/**
 * Sketchy SVG border/fill that fills its positioned parent and is redrawn when
 * the parent resizes. Renders nothing visible on the server: the first paint
 * uses a CSS fallback border, then rough.js draws on mount.
 *
 * The parent needs `position: relative` (and `isolation: isolate` when the box
 * is drawn behind the content); every doodle component already does that.
 */
export function RoughBox({
  shape = "rect",
  radius = 0,
  stroke = "#2f2b3a",
  strokeWidth = 1.8,
  fill,
  fillStyle = "hachure",
  hachureGap = 5,
  hachureAngle = -41,
  fillWeight = 1.2,
  bg,
  shadow = false,
  roughness = 1.1,
  bowing = 0.8,
  double = false,
  singleStroke = false,
  seed,
  inset = 1,
  front = false,
  className,
  style,
}: RoughBoxProps) {
  const [ref, size] = useElementSize<HTMLSpanElement>();
  const s = useStableSeed(seed);

  const drawing = useMemo<Drawing | null>(() => {
    if (!size || size.w < 2 || size.h < 2) return null;
    const x = inset;
    const y = inset;
    const w = Math.max(1, size.w - inset * 2);
    const h = Math.max(1, size.h - inset * 2);
    const d = shapePath(shape, x, y, w, h, radius);
    // rough.js wobble is absolute, so tone it down on tiny shapes (toggles, knobs).
    const k = Math.min(1, Math.max(0.45, Math.min(w, h) / 36));
    const paths = roughPath(d, {
      stroke: stroke === "none" ? "none" : stroke,
      strokeWidth,
      fill,
      fillStyle,
      hachureGap,
      hachureAngle,
      fillWeight,
      roughness: roughness * k,
      bowing,
      disableMultiStroke: singleStroke,
      seed: s,
    });
    const extra = double
      ? roughPath(d, {
          stroke,
          strokeWidth: strokeWidth * 0.6,
          roughness: roughness * k * 1.4,
          seed: s + 101,
        })
      : [];
    return { shadowD: shadow ? d : null, bgD: bg ? d : null, paths, extra };
  }, [
    size,
    inset,
    shape,
    radius,
    stroke,
    strokeWidth,
    fill,
    fillStyle,
    hachureGap,
    hachureAngle,
    fillWeight,
    roughness,
    bowing,
    singleStroke,
    double,
    shadow,
    bg,
    s,
  ]);

  let content: ReactNode = null;
  if (drawing && size) {
    content = (
      <svg
        className="dd-rough-svg"
        focusable="false"
        height={size.h}
        overflow="visible"
        width={size.w}
      >
        {drawing.shadowD && (
          <path
            d={drawing.shadowD}
            fill="rgba(80,60,30,.13)"
            transform="translate(4,5)"
          />
        )}
        {drawing.bgD && <path d={drawing.bgD} fill={bg} stroke="none" />}
        {renderRoughPaths(drawing.paths, "m")}
        {renderRoughPaths(drawing.extra, "x")}
      </svg>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn("dd-rough", front && "dd-rough-front", className)}
      data-drawn={drawing ? "" : undefined}
      data-shape={shape}
      ref={ref}
      style={
        drawing
          ? style
          : {
              // CSS stand-in until rough.js has measured & drawn.
              ...style,
              borderColor: stroke === "none" ? "transparent" : stroke,
              background: bg,
            }
      }
    >
      {content}
    </span>
  );
}
