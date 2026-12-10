/**
 * 毕业证书: a hand-drawn certificate (canvas, colored-pencil look: frame,
 * rainbow, stars, a red 毕业 stamp, the two teachers) for winning the
 * graduation game. The name can be changed; 「保存图片」 downloads a PNG.
 * The subtitle and the text name the game (中国象棋 / 国际象棋).
 */
import type { Variant } from "@papergenerals/game";
import { useEffect, useRef, useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { DoodleButton, DoodleCard, DoodleInput } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { toCanvasLocale } from "@/game/canvas-fonts";
import { formatDate } from "@/lib/formatters";
import { drawCertificate } from "./certificate-art";

export function LessonCertificate({
  variant,
  name,
  date,
  onClose,
  onRename,
}: {
  variant: Variant;
  name: string;
  date: number;
  onClose: () => void;
  onRename: (name: string) => void;
}) {
  const { certificate: c } = useIntlayer("learn");
  const { locale } = useLocale();
  const canvasLocale = toCanvasLocale(String(locale));
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [draft, setDraft] = useState(name);
  const shown = draft.trim() || c.defaultName.value;
  const course =
    variant === "chess" ? c.chess : variant === "shogi" ? c.shogi : c.xiangqi;
  const body = course.body({ name: shown }).value;
  const words = {
    title: c.title.value,
    subtitle: course.subtitle.value,
    body,
    teachers: c.teachers.value,
    date: formatDate(date, "", canvasLocale),
    stamp: c.stamp.value,
  };
  const key = JSON.stringify(words);
  useEffect(() => {
    if (canvasRef.current)
      void drawCertificate(canvasRef.current, JSON.parse(key), canvasLocale);
  }, [key, canvasLocale]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const save = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${c.fileName.value}.png`;
    a.click();
  };

  return (
    <div
      aria-modal
      className="fixed inset-0 z-50 grid grid-cols-[minmax(0,1fr)] place-items-center overflow-y-auto bg-[rgba(40,34,30,.45)] p-3"
      data-testid="lesson-certificate"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
    >
      <DoodleCard
        className="flex w-full max-w-[760px] flex-col gap-3 p-4 sm:p-5"
        tape
        tone="white"
      >
        <canvas
          aria-label={`${words.title} · ${shown}`}
          className="h-auto w-full rounded-sm shadow-paper"
          ref={canvasRef}
          role="img"
        />
        <label className="flex flex-col gap-1">
          <span className="font-hand text-[17px] text-pencil">
            {c.nameLabel}
          </span>
          <DoodleInput
            data-testid="lesson-cert-name"
            maxLength={24}
            onBlur={() => onRename(draft.trim() || c.defaultName.value)}
            onChange={(e) => setDraft(e.target.value)}
            value={draft}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <DoodleButton
            data-testid="lesson-cert-save"
            onClick={save}
            tone="red"
          >
            {c.save}
          </DoodleButton>
          <DoodleButton render={<LocalizedLink to="/ai" />} tone="blue">
            {c.playAi}
          </DoodleButton>
          <DoodleButton
            className="ml-auto"
            data-testid="lesson-cert-close"
            onClick={onClose}
          >
            {c.close}
          </DoodleButton>
        </div>
      </DoodleCard>
    </div>
  );
}
