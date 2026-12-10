/**
 * /learn: pick a game to learn (中国象棋 / 国际象棋). Each course card shows
 * the progress kept on this device; a game without lessons would say
 * 「即将上线」.
 */
import { VARIANTS, type Variant } from "@papergenerals/game";
import { useEffect, useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleBadge,
  DoodleButton,
  DoodleCard,
  Grass,
  StarGarland,
  Underline,
  Whale,
} from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { useGameWords } from "@/game/game-words";
import { COURSES } from "@/game/learn/courses";
import { type LessonProgress, loadProgress } from "@/game/learn/progress";
import { VariantIcon } from "../game/common/variant-ui";
import { LearnRules } from "./learn-rules";
import { TeacherAvatar, useTeacherNames } from "./teachers";

export function LearnChooser() {
  const { chooser: c } = useIntlayer("learn");
  const names = useTeacherNames();
  return (
    <div className="container mx-auto max-w-[70rem] px-4 pt-8 pb-16 sm:pt-12">
      <div className="relative">
        <StarGarland className="pointer-events-none absolute -top-6 right-0 w-56 opacity-80 max-sm:hidden" />
        <h1 className="font-brush text-[48px] leading-tight text-ink sm:text-[72px]">
          <Underline color="#e0572e">{c.title}</Underline>
        </h1>
        <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <div className="flex shrink-0 gap-3">
            <TeacherAvatar size={64} who="a" />
            <TeacherAvatar size={64} who="b" />
          </div>
          <p className="max-w-2xl font-read text-[18px] leading-[1.7] text-ink-soft sm:text-[21px]">
            {c.subtitle}
            <span className="sr-only">
              {names.a} · {names.b}
            </span>
          </p>
        </div>
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {VARIANTS.map((v) => (
          <CourseCard key={v} variant={v} />
        ))}
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <LocalizedLink
          className="dd-focus font-cute text-[21px] text-crayon-blue sm:text-[22px] underline decoration-dashed underline-offset-4"
          to="/ai"
        >
          {c.playInstead}
        </LocalizedLink>
        <div aria-hidden className="flex items-end gap-3">
          <Grass className="w-10" />
          <Whale animate="bob" className="w-28" />
        </div>
      </div>
      <LearnRules />
    </div>
  );
}

function CourseCard({ variant }: { variant: Variant }) {
  const { chooser: c } = useIntlayer("learn");
  const words = useGameWords();
  const entry = COURSES[variant];
  const [progress, setProgress] = useState<LessonProgress | null>(null);
  useEffect(() => {
    if (entry)
      setProgress(
        loadProgress(
          variant,
          entry.course.steps.map((s) => s.id)
        )
      );
  }, [entry, variant]);
  const total = entry?.course.steps.length ?? 0;
  const resumeIndex =
    entry && progress?.step
      ? entry.course.steps.findIndex((s) => s.id === progress.step)
      : -1;
  return (
    <DoodleCard
      className="flex flex-col gap-4 p-6"
      data-testid="learn-course"
      data-variant={variant}
      rotate={variant === "chess" ? 0.6 : -0.6}
      tape
      tone={entry ? "white" : "paper"}
    >
      <div className="flex items-center gap-3">
        <VariantIcon className="text-[46px]" variant={variant} />
        <h2 className="font-brush text-[36px] leading-none text-ink sm:text-[40px]">
          {words.variantName(variant)}
        </h2>
        {!entry && (
          <DoodleBadge className="ml-auto" tone="yellow">
            {c.soon}
          </DoodleBadge>
        )}
        {progress?.graduated && (
          <DoodleBadge className="ml-auto" tone="green">
            {c.graduated}
          </DoodleBadge>
        )}
      </div>
      <p className="font-read text-[18px] leading-[1.75] text-ink-soft sm:text-[19px]">
        {variant === "chess"
          ? c.chessBlurb
          : variant === "shogi"
            ? c.shogiBlurb
            : c.xiangqiBlurb}
      </p>
      {entry && (
        <>
          <p className="font-read text-[16px] text-pencil sm:text-[17px]">
            {c.steps({ count: total })}
            {progress && progress.done.length > 0 && (
              <>
                {" · "}
                {c.progress({ done: progress.done.length, total })}
              </>
            )}
          </p>
          <DoodleButton
            block
            data-testid="learn-start"
            render={
              <LocalizedLink
                params={{ variant }}
                search={
                  progress?.graduated
                    ? { step: entry.course.steps[0]!.id }
                    : resumeIndex > 0
                      ? { step: progress!.step }
                      : {}
                }
                to="/learn/$variant"
              />
            }
            size="lg"
            tone="red"
          >
            {progress?.graduated
              ? c.again
              : resumeIndex > 0
                ? c.resume({ n: resumeIndex + 1 })
                : c.start}
          </DoodleButton>
        </>
      )}
    </DoodleCard>
  );
}
