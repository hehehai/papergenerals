import { MAX_IMAGE_LAYERS, type ImageLayer } from "@papergenerals/game";
import { useEffect, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleLoader, DoodleRange } from "@/components/doodle";
import { cpuCanvas } from "@/game/canvas";
import { canvasBlob, decodeImage, putImageBlob } from "@/game/image-assets";
import { loadImageLayer } from "@/game/image-layers";
import { WorkshopImageEditor } from "./workshop-image-editor";

function ImageThumb({ layer }: { layer: ImageLayer }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    const { source, mask, crop } = layer;
    loadImageLayer({ source, mask })
      .then((img) => {
        if (!live || !ref.current) return;
        const ctx = ref.current.getContext("2d")!;
        ctx.clearRect(0, 0, 48, 48);
        const w = crop.w * img.width,
          h = crop.h * img.height,
          k = 44 / Math.max(w, h);
        ctx.drawImage(
          img,
          crop.x * img.width,
          crop.y * img.height,
          w,
          h,
          (48 - w * k) / 2,
          (48 - h * k) / 2,
          w * k,
          h * k
        );
      })
      .catch(() => {
        /* The editor shows an actionable load error. */
      });
    return () => {
      live = false;
    };
  }, [layer.source, layer.mask, layer.crop]);
  return (
    <canvas ref={ref} width={48} height={48} className="size-12 shrink-0" />
  );
}

export function WorkshopImages({
  images,
  selected,
  onSelect,
  onChange,
  onGestureStart,
  onGestureEnd,
  onEditing,
}: {
  images: ImageLayer[];
  selected: string | null;
  onSelect: (id: string | null) => void;
  onChange: (images: ImageLayer[]) => void | boolean;
  onGestureStart: () => void;
  onGestureEnd: () => void;
  onEditing: (editing: boolean) => void;
}) {
  const c = useIntlayer("workshop-images");
  const [editing, setEditing] = useState<ImageLayer | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true),
    input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    onEditing(!!editing || busy);
    return () => onEditing(false);
  }, [editing, busy, onEditing]);
  const layer = images.find((i) => i.id === selected);
  const patch = (change: Partial<ImageLayer>) => {
    if (layer)
      onChange(
        images.map((i) => (i.id === layer.id ? { ...i, ...change } : i))
      );
  };
  const importFile = async (file: File) => {
    setError(null);
    setBusy(true);
    try {
      if (
        !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
        file.size > 10 * 1024 * 1024
      )
        throw new Error("invalid");
      const img = await decodeImage(file);
      if (
        img.width * img.height > 16_000_000 ||
        img.width / img.height > 100 ||
        img.height / img.width > 100
      )
        throw new Error("invalid");
      const k = Math.min(1, 1200 / Math.max(img.width, img.height));
      const cv = cpuCanvas(img.width * k, img.height * k);
      cv.getContext("2d")!.drawImage(img, 0, 0, cv.width, cv.height);
      const blob = await canvasBlob(cv);
      if (blob.size > 4 * 1024 * 1024) throw new Error("invalid");
      const source = await putImageBlob(blob);
      if (!alive.current) return;
      const aspect = cv.width / cv.height;
      setEditing({
        id: crypto.randomUUID(),
        source,
        name: file.name.slice(0, 100),
        aspect,
        x: 0.5,
        y: 0.5,
        width: Math.max(0.05, Math.min(0.65, 0.65 * aspect)),
        rot: 0,
        aboveInk: false,
        crop: { x: 0, y: 0, w: 1, h: 1 },
        mask: [],
      });
    } catch (error) {
      if (alive.current)
        setError(
          error instanceof Error && error.message === "invalid"
            ? c.invalid.value
            : c.error.value
        );
    } finally {
      if (alive.current) setBusy(false);
    }
  };
  const shift = (direction: number) => {
    const index = images.findIndex((i) => i.id === selected),
      next = index + direction;
    if (index < 0 || next < 0 || next >= images.length) return;
    const result = [...images];
    [result[index], result[next]] = [result[next]!, result[index]!];
    onChange(result);
  };
  const range = (
    key: "width" | "rot" | "x" | "y",
    label: string,
    min: number,
    max: number,
    step: number
  ) =>
    layer && (
      <label
        className="flex min-w-0 items-center gap-2 text-sm text-ink-soft"
        onPointerDown={onGestureStart}
        onPointerUp={onGestureEnd}
        onPointerCancel={onGestureEnd}
        onBlur={onGestureEnd}
      >
        <span className="w-16 shrink-0">{label}</span>
        <DoodleRange
          className="min-w-0 flex-1"
          min={min}
          max={max}
          step={step}
          value={layer[key]}
          aria-label={label}
          onChange={(value) => patch({ [key]: value })}
        />
        <output className="w-12 shrink-0 text-right font-hand text-lg leading-none tabular-nums text-pencil">
          {key === "rot"
            ? `${Math.round((layer[key] * 180) / Math.PI)}°`
            : `${Math.round(layer[key] * 100)}%`}
        </output>
      </label>
    );
  return (
    <section data-testid="workshop-images">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h3 className="font-hand text-[26px] text-ink-soft">{c.title}</h3>
        <DoodleButton
          size="sm"
          tone="orange"
          disabled={busy || !!editing || images.length >= MAX_IMAGE_LAYERS}
          onClick={() => input.current?.click()}
        >
          {c.add}
        </DoodleButton>
        <input
          ref={input}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          aria-label={c.add.value}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void importFile(file);
          }}
        />
      </div>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">{c.hint}</p>
      <p className="mt-1 text-xs text-faint">{c.limit}</p>
      {busy && (
        <DoodleLoader className="mt-2 flex text-base" label={c.loading.value} />
      )}
      {error && (
        <p className="mt-2 text-sm text-crayon-red" role="alert">
          {error}
        </p>
      )}
      {!editing && (
        <>
          <div className="mt-3 flex flex-wrap gap-2">
            {images.map((i) => (
              <button
                key={i.id}
                type="button"
                aria-pressed={selected === i.id}
                onClick={() => onSelect(i.id)}
                className={`dd-focus flex min-h-14 max-w-full items-center gap-2 rounded-xl border-2 px-2.5 transition-colors ${selected === i.id ? "border-[#d9480f] bg-[#fff1e2] shadow-[2px_3px_0_#d9a17d]" : "border-dashed border-ink-soft/30 bg-[#fffdf8] hover:border-[#d9480f]/60"}`}
              >
                <ImageThumb layer={i} />
                <span className="max-w-32 truncate text-sm">{i.name}</span>
              </button>
            ))}
          </div>
          {layer && (
            <div className="mt-3 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {range("width", c.size.value, 0.05, 2, 0.01)}
                {range("rot", c.rotation.value, -Math.PI, Math.PI, 0.01)}
                {range("x", c.x.value, 0, 1, 0.01)}
                {range("y", c.y.value, 0, 1, 0.01)}
              </div>
              <label className="flex min-h-10 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={layer.aboveInk}
                  onChange={(e) => patch({ aboveInk: e.target.checked })}
                />
                {c.above}
              </label>
              <div className="flex flex-wrap gap-2">
                <DoodleButton
                  size="sm"
                  tone="orange"
                  onClick={() => setEditing(layer)}
                >
                  {c.edit}
                </DoodleButton>
                <DoodleButton
                  size="sm"
                  tone="ghost"
                  disabled={images[0]?.id === selected}
                  onClick={() => shift(-1)}
                >
                  {c.backward}
                </DoodleButton>
                <DoodleButton
                  size="sm"
                  tone="ghost"
                  disabled={images.at(-1)?.id === selected}
                  onClick={() => shift(1)}
                >
                  {c.forward}
                </DoodleButton>
                <DoodleButton
                  size="sm"
                  tone="ghost"
                  onClick={() => {
                    onChange(images.filter((i) => i.id !== selected));
                    onSelect(null);
                  }}
                >
                  {c.remove}
                </DoodleButton>
              </div>
            </div>
          )}
        </>
      )}
      {editing && (
        <WorkshopImageEditor
          key={editing.id}
          layer={editing}
          onCancel={() => setEditing(null)}
          onApply={(value) => {
            const accepted = onChange(
              images.some((i) => i.id === value.id)
                ? images.map((i) => (i.id === value.id ? value : i))
                : [...images, value]
            );
            if (accepted === false) return;
            onSelect(value.id);
            setEditing(null);
          }}
        />
      )}
    </section>
  );
}
