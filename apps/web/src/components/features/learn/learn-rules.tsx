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
  const course = (variant: "xiangqi" | "chess") => {
    const meta = variant === "chess" ? page.chess : page.xiangqi;
    const rules = variant === "chess" ? c.chess : c.xiangqi;
    return courseSchema(variant, locale, {
      name: meta.title.value,
      description: meta.description.value,
      teaches: rules.pieces.map((p) => p.name.value),
    });
  };
  return (
    <section
      aria-labelledby="learn-rules-title"
      className="mt-14"
      data-testid="learn-rules"
      id="rules"
    >
      {/* The two courses (cards above), what they teach from the rules below. */}
      <JsonLd data={courseListSchema([course("chess"), course("xiangqi")])} />
      <h2
        className="font-brush text-[34px] leading-tight text-ink sm:text-[42px]"
        id="learn-rules-title"
      >
        {c.title}
      </h2>
      <p className="mt-1 font-hand text-[21px] text-pencil">{c.subtitle}</p>
      <div className="mt-6 grid items-start gap-6 md:grid-cols-2">
        {(["chess", "xiangqi"] as const).map((variant) => (
          <RulesCard key={variant} variant={variant} />
        ))}
      </div>
      <h3 className="mt-8 font-hand text-[26px] text-ink">{c.more.title}</h3>
      <ul className="mt-2 flex flex-col gap-1.5 font-cute text-[17px]">
        {(
          [
            ["/puzzles", c.more.puzzles],
            ["/checkmates/xiangqi", c.more.checkmates],
            ["/xiangqi-vs-chess", c.more.vs],
            ["/games/chess/opera-game", c.more.opera],
            ["/xiangqi-for-kids", c.more.kids],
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
        <h3 className="font-brush text-[28px] leading-none text-ink">
          {r.headline}
        </h3>
      </div>
      <p className="font-read text-[15px] leading-relaxed text-ink-soft">
        {r.board}
      </p>
      <h4 className="mt-1 font-hand text-[22px] text-crayon-red">
        {c.piecesTitle}
      </h4>
      <dl className="flex flex-col gap-2">
        {r.pieces.map((p) => (
          <div key={p.name.value}>
            <dt className="inline font-cute text-[16px] text-ink">
              {p.name}
              {c.colon}
            </dt>
            <dd className="inline font-read text-[15px] leading-relaxed text-ink-soft">
              {p.move}
            </dd>
          </div>
        ))}
      </dl>
      <p className="font-read text-[15px] leading-relaxed text-ink-soft">
        {r.special}
      </p>
      <h4 className="mt-1 font-hand text-[22px] text-crayon-red">
        {c.winTitle}
      </h4>
      <p className="font-read text-[15px] leading-relaxed text-ink-soft">
        {r.win}
      </p>
      <LocalizedLink
        className="dd-focus mt-1 self-start font-hand text-[20px] text-crayon-blue underline decoration-dashed underline-offset-4"
        params={{ variant }}
        to="/learn/$variant"
      >
        {c.lessonLink}
      </LocalizedLink>
      <LocalizedLink
        className="dd-focus self-start font-hand text-[20px] text-crayon-blue underline decoration-dashed underline-offset-4"
        data-testid={`learn-rules-${variant}`}
        to={variant === "chess" ? "/rules/chess" : "/rules/xiangqi"}
      >
        {c.rulesLink}
      </LocalizedLink>
    </DoodleCard>
  );
}
