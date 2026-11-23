/**
 * /chess-strategy-for-beginners 国际象棋怎么赢——给新手的 10 个好习惯
 * (第五批, project threads/62.md): the dictionary's sections in order, and
 * after each section's paragraphs what src/content/strategy.ts puts there
 * (the list of 10 tips, the printable card of three questions, diagrams,
 * 「试一试」 boards), then its `after` paragraphs; 「快问快答」 just before
 * 「接下来」. Everything is server-rendered; the boards are islands.
 */
import { useRef } from "react";
import { useIntlayer } from "react-intlayer";
import { uciMove } from "@/content/checkmates/scholars-mate";
import { plainText } from "@/content/markup";
import {
  STRATEGY_ALL_FIGURES,
  STRATEGY_BLOCKS,
  STRATEGY_DEFEND,
  STRATEGY_PATH,
  STRATEGY_TRIES,
  type StrategyBlock,
} from "@/content/strategy";
import { gameThing } from "@/lib/json-ld";
import { cn } from "@/lib/utils";
import { ArticleLayout, ArticleSection } from "./article-layout";
import { BoardIsland, type DefendGroup } from "./board-island";
import { ContentFigure } from "./content-figure";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";
import { H3, META, PROSE, PROSE_SM, SUMMARY } from "./typography";

/** A section's id as a plain string (intlayer may hand out text nodes). */
const idOf = (id: unknown): string =>
  typeof id === "string"
    ? id
    : String((id as { value?: string } | null)?.value ?? id);

type Words = ReturnType<typeof useWords>;
const useWords = () => useIntlayer("chess-strategy-page");

/** The 10 tips: a numbered list, each item a link to its section. */
function Tips({ words }: { words: Words }) {
  return (
    <ol
      className={`mt-4 list-decimal space-y-2 pl-7 marker:font-cute marker:text-crayon-red ${PROSE}`}
    >
      {words.tips.map((tip, i) => (
        <li key={i}>
          <a
            className={`font-semibold ${LINK_CLASS}`}
            href={`#${idOf(tip.to)}`}
          >
            {tip.title.value}
          </a>
          <Rich text={tip.text.value} />
        </li>
      ))}
    </ol>
  );
}

/**
 * The card of the three questions. 「只打印这张卡片」 prints a copy of the
 * card alone from a hidden frame (plain fonts, black on white), so the
 * rest of the page is left out; printing the whole page prints it too.
 */
function Checklist({ words }: { words: Words }) {
  const card = useRef<HTMLDivElement>(null);
  const c = words.checklist;
  const print = () => {
    const html = card.current?.outerHTML;
    if (!html) return;
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText =
      "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    document.body.appendChild(frame);
    const doc = frame.contentDocument!;
    doc.open();
    doc.write(
      `<!doctype html><html lang="${document.documentElement.lang}"><head><meta charset="utf-8"><title>${c.title.value}</title><style>
        @page { margin: 15mm; }
        body { font: 13pt/1.6 system-ui, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif; color: #000; }
        [data-card] { max-width: 120mm; border: 2px dashed #555; border-radius: 4mm; padding: 6mm 8mm; }
        [data-card] p:first-child { font-size: 18pt; font-weight: 700; margin: 0 0 3mm; }
        ol { margin: 0; padding-left: 7mm; } li { margin: 2mm 0; }
        [data-card] > p:last-child { font-size: 9pt; color: #444; margin: 4mm 0 0; }
        button { display: none; }
      </style></head><body>${html}</body></html>`
    );
    doc.close();
    const w = frame.contentWindow!;
    const done = () => setTimeout(() => frame.remove(), 1000);
    w.addEventListener("afterprint", done);
    w.focus();
    w.print();
    // Browsers that print synchronously never fire afterprint in the frame.
    setTimeout(done, 60_000);
  };
  return (
    <div
      className="mx-auto mt-8 max-w-xl rounded-md border-[2px] border-[#d9a520] border-dashed bg-[#fff6d6] px-6 py-5 print:break-inside-avoid sm:px-8"
      data-card=""
      id="think-card"
      ref={card}
    >
      <p className="font-cute text-[1.5rem] text-ink md:text-[1.7rem]">
        {c.title}
      </p>
      <ol
        className={`mt-3 list-decimal space-y-2 pl-6 marker:font-cute marker:text-crayon-red ${PROSE}`}
      >
        {c.items.map((item, i) => (
          <li key={i}>
            <Rich text={item.value} />
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className={META}>{c.footer}</p>
        <button
          className="dd-focus inline-flex h-11 items-center rounded-md border-[1.5px] border-[rgb(47_43_58/0.55)] bg-white/80 px-3.5 font-cute text-[1.0625rem] text-ink transition-colors hover:bg-white print:hidden md:text-[1.125rem]"
          onClick={print}
          type="button"
        >
          {c.print}
        </button>
      </div>
    </div>
  );
}

function Figures({ ids, words }: { ids: string[]; words: Words }) {
  const figures = words.figures as unknown as Record<
    string,
    { alt: { value: string }; caption: { value: string } }
  >;
  return (
    <div
      className={cn(
        ids.length > 1 && "content-wide mt-2 grid gap-x-8 sm:grid-cols-2"
      )}
    >
      {ids.map((id) => (
        <ContentFigure
          alt={figures[id]!.alt.value}
          caption={<Rich text={figures[id]!.caption.value} />}
          id={id}
          key={id}
        />
      ))}
    </div>
  );
}

type TryWords = {
  heading: { value: string };
  intro: { value: string };
  alt: { value: string };
  hint: { value: string };
  praise?: { value: string };
};

function Try({ id, words }: { id: string; words: Words }) {
  const t = STRATEGY_TRIES.find((x) => x.id === id)!;
  const w = (words.tries as unknown as Record<string, TryWords>)[id]!;
  const ui = useIntlayer("content-ui");
  const l = words.labels;
  return (
    <div className="scroll-mt-20" id={id}>
      <h3 className={`mt-10 ${H3}`}>{w.heading.value}</h3>
      <p className={`mt-3 ${PROSE}`}>
        <Rich text={w.intro.value} />
      </p>
      <BoardIsland
        alt={w.alt.value}
        caption={
          <>
            <details className={`mt-1 ${PROSE_SM}`}>
              <summary className={SUMMARY}>
                {l.hint} / {l.answer}
              </summary>
              <p className="mt-1">
                {l.hint}
                {ui.colon}
                <Rich text={w.hint.value} />
              </p>
              <p>
                {l.answer}
                {ui.colon}
                <strong>{t.answer}</strong>
                {w.praise && (
                  <>
                    {" — "}
                    <Rich text={w.praise.value} />
                  </>
                )}
              </p>
            </details>
            {t.ref && (
              <p className={`mt-1 ${META}`}>
                <a
                  className={LINK_CLASS}
                  href={`https://lichess.org/training/${t.ref}`}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {l.source} #{t.ref}
                </a>
              </p>
            )}
          </>
        }
        fen={t.fen}
        figure={t.id}
        mode={{
          kind: "puzzle",
          solution: t.solution,
          answer: t.answer,
          goal: t.goal,
        }}
        variant="chess"
      />
    </div>
  );
}

function Defend({ words }: { words: Words }) {
  const d = STRATEGY_DEFEND;
  const w = (words.tries as unknown as Record<string, TryWords>)[d.id]!;
  const why = words.groups as unknown as Record<string, { value: string }>;
  const ui = useIntlayer("content-ui");
  const l = words.labels;
  const groups: DefendGroup[] = d.groups.map((g) => ({
    moves: g.moves.map(uciMove),
    good: g.good,
    why: plainText(why[g.key]!.value),
    ...(g.reply && { reply: uciMove(g.reply) }),
  }));
  return (
    <div className="scroll-mt-20" id={d.id}>
      <h3 className={`mt-10 ${H3}`}>{w.heading.value}</h3>
      <p className={`mt-3 ${PROSE}`}>
        <Rich text={w.intro.value} />
      </p>
      <BoardIsland
        alt={w.alt.value}
        caption={
          <details className={`mt-1 ${PROSE_SM}`}>
            <summary className={SUMMARY}>
              {l.hint} / {l.answer}
            </summary>
            <p className="mt-1">
              {l.hint}
              {ui.colon}
              <Rich text={w.hint.value} />
            </p>
            <p>
              {l.answer}
              {ui.colon}
              <Rich text={words.defendAnswer.value} />
            </p>
          </details>
        }
        fen={d.fen}
        figure={d.id}
        mode={{
          kind: "defend",
          groups,
          best: uciMove(d.best),
          answer: d.bestSan,
        }}
        variant="chess"
      />
    </div>
  );
}

function Block({ block, words }: { block: StrategyBlock; words: Words }) {
  switch (block.kind) {
    case "tips":
      return <Tips words={words} />;
    case "checklist":
      return <Checklist words={words} />;
    case "figures":
      return <Figures ids={block.ids} words={words} />;
    case "try":
      return <Try id={block.id} words={words} />;
    case "defend":
      return <Defend words={words} />;
  }
}

export function ChessStrategyPage() {
  const words = useWords();
  const ui = useIntlayer("content-ui");
  const sections = words.sections;
  const next = sections.find((s) => idOf(s.id) === "next");
  const body = sections.filter((s) => idOf(s.id) !== "next");
  const toc = [
    ...body.map((s) => ({ id: idOf(s.id), label: s.heading.value })),
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    ...(next ? [{ id: idOf(next.id), label: next.heading.value }] : []),
  ];
  const section = (s: (typeof sections)[number]) => {
    const id = idOf(s.id);
    const after = (s as { after?: readonly { value: string }[] }).after;
    return (
      <ArticleSection heading={s.heading.value} id={id} key={id}>
        <Paragraphs items={s.paragraphs} />
        {(STRATEGY_BLOCKS[id] ?? []).map((block, i) => (
          <Block block={block} key={i} words={words} />
        ))}
        {after && <Paragraphs items={after} />}
      </ArticleSection>
    );
  };
  return (
    <ArticleLayout
      about={[gameThing("chess")]}
      byline="stockfish"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={words.meta.description.value}
      figures={STRATEGY_ALL_FIGURES.map((f) => f.id)}
      lead={<Rich text={words.lead.value} />}
      path={STRATEGY_PATH}
      title={words.title.value}
      toc={toc}
    >
      {body.map(section)}
      <QuickAnswers items={words.quick} />
      {next && section(next)}
    </ArticleLayout>
  );
}
