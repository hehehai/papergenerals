/**
 * /tactics/chess/pin 牵制, /tactics/chess/skewer 串击 and
 * /tactics/chess/discovered-attack 闪击 (fourth batch, project
 * threads/50.md): the idea in a few sections with their pictures, five
 * 「试一试」 boards (lichess puzzles, CC0), 快问快答 and 「接下来」. One body for
 * the three pages; each page reads its own dictionary (keys must be
 * literal). Data: src/content/tactics/lines.ts.
 */
import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import { LINE_PAGES, type LinePageId } from "@/content/tactics/lines";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection } from "./article-layout";
import { ContentFigure } from "./content-figure";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { Paragraphs, Rich } from "./rich-text";
import { PuzzleBoard } from "./tactics-page";

type Words = ReturnType<typeof useIntlayer<"tactics-pin-page">>;

function TacticLinePage({ id, c }: { id: LinePageId; c: Words }) {
  const ui = useIntlayer("content-ui");
  const page = LINE_PAGES[id];
  const toc = [
    ...c.sections.map((s) => ({ id: String(s.id), label: s.heading.value })),
    { id: "puzzles", label: c.puzzlesHeading.value },
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: "next", label: c.next.heading.value },
  ];
  const labels = {
    hint: c.hintLabel,
    answer: c.answerLabel,
    source: c.sourceLabel,
    colon: ui.colon,
  };
  const figureWords = (figureId: string) =>
    c.figures.find((f) => String(f.id) === figureId)!;
  return (
    <ArticleLayout
      byline="stockfish"
      about={[gameThing("chess")]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
        { name: ui.crumbs.tactics.value, path: "/tactics/chess" },
      ]}
      description={c.meta.description.value}
      figures={page.figures.map((f) => f.figure.id)}
      lead={<Rich text={c.lead.value} />}
      path={page.path}
      title={c.title.value}
      toc={toc}
    >
      {c.sections.map((s) => {
        const sectionId = String(s.id);
        const here = page.figures.filter((f) => f.section === sectionId);
        let shown = 0;
        const parts: ReactNode[] = here.map((f) => {
          const before = s.paragraphs.slice(shown, f.after);
          shown = Math.max(shown, f.after);
          const words = figureWords(f.figure.id);
          return (
            <div key={f.figure.id}>
              <Paragraphs items={before} />
              <ContentFigure
                alt={words.alt.value}
                caption={words.caption}
                id={f.figure.id}
              />
            </div>
          );
        });
        return (
          <ArticleSection heading={s.heading} id={sectionId} key={sectionId}>
            {parts}
            <Paragraphs items={s.paragraphs.slice(shown)} />
          </ArticleSection>
        );
      })}
      <ArticleSection heading={c.puzzlesHeading} id="puzzles">
        <Paragraphs items={[c.puzzlesIntro]} />
        {page.puzzles.map((p, i) => {
          const text = c.puzzles[i]!;
          return (
            <PuzzleBoard
              alt={text.alt.value}
              hint={text.hint}
              key={p.id}
              labels={labels}
              puzzle={p}
              title={
                <>
                  {i + 1}. {text.title} ·{" "}
                  {p.goal === "mate" ? c.promptMate : c.promptPiece}
                </>
              }
            />
          );
        })}
      </ArticleSection>
      <QuickAnswers items={c.quick} />
      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}

export function TacticsPinPage() {
  const c = useIntlayer("tactics-pin-page");
  return <TacticLinePage c={c} id="pin" />;
}

export function TacticsSkewerPage() {
  const c = useIntlayer("tactics-skewer-page");
  return <TacticLinePage c={c as unknown as Words} id="skewer" />;
}

export function TacticsDiscoveredPage() {
  const c = useIntlayer("tactics-discovered-page");
  return <TacticLinePage c={c as unknown as Words} id="discovered-attack" />;
}
