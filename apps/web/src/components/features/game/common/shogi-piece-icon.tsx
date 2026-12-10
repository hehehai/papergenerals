import {
  isPromotedShogiPiece,
  type PieceType,
  type Side,
} from "@papergenerals/game";
import { useSyncExternalStore } from "react";
import {
  loadShogiFace,
  onShogiFaceChange,
  type ShogiFaceStyle,
} from "@/game/prefs";
import {
  PROMOTED_CROWN_PATH,
  SHOGI_KOMA_SVG_POINTS,
  SHOGI_PALETTE,
  shogiIntlHint,
  shogiKanjiPath,
} from "@/game/shogi-faces";

/** Subscribe to the device's Shogi piece face style ("kanji" | "intl"). */
export function useShogiFaceStyle(): ShogiFaceStyle {
  return useSyncExternalStore(
    onShogiFaceChange,
    loadShogiFace,
    () => "kanji" as const
  );
}

/**
 * Pure vector Shogi koma icon (pentagon + hand-drawn kanji SVG path or
 * international movement-dot icon). Zero font dependency.
 */
export function ShogiPieceIcon({
  type,
  side,
  faceStyle,
  className = "size-8",
}: {
  type: PieceType;
  side: Side;
  faceStyle?: ShogiFaceStyle;
  className?: string;
}) {
  const liveStyle = useShogiFaceStyle();
  const style = faceStyle ?? liveStyle;
  const pal = SHOGI_PALETTE[side];
  const promoted = isPromotedShogiPiece(type);
  const ink = promoted ? pal.promotedInk : pal.ink;

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 100 100"
    >
      <polygon
        fill={promoted ? pal.promotedFill : pal.fill}
        points={SHOGI_KOMA_SVG_POINTS}
        stroke={pal.border}
        strokeLinejoin="round"
        strokeWidth={promoted ? 4.4 : 3.8}
      />
      <polygon
        fill="none"
        opacity={promoted ? 0.42 : 0.25}
        points="50,11 78,25 85,89 15,89 22,25"
        stroke={promoted ? pal.promotedInk : pal.border}
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
      {promoted && <path d={PROMOTED_CROWN_PATH} fill={pal.crown} />}
      {style === "kanji" ? (
        <path
          d={shogiKanjiPath(type, side)}
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={
            type === "+R" || type === "S" || type === "N" ? 4.8 : 5.6
          }
        />
      ) : (
        <IntlGlyph accent={pal.border} ink={ink} type={type} />
      )}
    </svg>
  );
}

function IntlGlyph({
  type,
  ink,
  accent,
}: {
  type: PieceType;
  ink: string;
  accent: string;
}) {
  const hint = shogiIntlHint(type);
  const ox = 50;
  const oy = 56;
  return (
    <g>
      <path d={hint.emblem} fill={ink} opacity={0.88} />
      {hint.steps.map(([dx, dy]) => (
        <circle
          cx={ox + dx * 25}
          cy={oy + dy * 25}
          fill={ink}
          key={`s${dx},${dy}`}
          r={4.2}
        />
      ))}
      {hint.rays.map(([dx, dy]) => {
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;
        const x0 = ox + ux * 15;
        const y0 = oy + uy * 15;
        const x1 = ox + ux * 29;
        const y1 = oy + uy * 29;
        const ax = -ux * 6.5;
        const ay = -uy * 6.5;
        const px = -uy * 4.2;
        const py = ux * 4.2;
        return (
          <g key={`r${dx},${dy}`}>
            <line
              stroke={ink}
              strokeLinecap="round"
              strokeWidth={3.2}
              x1={x0}
              x2={x1}
              y1={y0}
              y2={y1}
            />
            <polygon
              fill={ink}
              points={`${x1},${y1} ${x1 + ax + px},${y1 + ay + py} ${x1 + ax - px},${y1 + ay - py}`}
            />
          </g>
        );
      })}
      {hint.knight &&
        ([-1, 1] as const).map((sx) => {
          const tx = ox + sx * 22;
          const ty = oy - 26;
          return (
            <g key={`k${sx}`}>
              <path
                d={`M${ox + sx * 6} ${oy - 8} Q${ox + sx * 8} ${oy - 22} ${tx} ${ty}`}
                stroke={accent}
                strokeLinecap="round"
                strokeWidth={2.6}
              />
              <circle cx={tx} cy={ty} fill={ink} r={4.3} />
            </g>
          );
        })}
    </g>
  );
}
