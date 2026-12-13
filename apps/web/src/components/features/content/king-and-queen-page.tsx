/**
 * /endgames/chess/king-and-queen 王后杀单王 (fourth batch, project
 * threads/50.md): the four steps (a picture each), the whole method as a
 * replay, the stalemate traps and three mate-in-one 「试一试」, positions to
 * play on against the computer, 快问快答. Data:
 * src/content/endgames/king-and-queen.ts.
 */
import { useIntlayer } from "react-intlayer";
import {
  KQK_FIGURES,
  KQK_LINE,
  KQK_PRACTICE,
  KQK_PUZZLES,
  kqkLineMoves,
} from "@/content/endgames/king-and-queen";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, learnArticle, ArticleSection } from "./article-layout";
import { EndgameSections, endgameBlocks } from "./endgame-sections";
import { BoardIsland } from "./board-island";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { Paragraphs } from "./rich-text";
import { H3 } from "./typography";

export function KingAndQueenPage() {
  const c = useIntlayer("king-and-queen-page");
  const ui = useIntlayer("content-ui");
  const toc = [
    ...c.sections.map((s) => ({ id: String(s.id), label: s.heading.value })),
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: "next", label: c.next.heading.value },
  ];

  const { figures, puzzle, practice } = endgameBlocks(
    ui,
    c,
    KQK_FIGURES,
    KQK_PUZZLES
  );
  const replay = () => (
    <div key="replay">
      <h3 className={`mt-10 ${H3}`}>{c.replay.title}</h3>
      <BoardIsland
        alt={c.replay.alt.value}
        fen={KQK_LINE.figure.fen}
        figure={KQK_LINE.figure.id}
        mode={{
          kind: "replay",
          moves: kqkLineMoves(),
          labels: [...KQK_LINE.san],
        }}
        variant="chess"
      />
    </div>
  );

  return (
    <ArticleLayout
      byline="tablebase"
      about={[gameThing("chess")]}
      {...learnArticle(ui, c)}
      figures={Object.values(KQK_FIGURES).map((f) => f.id)}
      path="/endgames/chess/king-and-queen"
      toc={toc}
    >
      <EndgameSections
        sections={c.sections}
        places={{
          knight: [{ after: 1, body: figures("knight") }],
          follow: [{ after: 1, body: figures("push") }],
          hold: [{ after: 1, body: figures("hold") }],
          mate: [
            { after: 2, body: figures("mateNext", "mateEdge") },
            { after: 2, body: puzzle("next", true) },
          ],
          replay: [{ after: 1, body: replay() }],
          stalemate: [
            { after: 1, body: figures("stalemateCorner", "stalemateEdge") },
            { after: 3, body: [puzzle("edge", true), puzzle("corner", true)] },
          ],
          practice: [
            {
              after: 1,
              body: KQK_PRACTICE.map((p) =>
                practice(p, c.practice[p.id], c.practice.alt.value)
              ),
            },
          ],
        }}
      />
      <QuickAnswers items={c.quick} />
      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}
