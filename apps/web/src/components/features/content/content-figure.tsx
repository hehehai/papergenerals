/**
 * A diagram of a content page: the picture exported from the 2D board
 * (public/images/content/<id>-<zh|en>.webp, scripts/content-diagrams.mjs)
 * with its alt text and caption, server-rendered.
 */
import type { ReactNode } from "react";
import { useLocale } from "react-intlayer";
import diagrams from "@/content/diagrams.json";
import { figureSrc } from "@/content/types";
import { toLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { CAPTION } from "./typography";

const SIZES = diagrams as Record<
  string,
  { width: number; height: number; variant?: "chess" | "xiangqi" | "shogi" }
>;

/** The game a diagram shows (its picture's name depends on it). */
export const figureVariant = (id: string) => SIZES[id]?.variant ?? "chess";

/** Width and height (CSS px) of a diagram's picture. */
export function figureSize(id: string) {
  return SIZES[id] ?? { width: 480, height: 480 };
}

/** The `<img>` of a diagram (also the stand-in of an interactive board). */
export function FigureImage({
  id,
  alt,
  className,
  eager = false,
}: {
  id: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  const locale = toLocale(useLocale().locale);
  const { width, height } = figureSize(id);
  return (
    <img
      alt={alt}
      className={cn("block h-auto w-full", className)}
      decoding="async"
      height={height}
      loading={eager ? "eager" : "lazy"}
      src={figureSrc(id, figureVariant(id), locale)}
      width={width}
    />
  );
}

export function ContentFigure({
  id,
  alt,
  caption,
  className,
}: {
  id: string;
  alt: string;
  caption?: ReactNode;
  className?: string;
}) {
  const { width } = figureSize(id);
  return (
    <figure
      className={cn("mx-auto mt-8", className)}
      id={`fig-${id}`}
      style={{ maxWidth: width }}
    >
      <div className="overflow-hidden rounded-sm shadow-[0_2px_6px_rgb(80_60_30/0.18)]">
        <FigureImage alt={alt} id={id} />
      </div>
      {caption && (
        <figcaption className={`mt-2.5 text-center ${CAPTION}`}>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
