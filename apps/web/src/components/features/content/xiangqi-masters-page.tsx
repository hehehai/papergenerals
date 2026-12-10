/**
 * /players/xiangqi-masters 中国象棋传奇大师 (project threads/74.md):
 * six undisputed Xiangqi Grandmasters (Yang Guanlin, Hu Ronghua, Lü Qin,
 * Xu Yinchuan, Tang Dan, Wang Linna) plus Vietnam's Lai Ly Huynh winning
 * the 2025 World Xiangqi Championship, an interactive replay of Hu Ronghua's
 * 2000 Fly-Elephant win, two unique-solution 「试一试」 puzzles, quick
 * answers, and verified sources. Server-rendered (docs/内容页开发.md).
 */
import {
  applyMove,
  boardFromFen,
  notation,
  wxfNotation,
} from "@papergenerals/game";
import { useIntlayer, useLocale } from "react-intlayer";
import {
  huRonghuaLabels,
  huRonghuaMoves,
  MASTER_CARDS,
  MASTER_PUZZLES,
  XIANGQI_START_FEN,
} from "@/content/xiangqi-masters";
import { toLocale } from "@/lib/i18n";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection } from "./article-layout";
import { BoardIsland } from "./board-island";
import { XiangqiIcon } from "./piece-icons";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { Paragraphs, Rich } from "./rich-text";
import { CAPTION, H3, H4, PROSE, PROSE_SM, SUMMARY } from "./typography";

const PATH = "/players/xiangqi-masters";

/** Format a 1- or 2-move xiangqi puzzle solution in the page's language. */
function formatPuzzleAnswer(
  fen: string,
  solution: (typeof MASTER_PUZZLES)[number]["solution"],
  locale: "zh" | "en" | "ja"
): string {
  let board = boardFromFen(fen).board;
  const parts: string[] = [];
  for (const mv of solution) {
    parts.push(locale === "en" ? wxfNotation(board, mv) : notation(board, mv));
    board = applyMove(board, mv).board;
  }
  if (parts.length === 1) return parts[0]!;
  return `1. ${parts[0]} ${parts[1]} 2. ${parts[2]}`;
}

/** Hand-drawn piece cards for the six masters + 2025 world champion (no real-person portraits). */
function MasterRoster() {
  const r = useIntlayer("xiangqi-masters-page").roster;
  return (
    <ul className="content-wide mt-6 grid gap-4 pl-0 sm:grid-cols-2 lg:grid-cols-3">
      {MASTER_CARDS.map((card) => {
        const w = r.items[card.id as keyof typeof r.items];
        return (
          <li className="list-none" key={card.id}>
            <a
              className="dd-focus group flex h-full flex-col rounded-sm border-[1.5px] border-[rgb(47_43_58/0.18)] bg-white/75 px-4 py-3.5 transition-colors hover:border-crayon-red"
              href={`#${card.section}`}
            >
              <div className="flex items-center gap-3">
                <XiangqiIcon side={card.side} type={card.piece} />
                <div>
                  <p className="font-medium font-read text-[0.9rem] text-crayon-red">
                    {w.tag}
                  </p>
                  <p className={`mt-0.5 ${H4}`}>{w.name}</p>
                </div>
              </div>
              <p className={`mt-2.5 flex-1 ${PROSE_SM}`}>{w.blurb}</p>
              <p className="mt-2 font-read text-[0.95rem] text-crayon-blue underline decoration-dashed underline-offset-4 group-hover:text-crayon-red">
                {r.jump} ↓
              </p>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function XiangqiMastersPage() {
  const c = useIntlayer("xiangqi-masters-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const moves = huRonghuaMoves();
  const labels = huRonghuaLabels(locale);
  const [p1Data, p2Data] = MASTER_PUZZLES;
  const p1Answer = formatPuzzleAnswer(p1Data!.fen, p1Data!.solution, locale);
  const p2Answer = formatPuzzleAnswer(p2Data!.fen, p2Data!.solution, locale);

  const toc = [
    { id: "roster", label: c.roster.heading.value },
    { id: "grandmaster", label: c.grandmaster.heading.value },
    { id: "yang-guanlin", label: c.yang.heading.value },
    { id: "hu-ronghua", label: c.hu.heading.value },
    { id: "lu-qin", label: c.lu.heading.value },
    { id: "xu-yinchuan", label: c.xu.heading.value },
    { id: "tang-dan", label: c.tang.heading.value },
    { id: "wang-linna", label: c.wang.heading.value },
    { id: "world-2025", label: c.world2025.heading.value },
    { id: "master-game", label: c.game.heading.value },
    { id: "try", label: c.puzzles.heading.value },
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: "sources", label: c.sources.heading.value },
    { id: "next", label: c.next.heading.value },
  ];

  return (
    <ArticleLayout
      about={[gameThing("xiangqi")]}
      byline="playersXiangqi"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={["xiangqi-start", p1Data!.id, p2Data!.id]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.roster.heading} id="roster">
        <Paragraphs items={[c.roster.intro]} />
        <MasterRoster />
      </ArticleSection>

      <ArticleSection heading={c.grandmaster.heading} id="grandmaster">
        <Paragraphs items={c.grandmaster.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.yang.heading} id="yang-guanlin">
        <Paragraphs items={c.yang.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.hu.heading} id="hu-ronghua">
        <Paragraphs items={c.hu.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.lu.heading} id="lu-qin">
        <Paragraphs items={c.lu.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.xu.heading} id="xu-yinchuan">
        <Paragraphs items={c.xu.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.tang.heading} id="tang-dan">
        <Paragraphs items={c.tang.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.wang.heading} id="wang-linna">
        <Paragraphs items={c.wang.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.world2025.heading} id="world-2025">
        <Paragraphs items={c.world2025.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.game.heading} id="master-game">
        <Paragraphs items={[c.game.intro]} />
        <BoardIsland
          alt={c.game.replayAlt.value}
          caption={<p className={`mt-1 ${CAPTION}`}>{c.game.replayCaption}</p>}
          fen={XIANGQI_START_FEN}
          figure="xiangqi-start"
          mode={{ kind: "replay", moves, labels }}
          variant="xiangqi"
        />
        <ul className={`mt-6 list-disc space-y-3 pl-6 ${PROSE}`}>
          {c.game.highlights.map((item, i) => (
            <li key={i}>
              <Rich text={item.value} />
            </li>
          ))}
        </ul>
      </ArticleSection>

      <ArticleSection heading={c.puzzles.heading} id="try">
        <Paragraphs items={[c.puzzles.intro]} />

        <h3 className={`mt-10 ${H3}`}>
          {ui.island.tryTitle} 1 · {c.puzzles.p1.prompt}
        </h3>
        <BoardIsland
          alt={c.puzzles.p1.alt.value}
          caption={
            <details className={`mt-1 ${PROSE_SM}`}>
              <summary className={SUMMARY}>
                {c.puzzles.hintLabel} / {c.puzzles.answerLabel}
              </summary>
              <p className="mt-1">
                {c.puzzles.hintLabel}
                {ui.colon}
                {c.puzzles.p1.hint}
              </p>
              <p>
                {c.puzzles.answerLabel}
                {ui.colon}
                <strong>{p1Answer}</strong>
              </p>
            </details>
          }
          fen={p1Data!.fen}
          figure={p1Data!.id}
          mode={{
            kind: "puzzle",
            solution: p1Data!.solution,
            answer: p1Answer,
          }}
          variant="xiangqi"
        />

        <h3 className={`mt-12 ${H3}`}>
          {ui.island.tryTitle} 2 · {c.puzzles.p2.prompt}
        </h3>
        <BoardIsland
          alt={c.puzzles.p2.alt.value}
          caption={
            <details className={`mt-1 ${PROSE_SM}`}>
              <summary className={SUMMARY}>
                {c.puzzles.hintLabel} / {c.puzzles.answerLabel}
              </summary>
              <p className="mt-1">
                {c.puzzles.hintLabel}
                {ui.colon}
                {c.puzzles.p2.hint}
              </p>
              <p>
                {c.puzzles.answerLabel}
                {ui.colon}
                <strong>{p2Answer}</strong>
              </p>
            </details>
          }
          fen={p2Data!.fen}
          figure={p2Data!.id}
          mode={{
            kind: "puzzle",
            solution: p2Data!.solution,
            answer: p2Answer,
          }}
          variant="xiangqi"
        />

        <Paragraphs items={[c.puzzles.more]} />
      </ArticleSection>

      <QuickAnswers items={c.quick} />

      <ArticleSection heading={c.sources.heading} id="sources">
        <Paragraphs items={[c.sources.intro]} />
        {c.sources.groups.map((g) => (
          <div className="mt-6" key={String(g.id)}>
            <h3 className={H4}>{g.title}</h3>
            <ul
              className={`mt-2 list-disc space-y-2 pl-6 [overflow-wrap:anywhere] ${PROSE_SM}`}
            >
              {g.items.map((item, i) => (
                <li key={i}>
                  <Rich text={item.value} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </ArticleSection>

      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}
