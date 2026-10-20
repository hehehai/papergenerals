import {
  MAX_MASK_POINTS,
  type ImageLayer,
  type ImageMaskStroke,
} from "@papergenerals/game";
import { useEffect, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleLoader } from "@/components/doodle";
import { decodeImage, sourceBlob } from "@/game/image-assets";
import { imageMask, maskedImage, paintMask } from "@/game/image-layers";

const checker = {
  backgroundColor: "#fffdf6",
  backgroundImage:
    "conic-gradient(#ded8cd 25%, transparent 0 50%, #ded8cd 0 75%, transparent 0)",
  backgroundSize: "20px 20px",
};
const unit = (v: number) => Math.max(0, Math.min(1, v));

export function WorkshopImageEditor({
  layer,
  onApply,
  onCancel,
}: {
  layer: ImageLayer;
  onApply: (layer: ImageLayer) => void;
  onCancel: () => void;
}) {
  const c = useIntlayer("workshop-images");
  const [draft, setDraft] = useState(layer);
  const [past, setPast] = useState<ImageLayer[]>([]);
  const [future, setFuture] = useState<ImageLayer[]>([]);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [mode, setMode] = useState<"erase" | "restore" | "crop">("erase");
  const [radius, setRadius] = useState(0.04);
  const [zoom, setZoom] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const ref = useRef<HTMLCanvasElement>(null);
  const active = useRef<{
    pointer: number;
    base: ImageLayer;
    stroke?: ImageMaskStroke;
    mask?: HTMLCanvasElement;
    start: [number, number];
    crop?: ImageLayer["crop"];
  } | null>(null);
  useEffect(() => {
    let live = true;
    sourceBlob(layer.source)
      .then(decodeImage)
      .then((image) => {
        if (live) setImg(image);
      })
      .catch(() => {
        if (live) setError(c.error.value);
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [layer.source, c.error.value]);
  const paint = (value: ImageLayer, mask?: HTMLCanvasElement) => {
    const cv = ref.current;
    if (!cv || !img) return;
    const ctx = cv.getContext("2d")!;
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (mask) {
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(mask, 0, 0, cv.width, cv.height);
      ctx.globalCompositeOperation = "source-over";
    } else
      ctx.drawImage(maskedImage(img, value.mask), 0, 0, cv.width, cv.height);
    const { x, y, w, h } = value.crop;
    ctx.fillStyle = "rgba(43,36,32,0.35)";
    ctx.beginPath();
    ctx.rect(0, 0, cv.width, cv.height);
    ctx.rect(x * cv.width, y * cv.height, w * cv.width, h * cv.height);
    ctx.fill("evenodd");
    ctx.strokeStyle = "#d9480f";
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.strokeRect(x * cv.width, y * cv.height, w * cv.width, h * cv.height);
    ctx.setLineDash([]);
  };
  useEffect(() => {
    paint(draft);
  });
  const commit = (next: ImageLayer) => {
    setPast((p) => [...p.slice(-49), draft]);
    setFuture([]);
    setDraft(next);
    setError(null);
  };
  const point = (e: React.PointerEvent): [number, number] => {
    const box = ref.current!.getBoundingClientRect();
    return [
      unit((e.clientX - box.left) / box.width),
      unit((e.clientY - box.top) / box.height),
    ];
  };
  const down = (e: React.PointerEvent) => {
    if (!img || active.current || (e.pointerType === "mouse" && e.button !== 0))
      return;
    if (
      mode !== "crop" &&
      (draft.mask.length >= 300 ||
        draft.mask.reduce((n, s) => n + s.pts.length, 0) >= MAX_MASK_POINTS)
    ) {
      setError(c.complex.value);
      return;
    }
    ref.current!.setPointerCapture(e.pointerId);
    const p = point(e);
    const stroke = mode === "crop" ? undefined : { mode, radius, pts: [p] };
    const mask = imageMask(img, draft.mask);
    active.current = {
      pointer: e.pointerId,
      base: draft,
      stroke,
      mask,
      start: p,
    };
    if (stroke) {
      paintMask(mask.getContext("2d")!, stroke, mask.width, mask.height);
      paint(draft, mask);
    }
  };
  const move = (e: React.PointerEvent) => {
    const a = active.current;
    if (!a || a.pointer !== e.pointerId) return;
    const p = point(e);
    if (a.stroke) {
      const last = a.stroke.pts.at(-1)!;
      if (Math.hypot(last[0] - p[0], last[1] - p[1]) < 0.001) return;
      if (
        a.stroke.pts.length >= 1000 ||
        a.base.mask.reduce((n, s) => n + s.pts.length, 0) +
          a.stroke.pts.length >=
          MAX_MASK_POINTS
      ) {
        setError(c.complex.value);
        return;
      }
      a.stroke.pts.push(p);
      paintMask(
        a.mask!.getContext("2d")!,
        { ...a.stroke, pts: [last, p] },
        a.mask!.width,
        a.mask!.height
      );
      paint(a.base, a.mask);
    } else {
      const x = Math.min(a.start[0], p[0]),
        y = Math.min(a.start[1], p[1]);
      const w = Math.abs(p[0] - a.start[0]),
        h = Math.abs(p[1] - a.start[1]);
      if (w >= 0.01 && h >= 0.01) {
        a.crop = { x, y, w, h };
        paint({ ...a.base, crop: a.crop }, a.mask);
      }
    }
  };
  const up = (e: React.PointerEvent, cancel = false) => {
    const a = active.current;
    if (!a || a.pointer !== e.pointerId) return;
    active.current = null;
    if (cancel) {
      paint(draft);
      return;
    }
    if (a.stroke) commit({ ...a.base, mask: [...a.base.mask, a.stroke] });
    else if (a.crop) commit({ ...a.base, crop: a.crop });
  };
  const apply = () => {
    if (!img) return;
    const cv = maskedImage(img, draft.mask),
      crop = draft.crop;
    const data = cv
      .getContext("2d")!
      .getImageData(
        Math.floor(crop.x * cv.width),
        Math.floor(crop.y * cv.height),
        Math.max(1, Math.floor(crop.w * cv.width)),
        Math.max(1, Math.floor(crop.h * cv.height))
      ).data;
    let visible = false;
    for (let i = 3; i < data.length; i += 4)
      if (data[i]! > 25) {
        visible = true;
        break;
      }
    if (!visible) {
      setError(c.empty.value);
      return;
    }
    onApply(draft);
  };
  return (
    <section
      className="mt-4 border-t border-dashed border-ink-soft/30 pt-4"
      aria-label={c.edit.value}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="mr-auto max-w-full truncate font-hand text-2xl">
          {layer.name}
        </h3>
        {(["erase", "restore", "crop"] as const).map((tool) => (
          <DoodleButton
            key={tool}
            size="sm"
            tone={mode === tool ? "orange" : "ghost"}
            aria-pressed={mode === tool}
            onClick={() => setMode(tool)}
          >
            {c[tool]}
          </DoodleButton>
        ))}
      </div>
      <p className="my-2 text-sm text-ink-soft">
        {mode === "crop" ? c.cropHint : c.eraseHint}
      </p>
      <div className="flex flex-wrap gap-4">
        {mode !== "crop" && (
          <label className="flex items-center gap-2 text-sm">
            {c.brush}
            <input
              type="range"
              min="0.005"
              max="0.15"
              step="0.005"
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
            />
          </label>
        )}
        <label className="flex items-center gap-2 text-sm">
          {c.zoom}
          <input
            type="range"
            min="1"
            max="3"
            step="0.25"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
          />
        </label>
      </div>
      {loading && (
        <DoodleLoader className="text-base" label={c.loading.value} />
      )}
      <div
        className="my-3 max-h-[60vh] overflow-auto rounded-sm border border-ink-soft/20"
        style={checker}
      >
        {img && (
          <canvas
            ref={ref}
            width={Math.max(
              1,
              Math.round(
                img.width * Math.min(1, 840 / Math.max(img.width, img.height))
              )
            )}
            height={Math.max(
              1,
              Math.round(
                img.height * Math.min(1, 840 / Math.max(img.width, img.height))
              )
            )}
            style={{
              width: `${zoom * 100}%`,
              maxWidth: "none",
              touchAction: "none",
              cursor: "crosshair",
            }}
            className="block"
            aria-label={c.canvas.value}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={(e) => up(e)}
            onPointerCancel={(e) => up(e, true)}
          />
        )}
      </div>
      {error && (
        <p role="alert" className="mb-2 text-sm text-crayon-red">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <DoodleButton
          size="sm"
          tone="ghost"
          disabled={!past.length}
          onClick={() => {
            setFuture((f) => [...f, draft]);
            setDraft(past.at(-1)!);
            setPast((p) => p.slice(0, -1));
          }}
        >
          {c.undo}
        </DoodleButton>
        <DoodleButton
          size="sm"
          tone="ghost"
          disabled={!future.length}
          onClick={() => {
            setPast((p) => [...p, draft]);
            setDraft(future.at(-1)!);
            setFuture((f) => f.slice(0, -1));
          }}
        >
          {c.redo}
        </DoodleButton>
        <DoodleButton
          size="sm"
          tone="ghost"
          onClick={() => commit({ ...draft, crop: { x: 0, y: 0, w: 1, h: 1 } })}
        >
          {c.resetCrop}
        </DoodleButton>
        <DoodleButton size="sm" tone="ghost" onClick={onCancel}>
          {c.cancel}
        </DoodleButton>
        <DoodleButton size="sm" disabled={!img} onClick={apply}>
          {c.apply}
        </DoodleButton>
      </div>
    </section>
  );
}
