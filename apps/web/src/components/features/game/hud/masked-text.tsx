/**
 * A chat line with masked words (内容安全 M1): each `***` the room put in
 * becomes a pencil scribble, like a word crossed out in a notebook.
 */
import { Fragment } from "react";
import { useIntlayer } from "react-intlayer";
import { maskedParts } from "@/game/room-chat";

const SCRIBBLES = [
  "M2 10 L6 4 L9 12 L13 3 L16 13 L20 4 L23 12 L27 3 L30 13 L34 4 L37 11 L40 6",
  "M2 8 L5 13 L9 3 L12 12 L16 4 L19 13 L23 3 L27 12 L30 4 L34 13 L37 5 L40 10",
];

export function MaskedText({ text }: { text: string }) {
  const { masked } = useIntlayer("game-hud").chat;
  return (
    <>
      {maskedParts(text).map((p, i) =>
        p.mask ? (
          <span
            aria-label={masked.value}
            className="mx-0.5 inline-block align-[-0.12em]"
            data-masked=""
            key={i}
            role="img"
          >
            <svg height="0.9em" viewBox="0 0 42 16" width="2.4em">
              <path
                d={SCRIBBLES[i % 2]}
                fill="none"
                stroke="#3d3846"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.4"
              />
              <path
                d={SCRIBBLES[(i + 1) % 2]}
                fill="none"
                opacity="0.55"
                stroke="#3d3846"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.6"
              />
            </svg>
          </span>
        ) : (
          <Fragment key={i}>{p.text}</Fragment>
        )
      )}
    </>
  );
}
