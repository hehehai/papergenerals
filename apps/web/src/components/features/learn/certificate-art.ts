/**
 * The hand-drawn 毕业证书 picture (canvas, colored-pencil look: frame,
 * rainbow, stars, a red stamp): the lesson certificate (lesson-certificate.tsx)
 * and the printable one of /printables (scripts/printables.mjs) draw the
 * same picture with their own words.
 */
import * as Art from "@/game/art";
import { canvasFont } from "@/game/canvas-fonts";

/** The certificate's size in canvas units (landscape, about A4's shape). */
export const CERT_W = 1200;
export const CERT_H = 850;
const W = CERT_W;
const H = CERT_H;

export interface CertificateWords {
  title: string;
  subtitle: string;
  /** Lines separated by "\n". */
  body: string;
  teachers: string;
  date: string;
  stamp: string;
}

export async function drawCertificate(
  canvas: HTMLCanvasElement,
  words: CertificateWords,
  locale: string,
  {
    scale = 1,
    print = false,
  }: {
    /** Canvas pixels per unit (2 for a sharp printout). */
    scale?: number;
    /** White paper without the grain (saves ink). */
    print?: boolean;
  } = {}
) {
  const ctx = canvas.getContext("2d")!;
  canvas.width = W * scale;
  canvas.height = H * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  Art.setSeed(7);
  ctx.fillStyle = print ? "#ffffff" : "#fffbf0";
  ctx.fillRect(0, 0, W, H);
  if (!print) Art.paperGrain(ctx, W, H, 5);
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
