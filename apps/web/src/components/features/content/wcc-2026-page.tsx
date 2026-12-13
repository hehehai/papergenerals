/**
 * /players/world-chess-championship-2026 (project threads/72.md): kid- and
 * parent-friendly guide to the 2026 FIDE World Chess Championship (Gukesh vs.
 * Sindarov in Geneva). Server-rendered (docs/内容页开发.md).
 *
 * Words: wcc-2026.content.ts; data: src/content/players/wcc-2026.ts.
 */
import { useIntlayer } from "react-intlayer";
import { CHESS_START_FEN as START_FEN } from "@/content/checkmates/scholars-mate";
import {
  GAME6,
  GAME6_PUZZLE,
  GAME6_SACRIFICE_FIGURE,
  game6Moves,
  MATCH_GAMES,
  MATCH_STATUS,
  type MatchGameRow,
  WCC2026_SOURCES,
} from "@/content/players/wcc-2026";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { ChessIcon } from "./piece-icons";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";
import { CAPTION, H3, H4, PROSE, PROSE_SM, SUMMARY } from "./typography";

const PATH = "/players/world-chess-championship-2026";

function cellScore(row: MatchGameRow, player: "sindarov" | "gukesh"): string {
  if (row.result === "pending") return "·";
  if (row.result === "unused") return "—";
  if (row.result === "1/2-1/2") return "½";
  const whiteWon = row.result === "1-0";
  const isWhite = row.white === player;
  return whiteWon === isWhite ? "1" : "0";
}

function Scoreboard() {
  const c = useIntlayer("wcc-2026-page").scoreboard;
  const rows: { id: "sindarov" | "gukesh"; name: string; total: number }[] = [
    {
      id: "sindarov",
      name: c.sindarovName.value,
      total: MATCH_STATUS.score.sindarov,
    },
    {
      id: "gukesh",
      name: c.gukeshName.value,
      total: MATCH_STATUS.score.gukesh,
    },
  ];
  return (
    <div className="content-wide mt-5 overflow-x-auto rounded-2xl border-2 border-dashed border-pencil-muted/70 bg-paper-warm/70 p-4 sm:p-5">
      <table
        aria-label={c.tableLabel.value}
        className={`w-full min-w-[640px] border-collapse text-center ${PROSE_SM}`}
      >
        <thead>
          <tr className="border-b-2 border-pencil-muted/40 text-pencil">
            <th className="py-2 pr-3 text-left font-bold">
              {c.playerCol.value}
            </th>
            {MATCH_GAMES.map((g) => (
              <th className="px-1.5 py-2 font-bold" key={g.game}>
                {g.game}
              </th>
            ))}
            <th className="py-2 pl-3 font-bold text-crayon-red">
              {c.scoreCol.value}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr
              className="border-b border-pencil-muted/25 last:border-b-0"
              key={p.id}
            >
              <th
                className="py-2.5 pr-3 text-left font-bold text-ink"
                scope="row"
              >
                {p.name}
              </th>
              {MATCH_GAMES.map((g) => {
                const val = cellScore(g, p.id);
                const isWin = val === "1";
                const played = g.result !== "pending" && g.result !== "unused";
                return (
                  <td
                    className={`px-1.5 py-2.5 ${
                      isWin
                        ? "font-bold text-crayon-red"
                        : played
                          ? "text-ink"
                          : "text-pencil-muted"
                    }`}
                    key={g.game}
                  >
                    {val}
                  </td>
                );
              })}
              <td className="py-2.5 pl-3 font-bold text-crayon-red">
                {p.total}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`mt-3 text-pencil ${CAPTION}`}>{c.targetNote}</p>
    </div>
  );
}

function PlayerCards() {
  const cards = useIntlayer("wcc-2026-page").players.cards;
  const players = [
    {
      id: "gukesh" as const,
      piece: "K" as const,
      badge: "border-crayon-yellow-line bg-crayon-yellow-light",
      data: cards.gukesh,
    },
    {
      id: "sindarov" as const,
      piece: "N" as const,
      badge: "border-crayon-blue-line bg-crayon-blue-light",
      data: cards.sindarov,
    },
  ];
  return (
    <div className="content-wide mt-6 grid gap-6 lg:grid-cols-2">
      {players.map((p) => (
        <div
          className="rounded-2xl border-2 border-dashed border-pencil-muted/70 bg-paper-warm/60 p-5 sm:p-6"
          key={p.id}
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`flex size-12 shrink-0 items-center justify-center rounded-full border-2 ${p.badge}`}
            >
              <ChessIcon type={p.piece} />
            </span>
            <div>
              <p className="font-cute text-[1.05rem] text-crayon-red">
                {p.data.role}
              </p>
              <h3 className={`${H4} leading-snug`}>{p.data.name}</h3>
            </div>
          </div>
          <ul
            className={`mt-4 list-disc space-y-1.5 pl-5 marker:text-crayon-red ${PROSE_SM}`}
          >
            {p.data.facts.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
          <div className="mt-4">
            <Paragraphs items={p.data.story} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Wcc2026Page() {
  const c = useIntlayer("wcc-2026-page");
  const ui = useIntlayer("content-ui");
  const toc = [
    { id: "scoreboard", label: c.scoreboard.heading.value },
    { id: "how-it-works", label: c.howItWorks.heading.value },
    { id: "players", label: c.players.heading.value },
    { id: "game-6", label: c.game6.heading.value },
    { id: "try-it", label: c.tryIt.heading.value },
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: "sources", label: c.sources.heading.value },
    { id: "next", label: c.next.heading.value },
  ];

  return (
    <ArticleLayout
      about={[
        gameThing("chess"),
        {
          "@type": "Person",
          name: "Gukesh Dommaraju",
          sameAs: "https://en.wikipedia.org/wiki/Gukesh_Dommaraju",
        },
        {
          "@type": "Person",
          name: "Javokhir Sindarov",
          sameAs: "https://en.wikipedia.org/wiki/Javokhir_Sindarov",
        },
      ]}
      byline="historyStockfish"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={[GAME6_SACRIFICE_FIGURE.id, GAME6_PUZZLE.figure]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <NoteBox title={c.statusBox.title}>
        {c.statusBox.paragraphs.map((p, i) => (
          <p className="mt-2" key={i}>
            <Rich text={p.value} />
          </p>
        ))}
      </NoteBox>

      <ArticleSection heading={c.scoreboard.heading} id="scoreboard">
        <Paragraphs items={[c.scoreboard.intro]} />
        <Scoreboard />
        <Paragraphs items={[c.scoreboard.funFact, c.scoreboard.scheduleNote]} />
      </ArticleSection>

      <ArticleSection heading={c.howItWorks.heading} id="how-it-works">
        <Paragraphs items={c.howItWorks.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.players.heading} id="players">
        <Paragraphs items={[c.players.intro]} />
        <PlayerCards />
      </ArticleSection>

      <ArticleSection heading={c.game6.heading} id="game-6">
        <Paragraphs items={c.game6.paragraphs} />
        <ContentFigure
          alt={c.game6.sacrificeFigure.alt.value}
          caption={c.game6.sacrificeFigure.caption.value}
          id={GAME6_SACRIFICE_FIGURE.id}
        />
        <Paragraphs items={[c.game6.replayIntro]} />
        <BoardIsland
          alt={c.game6.replayAlt.value}
          caption={
            <p className={`mt-1 ${CAPTION}`}>
              <Rich text={c.game6.replayCaption.value} />
            </p>
          }
          fen={START_FEN}
          figure="chess-start"
          mode={{
            kind: "replay",
            moves: game6Moves(),
            labels: GAME6.san,
          }}
          variant="chess"
        />
        <h3 className={`mt-8 ${H3}`}>{c.game6.notesHeading}</h3>
        <ul
          className={`mt-4 list-disc space-y-3 pl-6 marker:text-crayon-red ${PROSE}`}
        >
          {c.game6.notes.map((item, i) => (
            <li key={i}>
              <Rich text={item.value} />
            </li>
          ))}
        </ul>
      </ArticleSection>

      <ArticleSection heading={c.tryIt.heading} id="try-it">
        <h3 className={`mt-2 ${H3}`}>
          {ui.island.tryTitle} · {c.tryIt.prompt}
        </h3>
        <Paragraphs items={[c.tryIt.intro]} />
        <BoardIsland
          alt={c.tryIt.alt.value}
          caption={
            <details className={`mt-1 ${PROSE_SM}`}>
              <summary className={SUMMARY}>
                {c.tryIt.hintLabel} / {c.tryIt.answerLabel}
              </summary>
              <p className="mt-1">
                {c.tryIt.hintLabel}
                {ui.colon}
                {c.tryIt.hint}
              </p>
              <p>
                {c.tryIt.answerLabel}
                {ui.colon}
                <strong>{GAME6_PUZZLE.answer}</strong>
              </p>
            </details>
          }
          fen={GAME6_PUZZLE.fen}
          figure={GAME6_PUZZLE.figure}
          mode={{
            kind: "puzzle",
            solution: GAME6_PUZZLE.solution,
            answer: GAME6_PUZZLE.answer,
            goal: "move",
            praise: c.tryIt.praise.value,
          }}
          variant="chess"
        />
        <Paragraphs items={[c.tryIt.after]} />
      </ArticleSection>

      <QuickAnswers items={c.quick} />

      <ArticleSection heading={c.sources.heading} id="sources">
        <Paragraphs items={[c.sources.intro]} />
        <ol className={`mt-4 list-decimal space-y-3 pl-6 ${PROSE_SM}`}>
          {WCC2026_SOURCES.map((src) => (
            <li id={`source-${src.id}`} key={src.id} lang="en">
              <a
                className={`${LINK_CLASS} [overflow-wrap:anywhere]`}
                href={src.url}
                rel="noopener"
                target="_blank"
              >
                {src.text}
              </a>
            </li>
          ))}
        </ol>
      </ArticleSection>

      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}
