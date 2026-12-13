/** Turn a hand-drawn line design (2D strokes) into a 3D "colored wire" sculpture. */
import type { PieceDesign, Side } from "@papergenerals/game";
import * as THREE from "three";
import { sideColor } from "./art";
import { releaseArt } from "./figure-cache";
import { CLASSIC_DISC_TOP } from "./draw-strokes";

function gradientMap() {
  const toonGradient = new THREE.DataTexture(
    new Uint8Array([90, 170, 255]),
    3,
    1,
    THREE.RedFormat
  );
  toonGradient.minFilter = THREE.NearestFilter;
  toonGradient.magFilter = THREE.NearestFilter;
  toonGradient.needsUpdate = true;
  return toonGradient;
}

export function inkOutline() {
  const material = new THREE.MeshBasicMaterial({
    color: 0x2b2420,
    side: THREE.BackSide,
  });
  material.userData.shared = true;
  return material;
}

export class WireResources {
  readonly outline = inkOutline();
  private gradient?: THREE.DataTexture;
  private colors = new Map<string, THREE.MeshToonMaterial>();

  toon(color: string) {
    let m = this.colors.get(color);
    if (!m) {
      m = new THREE.MeshToonMaterial({
        color,
        gradientMap: (this.gradient ??= gradientMap()),
      });
      this.colors.set(color, m);
    }
    return m;
  }

  dispose() {
    this.outline.dispose();
    this.gradient?.dispose();
    for (const material of this.colors.values()) material.dispose();
    this.colors.clear();
  }
}

export interface FigureOptions {
  /** World height that the full drawing canvas (0..1) maps to. */
  height?: number;
  thickness?: number;
  depth?: number;
}

/**
 * How drawing-canvas coordinates map onto the figure: the drawing is centred
 * horizontally and its lowest point stands on the disc. Pieces without a
 * drawing (stickers only) use the canvas centre and baseline.
 */
export function figureFrame(design: Pick<PieceDesign, "strokes">) {
  let minX = 1;
  let maxX = 0;
  let minY = 1;
  let any = false;
  for (const s of design.strokes) {
    if (s.pts.length < 2) continue;
    any = true;
    for (const [x, y] of s.pts) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
    }
  }
  return any
    ? { cx: (minX + maxX) / 2, minY }
    : { cx: 0.5, minY: CLASSIC_DISC_TOP };
}

export function buildFigure(
  assets: WireResources,
  design: PieceDesign,
  side: Side,
  { height = 1.2, thickness = 0.026, depth = 0.16 }: FigureOptions = {}
) {
  const group = new THREE.Group();
  const strokes = design.strokes.filter((s) => s.pts.length >= 2);
  if (!strokes.length) return group;
  const { cx, minY } = figureFrame(design);
  const k = height;
  strokes.forEach((s, i) => {
    const n = s.pts.length;
    const first = s.pts[0]!;
    const last = s.pts[n - 1]!;
    const closed =
      n > 3 && Math.hypot(first[0] - last[0], first[1] - last[1]) < 0.04;
    // a little depth so it reads as a sculpture (kept small: more scatter
    // turns a flat drawing into a tangle from the board's camera)
    const layer = ((i % 3) - 1) * depth * 0.22;
    const pts = s.pts.map(([x, y], j) => {
      const t = j / (n - 1);
      const bulge = closed
        ? Math.sin(t * Math.PI * 2) * depth * 0.35
        : Math.sin(t * Math.PI) * depth * (i % 2 ? 0.4 : -0.4);
      return new THREE.Vector3((x - cx) * k, (y - minY) * k, layer + bulge);
    });
    const clean = [pts[0]!];
    for (const p of pts.slice(1))
      if (p.distanceTo(clean[clean.length - 1]!) > 0.004) clean.push(p);
    if (clean.length < 2)
      clean.push(clean[0]!.clone().add(new THREE.Vector3(0.01, 0, 0)));
    const curve = new THREE.CatmullRomCurve3(clean, closed, "catmullrom", 0.5);
    const segs = Math.min(240, Math.max(12, clean.length * 6));
    const r = thickness * (s.width || 1);
    const color = s.color === "auto" ? sideColor(side) : s.color;
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, segs, r, 7, closed),
      assets.toon(color)
    );
    const outline = new THREE.Mesh(
      new THREE.TubeGeometry(curve, segs, r * 1.75, 6, closed),
      assets.outline
    );
    group.add(outline, tube);
    if (!closed)
      for (const p of [clean[0]!, clean[clean.length - 1]!]) {
        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(r * 1.4, 8, 6),
          assets.outline
        );
        const capIn = new THREE.Mesh(
          new THREE.SphereGeometry(r, 8, 6),
          assets.toon(color)
        );
        cap.position.copy(p);
        capIn.position.copy(p);
        group.add(cap, capIn);
      }
  });
  group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = true;
  });
  return group;
}

export function disposeFigure(group: THREE.Object3D) {
  // Async builders (paper standees) check this before filling the group in.
  group.userData.disposed = true;
  group.traverse((o) => {
    releaseArt(o);
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && !mesh.geometry.userData.shared) mesh.geometry.dispose();
  });
}
