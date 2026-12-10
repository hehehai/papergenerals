/**
 * /rules/shogi 日本将棋规则 (docs/内容页开发.md):
 * 9×9 setup, 8-piece movement & promotion table (with ShogiPieceIcon),
 * enemy 3-row promotion zone (optional vs forced), captured piece drops &
 * Nifu/Uchifuzume, two engine-verified interactive 「试一试」 puzzles
 * (Head Gold drop mate & Dragon King promotion mate), Paper Generals verdict,
 * 5 visible quick answers (NO FAQPage JSON-LD), and verified HTTP 200 sources.
 */
import type { ShogiPieceType } from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";
import {
  SHOGI_RULE_FIGURES,
  SHOGI_RULE_PUZZLES,
  SHOGI_RULE_SOURCES,
} from "@/content/rules/shogi";
import { gameThing } from "@/lib/json-ld";
import { ShogiPieceIcon } from "../game/common/shogi-piece-icon";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";
import { H3, H4, PROSE, PROSE_SM } from "./typography";

const CELL =
  "px-3 py-3 align-top max-sm:block max-sm:px-0 max-sm:py-1 max-sm:before:mr-2 max-sm:before:font-cute max-sm:before:text-crayon-red max-sm:before:content-[attr(data-label)]";

const ILLUSTRATION_CLASS =
  "float-right ml-4 mb-2 size-24 rounded-sm object-contain sm:ml-6 sm:size-[140px]";

const PAGE_IMAGES = [
  "/images/content/shogi-koma-origami.webp",
  "/images/content/shogi-hand-drop.webp",
];

export function RulesShogiPage() {
  const c = useIntlayer("rules-shogi-page");
  const ui = useIntlayer("content-ui");
  const figureIds = SHOGI_RULE_FIGURES.map((f) => f.id);
  const toc = [
    { id: String(c.boardSection.id), label: c.boardSection.heading.value },
    { id: String(c.pieces.id), label: c.pieces.heading.value },
    { id: String(c.promotion.id), label: c.promotion.heading.value },
    { id: String(c.drops.id), label: c.drops.heading.value },
    { id: String(c.puzzles.id), label: c.puzzles.heading.value },
    { id: String(c.winDraw.id), label: c.winDraw.heading.value },
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: String(c.sources.id), label: c.sources.heading.value },
    { id: String(c.next.id), label: c.next.heading.value },
  ];

  return (
    <ArticleLayout
      about={[gameThing("shogi")]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={figureIds}
      images={PAGE_IMAGES}
      lead={<Rich text={c.lead.value} />}
      path="/rules/shogi"
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection
        heading={c.boardSection.heading}
        id={String(c.boardSection.id)}
      >
        <div className="flow-root">
          <img
            alt={c.illustrations.komaOrigami.value}
            className={ILLUSTRATION_CLASS}
            decoding="async"
            height={352}
            loading="lazy"
            src="/images/content/shogi-koma-origami.webp"
            width={352}
          />
          <Paragraphs items={c.boardSection.paragraphs} />
        </div>
        <ContentFigure
          alt={c.figures["shogi-start"].alt.value}
          caption={c.figures["shogi-start"].caption}
          id="shogi-start"
        />
      </ArticleSection>

      <ArticleSection heading={c.pieces.heading} id={String(c.pieces.id)}>
        <p className={`mt-4 ${PROSE}`}>
          <Rich text={c.pieces.intro.value} />
        </p>
        <div className="content-wide mt-6">
          <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
            <caption className="pb-2 text-left font-read text-[0.95rem] text-pencil max-sm:block md:text-base">
              {c.pieces.caption}
            </caption>
            <thead className="max-sm:sr-only">
              <tr className={H4}>
                <th
                  className="border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.pieces.columns.piece}
                </th>
                <th
                  className="w-[10%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.pieces.columns.count}
                </th>
                <th
                  className="w-[34%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.pieces.columns.move}
                </th>
                <th
                  className="w-[34%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.pieces.columns.promoted}
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {c.pieces.rows.map((r) => (
                <tr
                  className="border-[rgb(47_43_58/0.2)] border-b border-dashed max-sm:block max-sm:py-3"
                  key={String(r.type)}
                >
                  <th
                    className="px-3 py-2 text-left align-top font-cute text-[1.125rem] text-ink max-sm:block max-sm:px-0 md:text-[1.2rem]"
                    scope="row"
                  >
                    <span className="inline-flex items-center gap-3">
                      <ShogiPieceIcon
                        className="size-10 shrink-0"
                        side="r"
                        type={String(r.type) as ShogiPieceType}
                      />
                      <span>{r.name}</span>
                    </span>
                  </th>
                  <td
                    className={CELL}
                    data-label={c.pieces.columns.count.value}
                  >
                    {r.count}
                  </td>
                  <td className={CELL} data-label={c.pieces.columns.move.value}>
                    {r.move}
                  </td>
                  <td
                    className={CELL}
                    data-label={c.pieces.columns.promoted.value}
                  >
                    {r.promoted}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ArticleSection>

      <ArticleSection heading={c.promotion.heading} id={String(c.promotion.id)}>
        <Paragraphs items={c.promotion.paragraphs} />
        <ContentFigure
          alt={c.figures["shogi-promotion-zone"].alt.value}
          caption={c.figures["shogi-promotion-zone"].caption}
          id="shogi-promotion-zone"
        />
      </ArticleSection>

      <ArticleSection heading={c.drops.heading} id={String(c.drops.id)}>
        <div className="flow-root">
          <img
            alt={c.illustrations.handDrop.value}
            className={ILLUSTRATION_CLASS}
            decoding="async"
            height={352}
            loading="lazy"
            src="/images/content/shogi-hand-drop.webp"
            width={352}
          />
          <Paragraphs items={c.drops.paragraphs} />
        </div>
        <ContentFigure
          alt={c.figures["shogi-drop-nifu"].alt.value}
          caption={c.figures["shogi-drop-nifu"].caption}
          id="shogi-drop-nifu"
        />
      </ArticleSection>

      <ArticleSection heading={c.puzzles.heading} id={String(c.puzzles.id)}>
        <p className={`mt-4 ${PROSE}`}>
          <Rich text={c.puzzles.intro.value} />
        </p>
        <div className="mt-8 space-y-10">
          {SHOGI_RULE_PUZZLES.map((p) => {
            const item = c.puzzles.items[p.key];
            return (
              <div key={p.id}>
                <h3 className={H3}>{item.title}</h3>
                <p className={`mt-3 ${PROSE}`}>
                  <Rich text={item.prompt.value} />
                </p>
                <BoardIsland
                  alt={item.caption.value}
                  caption={item.caption}
                  fen={p.fen}
                  figure={p.id}
                  mode={{
                    kind: "puzzle",
                    solution: p.solution,
                    answer: item.answer.value,
                  }}
                  variant="shogi"
                />
              </div>
            );
          })}
        </div>
      </ArticleSection>

      <ArticleSection heading={c.winDraw.heading} id={String(c.winDraw.id)}>
        <Paragraphs items={c.winDraw.paragraphs} />
        <NoteBox title={c.winDraw.verdict.title}>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            {c.winDraw.verdict.items.map((item, i) => (
              <li key={i}>
                <Rich text={item.value} />
              </li>
            ))}
          </ul>
        </NoteBox>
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
          {SHOGI_RULE_SOURCES.map((src) => (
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

      <ArticleSection heading={c.next.heading} id={String(c.next.id)}>
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}
