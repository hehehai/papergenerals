/**
 * /shogi-vs-chess 世界三大象棋对比：日本将棋 vs 国际象棋 vs 中国象棋.
 * Trilingual (zh / en / ja) server-rendered comparison page: three starting
 * boards side by side, 3-column summary table, 5 core mechanical differences
 * (including Chaturanga historical rigor), gentle beginner recommendations,
 * and 5 visible quick answers (NO FAQPage JSON-LD).
 */
import { useIntlayer } from "react-intlayer";
import { SHOGI_VS_SOURCES } from "@/content/rules/shogi";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection } from "./article-layout";
import { ContentFigure } from "./content-figure";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";
import { H3, H4, PROSE, PROSE_SM } from "./typography";

const CELL =
  "px-3 py-3 align-top max-sm:block max-sm:px-0 max-sm:py-1 max-sm:before:mr-2 max-sm:before:font-cute max-sm:before:text-crayon-red max-sm:before:content-[attr(data-label)]";

const ILLUSTRATION_CLASS =
  "float-right ml-4 mb-2 size-24 rounded-sm object-contain sm:ml-6 sm:size-[140px]";

const FIGURES = ["shogi-start", "chess-start", "xiangqi-start"] as const;

const PAGE_IMAGES = [
  "/images/content/three-chess-trio.webp",
  "/images/content/three-boards-map.webp",
];

export function ShogiVsChessPage() {
  const c = useIntlayer("shogi-vs-chess-page");
  const ui = useIntlayer("content-ui");
  const toc = [
    { id: String(c.table.id), label: c.table.heading.value },
    { id: String(c.differences.id), label: c.differences.heading.value },
    { id: String(c.whichFirst.id), label: c.whichFirst.heading.value },
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: String(c.sources.id), label: c.sources.heading.value },
  ];

  return (
    <ArticleLayout
      about={[gameThing("shogi"), gameThing("chess"), gameThing("xiangqi")]}
      byline="history"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={[...FIGURES]}
      images={PAGE_IMAGES}
      lead={<Rich text={c.lead.value} />}
      path="/shogi-vs-chess"
      title={c.title.value}
      toc={toc}
    >
      <div className="content-wide mt-8 grid gap-6 sm:grid-cols-3">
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

      <ArticleSection heading={c.table.heading} id={String(c.table.id)}>
        <div className="content-wide mt-6">
          <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
            <thead className="max-sm:sr-only">
              <tr className={H4}>
                <th
                  className="w-[18%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  <span className="sr-only">{c.table.heading}</span>
                </th>
                <th
                  className="w-[27%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.table.columns.shogi}
                </th>
                <th
                  className="w-[27%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.table.columns.chess}
                </th>
                <th
                  className="w-[28%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.table.columns.xiangqi}
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {c.table.rows.map((row, i) => (
                <tr
                  className="border-[rgb(47_43_58/0.2)] border-b border-dashed align-top max-sm:block max-sm:py-3"
                  key={i}
                >
                  <th
                    className="px-3 py-3 text-left font-cute text-[1.125rem] text-ink max-sm:block max-sm:px-0 max-sm:py-1 md:text-[1.2rem]"
                    scope="row"
                  >
                    {row.topic}
                  </th>
                  <td className={CELL} data-label={c.table.columns.shogi.value}>
                    <Rich text={row.shogi.value} />
                  </td>
                  <td className={CELL} data-label={c.table.columns.chess.value}>
                    <Rich text={row.chess.value} />
                  </td>
                  <td
                    className={CELL}
                    data-label={c.table.columns.xiangqi.value}
                  >
                    <Rich text={row.xiangqi.value} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ArticleSection>

      <ArticleSection
        heading={c.differences.heading}
        id={String(c.differences.id)}
      >
        <div className="mt-6 space-y-8">
          {c.differences.items.map((item, idx) => (
            <div
              className="flow-root"
              id={String(item.id)}
              key={String(item.id)}
            >
              <h3 className={H3}>{item.heading}</h3>
              {idx === 0 && (
                <img
                  alt={c.illustrations.trio.value}
                  className={ILLUSTRATION_CLASS}
                  decoding="async"
                  height={352}
                  loading="lazy"
                  src="/images/content/three-chess-trio.webp"
                  width={352}
                />
              )}
              {idx === 2 && (
                <img
                  alt={c.illustrations.boardsMap.value}
                  className={ILLUSTRATION_CLASS}
                  decoding="async"
                  height={352}
                  loading="lazy"
                  src="/images/content/three-boards-map.webp"
                  width={352}
                />
              )}
              <Paragraphs items={item.paragraphs} />
            </div>
          ))}
        </div>
      </ArticleSection>

      <ArticleSection
        heading={c.whichFirst.heading}
        id={String(c.whichFirst.id)}
      >
        <Paragraphs items={c.whichFirst.paragraphs} />
      </ArticleSection>

      <QuickAnswers
        items={c.quick.map((item) => ({
          q: item.q.value,
          a: item.a.value,
        }))}
      />

      <ArticleSection heading={c.sources.heading} id={String(c.sources.id)}>
        <p className={`mt-4 ${PROSE}`}>
          <Rich text={c.sources.intro.value} />
        </p>
        <ul className={`mt-4 list-disc space-y-2 pl-5 ${PROSE_SM}`}>
          {SHOGI_VS_SOURCES.map((src) => (
            <li key={src.key}>
              <a
                className={LINK_CLASS}
                href={src.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                {c.sources.items[src.key]}
              </a>
            </li>
          ))}
        </ul>
      </ArticleSection>
    </ArticleLayout>
  );
}
