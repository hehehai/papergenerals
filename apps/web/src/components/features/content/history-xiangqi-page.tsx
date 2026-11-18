/**
 * /history-of-xiangqi 中国象棋的历史 (project threads/58.md): a timeline
 * first, then the story in order — the name, the early "xiangqi" that was
 * another game, the Tang tale, the Song game, the books, the river and the
 * Han Xin legend, the origin question (both views), modern times, fun
 * facts, one 「试一试」 (the white-faced general, borrowed from the
 * checkmate page), quick answers and the sources. Server-rendered
 * (docs/内容页开发.md). Words: history-xiangqi.content.ts; data:
 * src/content/history-xiangqi.ts.
 */
import { boardFromFen, notation, wxfNotation } from "@papergenerals/game";
import { useIntlayer, useLocale } from "react-intlayer";
import { historyXiangqiMate, TIMELINE } from "@/content/history-xiangqi";
import { toLocale } from "@/lib/i18n";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection } from "./article-layout";
import { BoardIsland } from "./board-island";
import { XiangqiIcon } from "./piece-icons";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { Paragraphs, Rich } from "./rich-text";
import { H3, H4, PROSE, PROSE_SM, SUMMARY } from "./typography";

const PATH = "/history-of-xiangqi";

/** The timeline: a dashed pencil line with a piece at every stop. */
function Timeline() {
  const c = useIntlayer("history-xiangqi-page").timeline;
  return (
    <ol className="relative mt-8 space-y-6 pl-0">
      <span
        aria-hidden="true"
        className="absolute top-5 bottom-5 left-5 w-0 border-[rgb(47_43_58/0.35)] border-l-2 border-dashed"
      />
      {TIMELINE.map((stop) => {
        const w = c.items[stop.id as keyof typeof c.items];
        return (
          <li className="relative flex gap-4" key={stop.id}>
            <span className="relative z-[1] mt-1">
              <XiangqiIcon side={stop.side} type={stop.piece} />
            </span>
            <a
              className="dd-focus group flow-root flex-1 rounded-sm border-[1.5px] border-[rgb(47_43_58/0.18)] bg-white/70 px-4 py-3 transition-colors hover:border-crayon-red sm:px-5"
              href={`#${stop.section}`}
            >
              {stop.art && "alt" in w && (
                <img
                  alt={(w as { alt: { value: string } }).alt.value}
                  className="float-right mb-1 ml-3 size-24 sm:size-44"
                  decoding="async"
                  height={352}
                  loading="lazy"
                  src={`/images/content/history-xiangqi-${stop.id}.webp`}
                  width={352}
                />
              )}
              <p className="font-medium font-read text-[0.95rem] text-crayon-red md:text-base">
                {w.when}
              </p>
              <p className={`mt-0.5 ${H4}`}>{w.title}</p>
              <p className={`mt-1 ${PROSE_SM}`}>{w.text}</p>
              <p className="mt-1 hidden font-read text-[0.95rem] text-crayon-blue sm:block underline decoration-dashed underline-offset-4 group-hover:text-crayon-red md:text-base">
                {c.jump} ↓
              </p>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export function HistoryXiangqiPage() {
  const c = useIntlayer("history-xiangqi-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const mate = historyXiangqiMate();
  const board = boardFromFen(mate.fen).board;
  const answer =
    locale === "en"
      ? wxfNotation(board, mate.solution)
      : notation(board, mate.solution);
  const figure = `${mate.id}-try`;
  const p = c.puzzle;
  const toc = [
    { id: "timeline", label: c.timeline.heading.value },
    { id: "name", label: c.name.heading.value },
    { id: "early", label: c.early.heading.value },
    { id: "tang", label: c.tang.heading.value },
    { id: "song", label: c.song.heading.value },
    { id: "books", label: c.books.heading.value },
    { id: "river", label: c.river.heading.value },
    { id: "related", label: c.related.heading.value },
    { id: "modern", label: c.modern.heading.value },
    { id: "fun", label: c.fun.heading.value },
    { id: "try", label: p.heading.value },
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: "sources", label: c.sources.heading.value },
    { id: "next", label: c.next.heading.value },
  ];
  return (
    <ArticleLayout
      about={[gameThing("xiangqi")]}
      byline="history"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={[figure]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.timeline.heading} id="timeline">
        <Paragraphs items={[c.timeline.intro]} />
        <Timeline />
      </ArticleSection>
      <ArticleSection heading={c.name.heading} id="name">
        <Paragraphs items={c.name.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.early.heading} id="early">
        <Paragraphs items={c.early.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.tang.heading} id="tang">
        <Paragraphs items={c.tang.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.song.heading} id="song">
        <Paragraphs items={c.song.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.books.heading} id="books">
        <Paragraphs items={c.books.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.river.heading} id="river">
        <Paragraphs items={c.river.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.related.heading} id="related">
        <Paragraphs items={c.related.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.modern.heading} id="modern">
        <Paragraphs items={c.modern.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.fun.heading} id="fun">
        {c.fun.items.map((item) => (
          <div className="mt-8" id={String(item.id)} key={String(item.id)}>
            <h3 className={H3}>{item.title}</h3>
            <p className={`mt-2 ${PROSE}`}>
              <Rich text={item.text.value} />
            </p>
          </div>
        ))}
      </ArticleSection>
      <ArticleSection heading={p.heading} id="try">
        <Paragraphs items={[p.intro]} />
        <h3 className={`mt-10 ${H3}`}>
          {ui.island.tryTitle} · {p.prompt}
        </h3>
        <BoardIsland
          alt={p.alt.value}
          caption={
            <details className={`mt-1 ${PROSE_SM}`}>
              <summary className={SUMMARY}>
                {p.hintLabel} / {p.answerLabel}
              </summary>
              <p className="mt-1">
                {p.hintLabel}
                {ui.colon}
                {p.hint}
              </p>
              <p>
                {p.answerLabel}
                {ui.colon}
                <strong>{answer}</strong>
              </p>
            </details>
          }
          fen={mate.fen}
          figure={figure}
          mode={{ kind: "puzzle", solution: [mate.solution], answer }}
          variant="xiangqi"
        />
        <Paragraphs items={[p.more]} />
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
