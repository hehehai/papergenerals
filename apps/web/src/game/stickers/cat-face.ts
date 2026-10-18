/** 贴纸分类「脸部」. */
import {
  blob,
  defineCategory,
  mirror,
  pencil,
  pencilCircle,
  shine,
  smooth,
  tapered,
} from "./kit";
import { moreFace } from "./more-face";

export default defineCategory({
  id: "face",
  label: "脸部",
  stickers: {
    glasses: {
      label: "眼镜",
      color: "#2b2420",
      draw(ctx, c) {
        for (const x of [-20, 20]) {
          ctx.save();
          ctx.globalAlpha = 0.45;
          ctx.fillStyle = "#d0ebff";
          ctx.beginPath();
          ctx.arc(x, 0, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          shine(ctx, [
            [x - 8, -5],
            [x - 3, -10],
          ]);
          pencilCircle(ctx, x, 0, 15.5, { color: c, width: 5, amp: 0.4 });
        }
        pencil(
          ctx,
          smooth(
            [
              [-5, -2],
              [0, -7],
              [5, -2],
            ],
            false,
            4
          ),
          { color: c, width: 4, amp: 0.3 }
        );
        pencil(
          ctx,
          [
            [-35, -3],
            [-44, -8],
          ],
          { color: c, width: 4, amp: 0.3 }
        );
        pencil(
          ctx,
          [
            [35, -3],
            [44, -8],
          ],
          { color: c, width: 4, amp: 0.3 }
        );
      },
    },
    moustache: {
      label: "胡子",
      color: "#5c3a21",
      draw(ctx, c) {
        const half = tapered(
          smooth(
            [
              [1, -4],
              [14, 2],
              [28, 0],
              [38, -9],
              [37, -18],
              [30, -16],
            ],
            false,
            6
          ),
          (t) => (t < 0.6 ? 15 - t * 6 : 11.4 * (1 - (t - 0.6) / 0.4) + 2.5)
        );
        blob(ctx, half, c, { angle: -0.4, wash: 0.65 });
        blob(ctx, mirror(half), c, { angle: 0.4, wash: 0.65 });
        shine(ctx, [
          [9, -4],
          [17, -3],
        ]);
        shine(ctx, [
          [-9, -4],
          [-17, -3],
        ]);
      },
    },
    ...moreFace,
  },
});
