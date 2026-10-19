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
import * as Art from "@/game/art";
import { canvasFont, toCanvasLocale } from "@/game/canvas-fonts";
import { formatDate } from "@/lib/formatters";

const W = 1200;
const H = 850;

async function drawCertificate(
  canvas: HTMLCanvasElement,
  words: {
    title: string;
    subtitle: string;
    body: string;
    teachers: string;
    date: string;
    stamp: string;
  },
  locale: string
) {
  const ctx = canvas.getContext("2d")!;
  canvas.width = W;
  canvas.height = H;
  Art.setSeed(7);
  ctx.fillStyle = "#fffbf0";
  ctx.fillRect(0, 0, W, H);
  Art.paperGrain(ctx, W, H, 5);
  // Double pencil frame.
  const frame = (m: number, color: string, width: number) =>
    Art.pencil(
      ctx,
      [
        [m, m],
        [W - m, m],
        [W - m, H - m],
        [m, H - m],
        [m, m],
      ],
      { color, width, alpha: 0.85 }
    );
  frame(34, "#c0392b", 5);
  frame(50, "#d4a017", 3);
  Art.doodleRainbow(ctx, W / 2, 230, 330);
  Art.doodleSun(ctx, 150, 150, 70);
  Art.doodleCloud(ctx, W - 170, 140, 60, "#6b84c9");
  for (let i = 0; i < 7; i++)
    Art.doodleStar(ctx, 220 + i * 127, 112 + Math.sin(i * 1.3) * 12, 24);
  const brush = await canvasFont("brush", 104, locale, words.title);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#2b2420";
  ctx.font = brush;
  ctx.fillText(words.title, W / 2, 300);
  ctx.font = await canvasFont("hand", 40, locale, words.subtitle);
  ctx.fillStyle = "#6b625a";
  ctx.fillText(words.subtitle, W / 2, 360);
  const lines = words.body.split("\n");
  ctx.font = await canvasFont("cute", 38, locale, words.body);
  ctx.fillStyle = "#2b2420";
  lines.forEach((line, i) => {
    ctx.fillText(line, W / 2, 450 + i * 58);
  });
  ctx.font = await canvasFont("hand", 36, locale, words.teachers + words.date);
  ctx.fillStyle = "#5c5470";
  ctx.textAlign = "left";
  ctx.fillText(words.teachers, 110, H - 92);
  ctx.textAlign = "right";
  ctx.fillText(words.date, W - 230, H - 92);
  // Red stamp.
  ctx.save();
  ctx.translate(W - 150, H - 150);
  ctx.rotate(-0.25);
  Art.pencilCircle(ctx, 0, 0, 72, { color: "#d6336c", width: 6, alpha: 0.9 });
  Art.pencilCircle(ctx, 0, 0, 58, { color: "#d6336c", width: 3, alpha: 0.7 });
  ctx.font = await canvasFont(
    "brush",
    words.stamp.length > 3 ? 34 : 44,
    locale,
    words.stamp
  );
  ctx.fillStyle = "#d6336c";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(words.stamp, 0, 2);
  ctx.restore();
}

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
  const course = variant === "chess" ? c.chess : c.xiangqi;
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
