import { useIntlayer } from "react-intlayer";
import { cn } from "@/lib/utils";
import { LoaderDots, stripEllipsis } from "./loader";

/**
 * Full-page loading doodle: a colored pencil circles the page and sketches a
 * piece disc (兵) that it then chases away again, with a handwritten
 * 「正在削铅笔…」 (or `label`: 「正在进入房间…」) under it. Plain SVG + CSS
 * (it is also what the server sends for `ssr: false` pages), shown after a
 * short delay so quick loads don't flash it; static under
 * `prefers-reduced-motion`.
 *
 * The words are drawn by CSS (`content: attr(data-label)`): people and
 * screen readers get them as before, but they are not in the HTML text, so
 * crawlers reading the server HTML of a page (home, the `ssr: false`
 * pages' summaries) don't take 「Sharpening pencils」 for page content.
 */
export function PageLoader({
  className,
  label,
}: {
  className?: string;
  /** What we wait for (a trailing 「…」 becomes the bouncing dots). */
  label?: string;
}) {
  const { pageLoading } = useIntlayer("ui-common");
  return (
    <div
      aria-live="polite"
      className={cn("dd-page-loader", className)}
      role="status"
    >
      <svg
        aria-hidden="true"
        className="dd-page-loader-art"
        viewBox="0 0 140 140"
      >
        {/* the paper disc and its shadow */}
        <ellipse cx="72" cy="76" fill="rgb(80 60 30 / 0.10)" rx="46" ry="44" />
        <path
          className="dd-page-loader-disc"
          d="M70.0 26.4C67.2 23.8 85.3 28.9 91.7 32.5C98.0 36.1 104.8 41.6 108.4 47.8C111.9 54.1 113.2 62.6 113.1 70.0C113.1 77.4 111.7 85.7 108.2 92.0C104.6 98.3 98.2 104.4 91.9 107.9C85.5 111.4 77.3 113.1 70.0 113.1C62.7 113.2 54.2 111.7 48.0 108.1C41.8 104.5 36.3 97.9 32.7 91.5C29.1 85.2 26.1 77.2 26.1 70.0C26.1 62.8 28.9 54.7 32.6 48.4C36.4 42.2 42.2 36.3 48.4 32.6C54.6 28.9 62.8 26.4 70.0 26.4Z"
        />
        {/* the ring the pencil draws (pathLength 100 → simple dash maths) */}
        <path
          className="dd-page-loader-ring"
          d="M70.0 18.9C73.4 19.6 83.9 20.5 90.1 23.1C96.4 25.7 102.5 29.8 107.4 34.5C112.3 39.3 117.3 45.4 119.6 51.7C121.8 58.1 121.6 65.8 121.1 72.7C120.6 79.6 119.7 86.9 116.8 93.1C114.0 99.3 109.3 105.4 104.0 109.8C98.8 114.2 91.9 117.3 85.3 119.3C78.7 121.3 71.2 122.7 64.6 121.8C57.9 121.0 51.0 117.9 45.1 114.4C39.3 110.9 33.8 106.3 29.7 101.0C25.5 95.7 22.3 89.1 20.3 82.6C18.4 76.1 17.2 68.5 18.2 61.8C19.2 55.1 22.4 48.1 26.2 42.4C30.0 36.6 35.2 31.5 40.8 27.5C46.4 23.6 53.2 20.2 59.8 18.8C66.5 17.4 77.3 19.2 80.8 19.3"
          pathLength={100}
        />
        <path
          className="dd-page-loader-inner"
          d="M70.0 36.1C68.1 33.9 82.4 37.2 87.3 40.1C92.1 43.0 96.2 48.3 98.9 53.3C101.6 58.3 103.4 64.4 103.6 70.0C103.7 75.6 102.3 82.1 99.6 87.1C96.9 92.1 92.3 97.2 87.4 100.1C82.4 102.9 75.7 104.3 70.0 104.1C64.3 104.0 58.1 102.1 53.1 99.3C48.1 96.5 42.6 92.3 39.9 87.4C37.2 82.5 36.7 75.8 36.7 70.0C36.8 64.2 37.3 57.6 40.1 52.7C42.8 47.9 48.2 43.6 53.2 40.8C58.2 38.1 64.3 36.2 70.0 36.1Z"
        />
        <text className="dd-page-loader-char" x="70" y="84">
          兵
        </text>
        {/* hatching that comes and goes */}
        <g className="dd-page-loader-hatch">
          <path d="M44 92 52 100" />
          <path d="M88 100 98 90" />
          <path d="M40 58 47 49" />
        </g>
        {/* the pencil: its tip sits on the ring's top point and the whole
            group turns around the centre with the stroke */}
        <g className="dd-page-loader-pencil">
          <g transform="translate(70 18) rotate(215)">
            <path
              d="M0 0 9-4.2 9 4.2Z"
              fill="#e3b98a"
              stroke="#5a4030"
              strokeWidth="1.1"
            />
            <path d="M0 0 3.6-1.7 3.6 1.7Z" fill="#e0572e" />
            <rect
              fill="#ffe27a"
              height="8.4"
              rx="1"
              stroke="#5a4030"
              strokeWidth="1.1"
              width="34"
              x="9"
              y="-4.2"
            />
            <path d="M12 -1.4h28" stroke="#f3c24a" strokeWidth="1.4" />
            <rect
              fill="#a8a8b0"
              height="8.4"
              stroke="#5a4030"
              strokeWidth="1"
              width="4.5"
              x="43"
              y="-4.2"
            />
            <path
              d="M47.5-4.2h4.2q2.6 4.2 0 8.4h-4.2Z"
              fill="#f08ca0"
              stroke="#5a4030"
              strokeWidth="1.1"
            />
          </g>
        </g>
      </svg>
      <p className="dd-page-loader-text">
        <span
          className="before:content-[attr(data-label)]"
          data-label={String(
            label === undefined ? pageLoading.value : stripEllipsis(label)
          )}
        />
        <LoaderDots />
      </p>
    </div>
  );
}
