/**
 * /lunar-new-year 春节和孩子下象棋: the date, four family activities
 * (remote game, the New Year paper set, drawing zodiac pieces, two stories)
 * and a 30–45 minute classroom plan. Server-rendered (docs/内容页开发.md).
 */
import { useIntlayer } from "react-intlayer";
import { madeFile, previewPath } from "@/content/printables";
import { PrintableDownloads } from "../printables/printables-page";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { ContentFigure } from "./content-figure";
import { Paragraphs, Rich } from "./rich-text";

const SET = "xiangqi-lunar-new-year";

export function LunarNewYearPage() {
  const c = useIntlayer("lunar-new-year-page");
  const ui = useIntlayer("content-ui");
  const p = useIntlayer("printables-page");
  const made = madeFile(SET);
  const toc = [
    { id: "when", label: c.when.heading.value },
    { id: "activities", label: c.activities.heading.value },
    { id: "classroom", label: c.classroom.heading.value },
    { id: "more", label: c.more.heading.value },
  ];
  return (
    <ArticleLayout
      byline="plain"
      about={[gameThing("xiangqi")]}
      crumbs={[{ name: ui.crumbs.home.value, path: "/" }]}
      description={c.meta.description.value}
      figures={["xiangqi-start"]}
      images={made ? [previewPath(SET)] : []}
      lead={<Rich text={c.lead.value} />}
      path="/lunar-new-year"
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.when.heading} id="when">
        <Paragraphs items={c.when.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.activities.heading} id="activities">
        {c.activities.items.map((item) => (
          <div id={String(item.id)} key={String(item.id)}>
            <h3 className="mt-8 font-cute text-[1.35rem] text-ink">
              {item.title}
            </h3>
            {String(item.id) === "print" && made && (
              <figure
                className="mx-auto mt-4"
                style={{ maxWidth: made.preview.width }}
              >
                <img
                  alt={p.preview({ name: p.items[SET].name.value }).value}
                  className="block h-auto w-full rounded-sm shadow-[0_2px_6px_rgb(80_60_30/0.18)]"
                  decoding="async"
                  height={made.preview.height}
                  loading="lazy"
                  src={previewPath(SET)}
                  width={made.preview.width}
                />
                <figcaption className="mt-2 text-center font-hand text-[1.2rem] text-pencil leading-snug">
                  {p.items[SET].name}
                </figcaption>
              </figure>
            )}
            {String(item.id) === "print" && <PrintableDownloads id={SET} />}
            {String(item.id) === "stories" && (
              <ContentFigure
                alt={c.figure.alt.value}
                caption={c.figure.caption}
                id="xiangqi-start"
              />
            )}
            <Paragraphs items={item.paragraphs} />
          </div>
        ))}
      </ArticleSection>
      <ArticleSection heading={c.classroom.heading} id="classroom">
        <Paragraphs items={[c.classroom.intro]} />
        <NoteBox title={c.classroom.prep.title} tone="blue">
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {c.classroom.prep.items.map((item, i) => (
              <li key={i}>
                <Rich text={item.value} />
              </li>
            ))}
          </ul>
        </NoteBox>
        <ol className="mt-6 space-y-4">
          {c.classroom.steps.map((step, i) => (
            <li className="grid gap-x-4 sm:grid-cols-[7.5rem_1fr]" key={i}>
              <span className="font-hand text-[1.3rem] text-crayon-red">
                {step.time}
              </span>
              <div>
                <h3 className="font-cute text-[1.2rem] text-ink">
                  {step.title}
                </h3>
                <p className="mt-1 font-read text-[1.02rem] text-ink-soft leading-loose">
                  <Rich text={step.text.value} />
                </p>
              </div>
            </li>
          ))}
        </ol>
        <Paragraphs items={[c.classroom.tips]} />
      </ArticleSection>
      <ArticleSection heading={c.more.heading} id="more">
        <Paragraphs items={c.more.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}
