/**
 * /endgames/chess/king-and-rook 车王杀单王: the box method in four steps
 * (a picture each), the mate and two don't-stalemate 「试一试」, positions to
 * play on against the computer (a picture and the /ai link), and king and
 * queen. Data: src/content/endgames/king-and-rook.ts.
 */
import { useIntlayer } from "react-intlayer";
import {
  KQK_PRACTICE,
  KRK_FIGURES,
  KRK_PRACTICE,
  KRK_PUZZLES,
} from "@/content/endgames/king-and-rook";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, learnArticle } from "./article-layout";
import { EndgameSections, endgameBlocks } from "./endgame-sections";

export function KingAndRookPage() {
  const c = useIntlayer("king-and-rook-page");
  const ui = useIntlayer("content-ui");
  const toc = c.sections.map((s) => ({
    id: String(s.id),
    label: s.heading.value,
  }));

  const { figures, puzzle, practice } = endgameBlocks(
    ui,
    c,
    KRK_FIGURES,
    KRK_PUZZLES
  );
  const alt = (piece: string) => c.practice.alt({ piece }).value;
  return (
    <ArticleLayout
      byline="tablebase"
      about={[gameThing("chess")]}
      {...learnArticle(ui, c)}
      figures={Object.values(KRK_FIGURES).map((f) => f.id)}
      path="/endgames/chess/king-and-rook"
      toc={toc}
    >
      <EndgameSections
        sections={c.sections}
        places={{
          basics: [{ after: 3, body: figures("mateEdge", "mateCorner") }],
          box: [{ after: 1, body: figures("box") }],
          king: [{ after: 1, body: figures("king") }],
          shrink: [{ after: 1, body: figures("shrink") }],
          wait: [{ after: 1, body: figures("wait") }],
          mate: [{ after: 1, body: puzzle("mate") }],
          stalemate: [
            { after: 2, body: figures("stalemate") },
            { after: 3, body: puzzle("rookStalemate") },
          ],
          practice: [
            {
              after: 1,
              body: KRK_PRACTICE.map((p) =>
                practice(p, c.practice[p.id], alt(c.practice.rook.value))
              ),
            },
          ],
          queen: [
            { after: 2, body: figures("queenBox") },
            { after: 3, body: figures("queenStalemate") },
            { after: 3, body: puzzle("queenStalemate") },
            {
              after: 3,
              body: practice(
                KQK_PRACTICE,
                c.practice.queen,
                alt(c.practice.queenPiece.value)
              ),
            },
          ],
        }}
      />
    </ArticleLayout>
  );
}
