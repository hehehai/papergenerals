/**
 * What is drawn on the paper over the board: move trails (dotted ink, the
 * scribble of a capture, eraser crumbs, promotion stars), the selected
 * piece's targets, the check ring, lesson marks — each on its own 2D layer,
 * composed into one texture on a plane just above the paper — and
 * the lesson's pulsing targets on a plane of their own (its opacity
 * breathes).
 */
import type { Board, Side, Square } from "@papergenerals/game";
import * as THREE from "three";
import * as Art from "../art";
import type { BoardGeometry } from "../board-geometry";
import { makeCanvas, wipe } from "../canvas";
import { canvasTexture } from "./boil";
import { drawCheck, drawTargets, OV_PX, pulseAlpha, trailPath } from "./ink";
import { InkLayer } from "./ink-layer";
import { type BoardMark, drawMarks } from "./marks";

type Plane = THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;

export class BoardOverlay {
  private canvas = makeCanvas(1, 1);
  private trail = new InkLayer(this.canvas);
  private hint = new InkLayer(this.canvas);
  private check = new InkLayer(this.canvas);
  private marks = new InkLayer(this.canvas);
  private pulse = new InkLayer(this.canvas);
  private overlay: Plane;
  private glow: Plane;
  private dirty = false;

  constructor(
    world: THREE.Group,
    private geo: BoardGeometry,
    private changed: () => void,
    private anisotropy = 4
  ) {
    this.anisotropy = Math.min(4, anisotropy);
    const plane = (y: number, order: number) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(),
        new THREE.MeshBasicMaterial({
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = y;
      mesh.renderOrder = order;
      world.add(mesh);
      return mesh;
    };
    this.overlay = plane(0.008, 3);
    this.glow = plane(0.006, 2);
    this.setGeometry(geo);
  }

  get pulsing() {
    return this.pulse.active;
  }

  /** A new texture per size (WebGL textures cannot be resized after upload). */
  setGeometry(geo: BoardGeometry) {
    this.geo = geo;
    const { w, h } = geo.overlay;
    this.canvas.width = w * OV_PX;
    this.canvas.height = h * OV_PX;
    for (const layer of [
      this.trail,
      this.hint,
      this.check,
      this.marks,
      this.pulse,
    ])
      layer.clear();
    const reset = (mesh: Plane, c: HTMLCanvasElement) => {
      mesh.scale.set(w, h, 1);
      mesh.material.map?.dispose();
      mesh.material.map = canvasTexture(c, this.anisotropy);
    };
    reset(this.overlay, this.canvas);
    reset(this.glow, this.pulse.canvas);
    this.glow.visible = false;
    this.dirty = false;
  }

  /** Overlay canvas px of a square (the overlay is centred on the board). */
  point = (x: number, y: number): [number, number] => {
    const w = this.geo.toWorld(x, y);
    const ov = this.geo.overlay;
    return [(w.x + ov.w / 2) * OV_PX, (w.z + ov.h / 2) * OV_PX];
  };

  /** Coalesce selection, resync and simultaneous trails before the next draw. */
  private invalidate() {
    if (this.dirty) return;
    this.dirty = true;
    this.changed();
  }

  flush() {
    if (!this.dirty) return;
    this.dirty = false;
    const ctx = this.canvas.getContext("2d")!;
    wipe(ctx);
    this.marks.paint(ctx);
    this.trail.paint(ctx);
    this.check.paint(ctx);
    this.hint.paint(ctx);
    this.overlay.material.map!.needsUpdate = true;
  }

  breathe(t: number, reducedMotion = false) {
    if (this.pulsing) this.glow.material.opacity = pulseAlpha(t, reducedMotion);
  }

  drawTargets(
    board: Board,
    square: Square | null,
    targets: Square[],
    side: Side
  ) {
    if (!targets.length) return;
    drawTargets(this.hint.draw(), this.point, board, square, targets, side);
    this.invalidate();
  }

  clearTargets() {
    if (this.hint.clear()) this.invalidate();
  }

  setCheck(square: Square | null) {
    if (!this.check.clear() && !square) return;
    if (square) drawCheck(this.check.draw(), this.point, square);
    this.invalidate();
  }

  setMarks(marks: readonly BoardMark[]) {
    if (!marks.length && !this.marks.active && !this.pulsing) return;
    this.marks.clear();
    this.pulse.clear();
    drawMarks(this.marks, this.pulse, marks, this.point);
    this.glow.visible = this.pulsing;
    if (this.pulsing) this.glow.material.map!.needsUpdate = true;
    this.invalidate();
  }

  // ---------------------------------------------------------------- trails

  clearTrails() {
    if (this.trail.clear()) this.invalidate();
  }

  /** Older trails fade when a new move is drawn. */
  fadeTrails() {
    if (!this.trail.active) return;
    const ctx = this.trail.draw();
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
  }

  /** Draws the dotted ink trail; returns a function that reveals it up to t∈[0,1]. */
  drawTrail(from: Square, to: Square, side: Side, initial: number) {
    const color = Art.sideColor(side);
    const [ax, ay] = this.point(from[0], from[1]);
    const [bx, by] = this.point(to[0], to[1]);
    const path = trailPath([ax, ay], [bx, by], true);
    Art.pencilCircle(this.trail.draw(), ax, ay, 30, {
      color,
      width: 3,
      alpha: 0.7,
    });
    this.invalidate();
    let drawn = 0;
    const reveal = (t: number) => {
      const want = Math.floor(t * path.count);
      if (want <= drawn) return;
      const ctx = this.trail.draw();
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.85;
      for (; drawn < want; drawn++) {
        const { x, y, r } = path.dot(drawn);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 6.3);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      this.invalidate();
    };
    if (initial) reveal(initial);
    return reveal;
  }

  /** Mark a Shogi drop landing square on the trail layer. */
  drawDropMark(to: Square, side: Side) {
    const color = Art.sideColor(side);
    const [bx, by] = this.point(to[0], to[1]);
    Art.pencilCircle(this.trail.draw(), bx, by, 44, {
      color,
      width: 4,
      alpha: 0.8,
    });
    this.invalidate();
  }

  /** The capturer's ink scribbled over a captured piece's square. */
  scribbleOut([x, y]: Square, side: Side) {
    const [cx, cy] = this.point(x, y);
    const pts: [number, number][] = [];
    for (let i = 0; i < 14; i++)
      pts.push([
        cx - 34 + (i % 2) * 68 + (Math.random() - 0.5) * 10,
        cy - 30 + i * 4.6,
      ]);
    Art.pencil(this.trail.draw(), pts, {
      color: Art.sideColor(side),
      width: 4,
      alpha: 0.55,
      amp: 2,
    });
    this.invalidate();
  }

  /** Pencil-dust crumbs left on the paper after the eraser. */
  eraserCrumbs([x, y]: Square) {
    const [cx, cy] = this.point(x, y);
    const ctx = this.trail.draw();
    for (let i = 0; i < 9; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 26 + Math.random() * 30;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r * 0.8;
      Art.pencil(
        ctx,
        [
          [px - 5, py],
          [px, py - 3 + Math.random() * 6],
          [px + 5, py + Math.random() * 3],
        ],
        {
          color: i % 3 ? "#d98a9a" : "#6b625a",
          width: 3,
          alpha: 0.7,
          passes: 1,
          amp: 1,
        }
      );
    }
    this.invalidate();
  }

  /** Promotion: little stars around the square. */
  sparkles([x, y]: Square, side: Side) {
    const [cx, cy] = this.point(x, y);
    for (let i = 0; i < 9; i++) {
      const ang = (i / 9) * Math.PI * 2 + Math.random() * 0.4;
      const r = 58 + Math.random() * 34;
      Art.doodleStar(
        this.trail.draw(),
        cx + Math.cos(ang) * r,
        cy + Math.sin(ang) * r,
        12 + Math.random() * 9,
        i % 2 ? "#e8a400" : Art.sideColor(side)
      );
    }
    this.invalidate();
  }

  dispose() {
    this.overlay.material.map?.dispose();
    this.glow.material.map?.dispose();
    this.canvas.width = 0;
    for (const layer of [
      this.trail,
      this.hint,
      this.check,
      this.marks,
      this.pulse,
    ])
      layer.canvas.width = 0;
  }
}
