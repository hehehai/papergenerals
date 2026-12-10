/** Doodles of the home page: the title swoosh, the page decorations, the demo board's note. */
import type { Variant } from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";
import {
  Cloud,
  Heart,
  PaperPlane,
  Rainbow,
  Star,
  StarGarland,
  StickyNote,
  Sun,
} from "@/components/doodle";

/** The thick red brush swoosh under the title (mockup 01). */
export function TitleSwoosh() {
  return (
    <svg
      aria-hidden="true"
      className="-mt-1 block h-auto w-[min(26rem,92%)] overflow-visible"
      fill="none"
      viewBox="0 0 420 26"
    >
      <path
        d="M4 13 C 70 5, 150 10, 230 7 S 360 6, 416 9"
        stroke="#e0572e"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <path
        d="M34 20 C 120 15, 220 19, 300 15 S 380 15, 396 14"
        stroke="#e0572e"
        strokeLinecap="round"
        strokeWidth="3"
      />
    </svg>
  );
}

/** Decorations scattered on the page (behind the content). */
export function PageDecor() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <StarGarland className="absolute top-[-6px] left-[40%] hidden w-[30rem] lg:block" />
      <Sun
        animate="spin"
        className="absolute top-0 right-1 w-14 sm:top-2 sm:right-3 sm:w-24 lg:top-3 lg:right-6 lg:w-28"
      />
      <PaperPlane className="absolute top-[9rem] left-[36rem] hidden w-20 lg:block" />
      <Star className="absolute top-[18rem] left-[33rem] hidden w-6 lg:block" />
      <Heart className="absolute top-[19rem] right-[24rem] hidden w-7 xl:block" />
    </div>
  );
}

/** Rainbow, cloud and the note above the demo board (it names the game). */
export function BoardDecor({ variant }: { variant: Variant }) {
  const c = useIntlayer("home");
  const noteByVariant: Record<
    Variant,
    { rotate: number; tone: "pink" | "yellow" | "green"; text: string }
  > = {
    chess: { rotate: 5, tone: "pink", text: c.demoNote.chess.value },
    xiangqi: { rotate: -7, tone: "yellow", text: c.demoNote.xiangqi.value },
    shogi: { rotate: -3, tone: "green", text: c.demoNote.shogi.value },
  };
  const note = noteByVariant[variant];
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 left-[8%] hidden w-[min(15rem,60%)] lg:block"
      >
        <Rainbow className="w-full" />
      </div>
      <Cloud className="pointer-events-none absolute top-[5.5rem] right-[6%] hidden w-20 lg:block" />
      <StickyNote
        aria-hidden="true"
        className="pg-note-swap absolute -top-5 -left-2 z-20 px-4 py-1 text-[1.6rem] whitespace-nowrap lg:top-[7.2rem] lg:left-[38%]"
        data-variant={variant}
        key={variant}
        rotate={note.rotate}
        tone={note.tone}
      >
        {/* drawn by CSS: a decoration, not page text for crawlers */}
        <span
          className="before:content-[attr(data-note)]"
          data-note={note.text}
        />
      </StickyNote>
    </>
  );
}
