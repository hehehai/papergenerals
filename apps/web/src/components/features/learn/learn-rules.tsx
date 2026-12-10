/**
 * 「规则一页纸」 on /learn: both games' rules as plain text under the course
 * cards (server-rendered: readable without the 3D lessons, and by crawlers).
 */
import type { Variant } from "@papergenerals/game";
import { useIntlayer, useLocale } from "react-intlayer";
import { DoodleCard } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { JsonLd } from "@/components/shared/json-ld";
import { toLocale } from "@/lib/i18n";
import { courseListSchema, courseSchema } from "@/lib/json-ld";
import { VariantIcon } from "../game/common/variant-ui";

export function LearnRules() {
  const c = useIntlayer("learn-rules");
  const page = useIntlayer("learn-page");
  const locale = toLocale(useLocale().locale);
  const course = (variant: "xiangqi" | "chess" | "shogi") => {
    const meta =
      variant === "chess"
        ? page.chess
        : variant === "shogi"
          ? page.shogi
          : page.xiangqi;
    const rules =
      variant === "chess" ? c.chess : variant === "xiangqi" ? c.xiangqi : null;
    return courseSchema(variant, locale, {
      name: meta.title.value,
      description: meta.description.value,
      ...(rules ? { teaches: rules.pieces.map((p) => p.name.value) } : {}),
    });
  };
  return (
    <section
      aria-labelledby="learn-rules-title"
      className="mt-14"
      data-testid="learn-rules"
      id="rules"
    >
      {/* The three courses (cards above), what they teach from the rules below. */}
      <JsonLd
        data={courseListSchema([
          course("chess"),
          course("xiangqi"),
          course("shogi"),
        ])}
      />
      <h2
        className="font-brush text-[34px] leading-tight text-ink sm:text-[42px]"
        id="learn-rules-title"
      >
        {c.title}
      </h2>
      <p className="mt-2 font-cute text-[20px] text-pencil sm:text-[22px]">
        {c.subtitle}
      </p>
      <div className="mt-6 grid items-start gap-6 md:grid-cols-2">
        {(["chess", "xiangqi"] as const).map((variant) => (
          <RulesCard key={variant} variant={variant} />
        ))}
      </div>
      <h3 className="mt-10 font-cute text-[26px] text-ink sm:text-[28px]">
        {c.more.title}
      </h3>
      <ul className="mt-3 flex flex-col gap-2 font-read text-[18px] sm:text-[19px]">
        {(
          [
            ["/puzzles", c.more.puzzles],
            ["/rules/shogi", c.more.rulesShogi],
            ["/shogi-vs-chess", c.more.shogiVsChess],
            ["/checkmates/xiangqi", c.more.checkmates],
            ["/xiangqi-vs-chess", c.more.vs],
            ["/games", c.more.games],
            ["/history-of-chess", c.more.historyChess],
            ["/history-of-xiangqi", c.more.historyXiangqi],
            ["/xiangqi-for-kids", c.more.kids],
            ["/chess-for-kids", c.more.chessKids],
            ["/chess-terms", c.more.chessTerms],
            ["/for-parents", c.more.parents],
            ["/printables", c.more.printables],
          ] as const
        ).map(([to, label]) => (
          <li key={to}>
            <LocalizedLink
              className="dd-focus text-crayon-blue underline decoration-dashed underline-offset-4 hover:text-ink"
              to={to}
            >
              {label}
            </LocalizedLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RulesCard({
  variant,
}: {
  variant: Extract<Variant, "xiangqi" | "chess">;
}) {
  const c = useIntlayer("learn-rules");
  const r = variant === "chess" ? c.chess : c.xiangqi;
  return (
    <DoodleCard
      className="flex flex-col gap-3 px-5 py-5 sm:px-6"
      rotate={variant === "chess" ? -0.4 : 0.4}
      seed={`rules-${variant}`}
      tone="paper"
    >
      <div className="flex items-center gap-2.5">
        <VariantIcon className="text-[34px]" variant={variant} />
        <h3 className="font-brush text-[30px] leading-none text-ink sm:text-[34px]">
          {r.headline}
        </h3>
      </div>
      <p className="font-read text-[17px] leading-[1.75] text-ink-soft sm:text-[18px]">
        {r.board}
      </p>
      <h4 className="mt-1 font-cute text-[21px] text-crayon-red sm:text-[22px]">
        {c.piecesTitle}
      </h4>
      <dl className="flex flex-col gap-2">
        {r.pieces.map((p) => (
          <div key={p.name.value}>
            <dt className="inline font-cute text-[18px] text-ink">
              {p.name}
              {c.colon}
            </dt>
            <dd className="inline font-read text-[17px] leading-[1.75] text-ink-soft sm:text-[18px]">
              {p.move}
            </dd>
          </div>
        ))}
      </dl>
      <p className="font-read text-[17px] leading-[1.75] text-ink-soft sm:text-[18px]">
        {r.special}
      </p>
      <h4 className="mt-1 font-cute text-[21px] text-crayon-red sm:text-[22px]">
        {c.winTitle}
      </h4>
      <p className="font-read text-[17px] leading-[1.75] text-ink-soft sm:text-[18px]">
        {r.win}
      </p>
      <LocalizedLink
        className="dd-focus mt-1 self-start font-cute text-[19px] text-crayon-blue underline decoration-dashed underline-offset-4"
        params={{ variant }}
        to="/learn/$variant"
      >
        {c.lessonLink}
      </LocalizedLink>
      <LocalizedLink
        className="dd-focus self-start font-cute text-[19px] text-crayon-blue underline decoration-dashed underline-offset-4"
        data-testid={`learn-rules-${variant}`}
        to={variant === "chess" ? "/rules/chess" : "/rules/xiangqi"}
      >
        {c.rulesLink}
      </LocalizedLink>
    </DoodleCard>
  );
}
