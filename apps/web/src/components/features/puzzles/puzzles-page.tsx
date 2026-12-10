/**
 * /puzzles 每日一题: today's xiangqi and chess puzzles (server-rendered:
 * the prompt, a picture of the position, the folded answer), this device's
 * streak, and how it all works. The puzzles are the loader's (a server
 * function picks them by the UTC date: functions/daily-puzzles.ts); a page
 * left open past midnight UTC fetches the new day's.
 */
import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { JsonLd } from "@/components/shared/json-ld";
import { utcDay } from "@/content/puzzles/daily";
import type { DailyPuzzles } from "@/functions/daily-puzzles";
import { toLocale } from "@/lib/i18n";
import { gameThing, learningResourceSchema } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection } from "../content/article-layout";
import { Paragraphs, Rich } from "../content/rich-text";
import { EmbedCode } from "./embed-code";
import { PuzzleCard } from "./puzzle-card";
import { streakOf, usePuzzleRecord } from "./puzzle-record";
import { H4, META } from "../content/typography";

export function PuzzlesPage({ daily }: { daily: DailyPuzzles }) {
  const c = useIntlayer("puzzles-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const router = useRouter();

  // Left open past midnight UTC (or a cached page): load the new day's.
  useEffect(() => {
    const check = () => {
      if (utcDay() !== daily.day) void router.invalidate();
    };
    check();
    // (phones coming back from the background don't always fire focus)
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [daily.day, router]);

  const date = new Intl.DateTimeFormat(
    locale === "zh" ? "zh-CN" : locale === "ja" ? "ja-JP" : "en-US",
    {
      timeZone: "UTC",
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    }
  ).format(new Date(`${daily.day}T00:00:00Z`));

  const toc = [
    { id: "xiangqi", label: c.daily.xiangqi.value },
    { id: "chess", label: c.daily.chess.value },
    { id: "how", label: c.toc.how.value },
    { id: "levels", label: c.toc.levels.value },
    { id: "sources", label: c.toc.sources.value },
    { id: "record", label: c.toc.record.value },
    { id: "parents", label: c.toc.parents.value },
    { id: "embed", label: c.toc.embed.value },
  ];
  const puzzles = [daily.xiangqi, daily.chess];

  return (
    <ArticleLayout
      byline="puzzles"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={[]}
      kind="page"
      lead={
        <>
          <Rich text={c.lead.value} />
          <p
            className="mt-3 font-read text-[1rem] text-pencil md:text-[1.0625rem]"
            data-testid="puzzle-day"
          >
            {c.day({ date })}
          </p>
          <PuzzleRecordBox day={daily.day} />
        </>
      }
      path="/puzzles"
      title={c.title.value}
      toc={toc}
    >
      <JsonLd
        data={learningResourceSchema(locale, "/puzzles", {
          name: c.title.value,
          description: c.meta.description.value,
          about: [gameThing("xiangqi"), gameThing("chess")],
        })}
      />
      {puzzles.map((p) => (
        <PuzzleCard
          daily={p}
          day={daily.day}
          key={`${daily.day}-${p.variant}`}
        />
      ))}
      <ArticleSection heading={c.toc.how} id="how">
        <Paragraphs items={c.sections.how} />
      </ArticleSection>
      <ArticleSection heading={c.toc.levels} id="levels">
        <Paragraphs items={c.sections.levels} />
      </ArticleSection>
      <ArticleSection heading={c.toc.sources} id="sources">
        <Paragraphs items={c.sections.sources} />
      </ArticleSection>
      <ArticleSection heading={c.toc.record} id="record">
        <Paragraphs items={c.sections.record} />
      </ArticleSection>
      <ArticleSection heading={c.toc.parents} id="parents">
        <Paragraphs items={c.sections.parents} />
      </ArticleSection>
      <ArticleSection heading={c.toc.embed} id="embed">
        <Paragraphs items={c.sections.embed} />
        <EmbedCode />
      </ArticleSection>
    </ArticleLayout>
  );
}

/** 我的记录: streak, today's two puzzles, the total (this device; empty on the server). */
function PuzzleRecordBox({ day }: { day: string }) {
  const c = useIntlayer("puzzles-page").record;
  const v = useIntlayer("puzzles-page").variants;
  const record = usePuzzleRecord();
  const streak = record ? streakOf(record, day) : 0;
  const today = record?.days[day] ?? [];
  return (
    <div
      className="mt-4 rounded-sm border-[#d9a520] border-[1.5px] border-dashed bg-[#fff6d6] px-5 py-4 font-read text-[1.0625rem] text-ink md:text-[1.125rem]"
      data-testid="puzzle-record"
    >
      <p className={H4}>{c.title}</p>
      {record && (
        <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="text-crayon-red">
            {streak ? `🔥 ${c.streak(streak).value}` : c.start}
          </span>
          <span>
            {c.today}
            {(["xiangqi", "chess"] as const).map((variant) => (
              <span className="ml-2 whitespace-nowrap" key={variant}>
                {v[variant]} {today.includes(variant) ? "✓" : "·"}
              </span>
            ))}
          </span>
          <span className="text-pencil">{c.total(record.solved.length)}</span>
        </p>
      )}
      <p className={META}>{c.local}</p>
    </div>
  );
}
