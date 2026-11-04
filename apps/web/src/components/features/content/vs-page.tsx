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
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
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
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse font-read text-[0.98rem] text-ink-soft leading-relaxed">
            <thead>
              <tr className="font-cute text-[1.1rem] text-ink">
                <th
                  className="w-[22%] border-[rgb(47_43_58/0.35)] border-b-2 px-2 py-2 text-left"
                  scope="col"
                >
                  <span className="sr-only">{c.tableTitle}</span>
                </th>
                <th
                  className="border-[rgb(47_43_58/0.35)] border-b-2 px-2 py-2 text-left"
                  scope="col"
                >
                  {c.columns.xiangqi}
                </th>
                <th
                  className="border-[rgb(47_43_58/0.35)] border-b-2 px-2 py-2 text-left"
                  scope="col"
                >
                  {c.columns.chess}
                </th>
              </tr>
            </thead>
            <tbody>
              {c.rows.map((row, i) => (
                <tr
                  className="border-[rgb(47_43_58/0.2)] border-b border-dashed align-top"
                  key={i}
                >
                  <th
                    className="px-2 py-2 text-left font-cute text-[1.02rem] text-ink"
                    scope="row"
                  >
                    {row.topic}
                  </th>
                  <td className="px-2 py-2">
                    <Rich text={row.xiangqi.value} />
                  </td>
                  <td className="px-2 py-2">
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
