/**
 * /xiangqi-vs-chess 象棋和国际象棋的区别: the two starting positions side by
 * side, a comparison table, then the differences one by one (all
 * server-rendered, docs/内容页开发.md).
 */
import { useIntlayer } from "react-intlayer";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection } from "./article-layout";
import { ContentFigure } from "./content-figure";
import { Paragraphs, Rich } from "./rich-text";
import { H4, PROSE_SM } from "./typography";

const CELL =
  "px-3 py-3 max-sm:block max-sm:px-0 max-sm:py-1 max-sm:before:mr-2 max-sm:before:font-cute max-sm:before:text-crayon-red max-sm:before:content-[attr(data-label)]";

const FIGURES = ["xiangqi-start", "chess-start"] as const;

export function XiangqiVsChessPage() {
  const c = useIntlayer("xiangqi-vs-chess-page");
  const ui = useIntlayer("content-ui");
  const toc = [
    { id: "table", label: c.tableTitle.value },
    ...c.sections.map((s) => ({ id: String(s.id), label: s.heading.value })),
  ];
  return (
    <ArticleLayout
      about={[gameThing("xiangqi"), gameThing("chess")]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={[...FIGURES]}
      lead={<Rich text={c.lead.value} />}
      path="/xiangqi-vs-chess"
      title={c.title.value}
      toc={toc}
    >
      <div className="content-wide mt-8 grid gap-6 sm:grid-cols-2">
        {FIGURES.map((id) => (
          <ContentFigure
            alt={c.figures[id].alt.value}
            caption={c.figures[id].caption}
            className="mt-0"
            id={id}
            key={id}
          />
        ))}
      </div>
      <ArticleSection heading={c.tableTitle} id="table">
        {/* Phones: each row becomes a little card (topic, then 象棋 / 国际象棋 labelled). */}
        <div className="content-wide mt-6">
          <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
            <thead className="max-sm:sr-only">
              <tr className={H4}>
                <th
                  className="w-[22%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  <span className="sr-only">{c.tableTitle}</span>
                </th>
                <th
                  className="border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.columns.xiangqi}
                </th>
                <th
                  className="border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.columns.chess}
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {c.rows.map((row, i) => (
                <tr
                  className="border-[rgb(47_43_58/0.2)] border-b border-dashed align-top max-sm:block max-sm:py-3"
                  key={i}
                >
                  <th
                    className="px-3 py-3 text-left font-cute text-[1.125rem] text-ink max-sm:block max-sm:px-0 max-sm:py-1 md:text-[1.25rem]"
                    scope="row"
                  >
                    {row.topic}
                  </th>
                  <td className={CELL} data-label={c.columns.xiangqi.value}>
                    <Rich text={row.xiangqi.value} />
                  </td>
                  <td className={CELL} data-label={c.columns.chess.value}>
                    <Rich text={row.chess.value} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ArticleSection>
      {c.sections.map((s) => (
        <ArticleSection
          heading={s.heading}
          id={String(s.id)}
          key={String(s.id)}
        >
          <Paragraphs items={s.paragraphs} />
        </ArticleSection>
      ))}
    </ArticleLayout>
  );
}
