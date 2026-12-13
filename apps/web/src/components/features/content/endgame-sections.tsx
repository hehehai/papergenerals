/** The two lone-king mates share a layout, not their positions or dictionaries. */
import type { ReactNode } from "react";
import type { useIntlayer } from "react-intlayer";
import { LocalizedLink } from "@/components/i18n/localized-link";
import type { Figure, Puzzle } from "@/content/types";
import { cn } from "@/lib/utils";
import { aiLinkRel, aiSearch } from "./ai-link";
import { ArticleSection } from "./article-layout";
import { BoardIsland, ISLAND_BUTTON } from "./board-island";
import { ContentFigure } from "./content-figure";
import { Paragraphs } from "./rich-text";
import { CAPTION, H3, H4, PROSE_SM, SUMMARY } from "./typography";

type Text = { value: string };
type UI = ReturnType<typeof useIntlayer<"content-ui">>;

/** Each insertion follows the first `after` paragraphs, in the order given. */
export function EndgameSections({
  sections,
  places,
}: {
  sections: readonly {
    id: ReactNode;
    heading: ReactNode;
    paragraphs: readonly Text[];
  }[];
  places: Record<string, { after: number; body: ReactNode }[]>;
}) {
  return sections.map((s) => {
    const id = String(s.id);
    let shown = 0;
    const out = places[id]?.map(({ after, body }, i) => {
      const before = s.paragraphs.slice(shown, after);
      shown = Math.max(shown, after);
      return (
        <div key={i}>
          <Paragraphs items={before} />
          {body}
        </div>
      );
    });
    return (
      <ArticleSection heading={s.heading} id={id} key={id}>
        {out}
        <Paragraphs items={s.paragraphs.slice(shown)} />
      </ArticleSection>
    );
  });
}

/** Only keys with both a position and translated words can be used. */
export function endgameBlocks<F extends string, P extends string>(
  ui: UI,
  c: {
    figures: Record<F, { alt: Text; caption: ReactNode }>;
    puzzles: Record<P, { title: ReactNode; alt: Text; hint: ReactNode }>;
    hintLabel: ReactNode;
    answerLabel: ReactNode;
    practice: { fastest: (params: { n: string }) => ReactNode };
  },
  positions: Record<NoInfer<F>, Figure>,
  puzzles: Record<P, Puzzle & { san: string }>
) {
  const figure = (key: F) => {
    const words = c.figures[key];
    return (
      <ContentFigure
        alt={words.alt.value}
        caption={words.caption}
        id={positions[key].id}
        key={key}
      />
    );
  };

  const puzzle = (key: P, anchor = false) => {
    const p = puzzles[key];
    const words = c.puzzles[key];
    return (
      <div id={anchor ? p.id : undefined} key={key}>
        <h3 className={`mt-10 ${H3}`}>{words.title}</h3>
        <BoardIsland
          alt={words.alt.value}
          caption={
            <details className={`mt-1 ${PROSE_SM}`}>
              <summary className={SUMMARY}>
                {c.hintLabel} / {c.answerLabel}
              </summary>
              <p className="mt-1">
                {c.hintLabel}
                {ui.colon}
                {words.hint}
              </p>
              <p>
                {c.answerLabel}
                {ui.colon}
                <strong>{p.san}</strong>
              </p>
            </details>
          }
          fen={p.fen}
          figure={p.id}
          mode={{ kind: "puzzle", solution: p.solution, answer: p.san }}
          variant="chess"
        />
      </div>
    );
  };

  const figures = (...keys: F[]) =>
    keys.length === 1 ? (
      keys.map(figure)
    ) : (
      <div className="content-wide mt-2 grid gap-x-8 sm:grid-cols-2">
        {keys.map(figure)}
      </div>
    );
  const practice = (
    p: { figure: Figure; mateIn: number },
    words: { title: ReactNode; text: ReactNode },
    alt: string
  ) => {
    return (
      <div className="mx-auto mt-10 max-w-[600px]" key={p.figure.id}>
        <h3 className={H4}>{words.title}</h3>
        <p className={`mt-1 ${PROSE_SM}`}>{words.text}</p>
        <ContentFigure alt={alt} className="mt-4" id={p.figure.id} />
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
          <span className={CAPTION}>
            {c.practice.fastest({ n: String(p.mateIn) })}
          </span>
          <LocalizedLink
            className={cn(ISLAND_BUTTON, "text-crayon-blue")}
            data-testid="practice-ai"
            rel={aiLinkRel()}
            search={aiSearch("chess", p.figure.fen, "r")}
            to="/ai"
          >
            {ui.island.continueAi}
          </LocalizedLink>
        </div>
      </div>
    );
  };
  return { figures, puzzle, practice };
}
