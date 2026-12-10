/**
 * What is drawn on the paper over the board: move trails (dotted ink, the
 * scribble of a capture, eraser crumbs, promotion stars), the selected
 * piece's targets, the check ring, lesson marks — each on its own 2D layer,
 * composed into one boiling texture on a plane just above the paper — and
 * the lesson's pulsing targets on a plane of their own (its opacity
 * breathes).
 */
import type { Board, Side, Square } from "@papergenerals/game";
import * as THREE from "three";
import * as Art from "../art";
import type { BoardGeometry } from "../board-geometry";
import { wipe } from "../canvas";
import { canvasTexture } from "./boil";
import { type BoardMark, drawMarks } from "./marks";

/** Overlay canvas px per world unit. */
const OV_PX = 96;

export class BoardOverlay {
  private ovCanvas: HTMLCanvasElement;
  private ovCtx: CanvasRenderingContext2D;
  private ovTex: THREE.CanvasTexture;
  /** The plane the overlay canvas is shown on (sized to the variant's board). */
  private ovMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private trailCanvas: HTMLCanvasElement;
  private trailCtx: CanvasRenderingContext2D;
  private hintCanvas: HTMLCanvasElement;
  private hintCtx: CanvasRenderingContext2D;
  /** Chess: the ring around a king in check. */
  private checkCanvas: HTMLCanvasElement;
  private checkCtx: CanvasRenderingContext2D;
  /** Lesson marks (rings, arrows, zones). */
  private markCanvas: HTMLCanvasElement;
  private markCtx: CanvasRenderingContext2D;
  /** Pulsing lesson targets: their own plane, its opacity breathes. */
  private pulseCanvas: HTMLCanvasElement;
  private pulseCtx: CanvasRenderingContext2D;
  private pulseTex: THREE.CanvasTexture;
  private pulseMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private _pulsing = false;
  private anisotropy: number;

  constructor(
    world: THREE.Group,
    private geo: BoardGeometry,
    /** Something was drawn: the scene must redraw. */
    private changed: () => void,
    maxAnisotropy = 4
  ) {
    this.anisotropy = Math.min(4, maxAnisotropy);
    const ov = geo.overlay;
    const mk = () => document.createElement("canvas");
    this.ovCanvas = mk();
    this.trailCanvas = mk();
    this.hintCanvas = mk();
    this.checkCanvas = mk();
    this.checkCtx = this.checkCanvas.getContext("2d")!;
    this.markCanvas = mk();
    this.markCtx = this.markCanvas.getContext("2d")!;
    this.pulseCanvas = mk();
    this.pulseCtx = this.pulseCanvas.getContext("2d")!;
    this.ovCtx = this.ovCanvas.getContext("2d")!;
    this.trailCtx = this.trailCanvas.getContext("2d")!;
    this.hintCtx = this.hintCanvas.getContext("2d")!;
    this.sizeCanvases();
    this.ovTex = canvasTexture(this.ovCanvas, this.anisotropy);
    this.ovMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(ov.w, ov.h),
      new THREE.MeshBasicMaterial({
        map: this.ovTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    this.ovMesh.rotation.x = -Math.PI / 2;
    this.ovMesh.position.y = 0.008;
    this.ovMesh.renderOrder = 3;
    world.add(this.ovMesh);
    this.pulseTex = canvasTexture(this.pulseCanvas, this.anisotropy);
    this.pulseMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(ov.w, ov.h),
      new THREE.MeshBasicMaterial({
        map: this.pulseTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    this.pulseMesh.rotation.x = -Math.PI / 2;
    this.pulseMesh.position.y = 0.006;
    this.pulseMesh.renderOrder = 2;
    this.pulseMesh.visible = false;
    world.add(this.pulseMesh);
  }

  /** Lesson targets are pulsing (the scene keeps drawing a little faster). */
  get pulsing() {
    return this._pulsing;
  }

  /** Another variant's board: resize the layers (cleared) and planes. */
  setGeometry(geo: BoardGeometry) {
    this.geo = geo;
    const ov = geo.overlay;
    this.sizeCanvases();
    this.ovTex.dispose();
    this.ovTex = canvasTexture(this.ovCanvas, this.anisotropy);
    this.ovMesh.material.map = this.ovTex;
    this.ovMesh.geometry.dispose();
    this.ovMesh.geometry = new THREE.PlaneGeometry(ov.w, ov.h);
    this.pulseTex.dispose();
    this.pulseTex = canvasTexture(this.pulseCanvas, this.anisotropy);
    this.pulseMesh.material.map = this.pulseTex;
    this.pulseMesh.geometry.dispose();
    this.pulseMesh.geometry = new THREE.PlaneGeometry(ov.w, ov.h);
    this.pulseMesh.visible = false;
    this._pulsing = false;
    this.compose();
  }

  /** Size the layers to the board (this clears them). */
  private sizeCanvases() {
    const { w, h } = this.geo.overlay;
    for (const c of [
      this.ovCanvas,
      this.trailCanvas,
      this.hintCanvas,
      this.checkCanvas,
      this.markCanvas,
      this.pulseCanvas,
    ]) {
      c.width = w * OV_PX;
      c.height = h * OV_PX;
    }
  }

  /** Overlay canvas px of a square (the overlay is centred on the board). */
  point = (x: number, y: number): [number, number] => {
    const w = this.geo.toWorld(x, y);
    const ov = this.geo.overlay;
    return [(w.x + ov.w / 2) * OV_PX, (w.z + ov.h / 2) * OV_PX];
  };

  /** Put the layers together into the shown texture. */
  compose() {
    this.changed();
    wipe(this.ovCtx);
    this.ovCtx.drawImage(this.markCanvas, 0, 0);
    this.ovCtx.drawImage(this.trailCanvas, 0, 0);
    this.ovCtx.drawImage(this.checkCanvas, 0, 0);
    this.ovCtx.drawImage(this.hintCanvas, 0, 0);
    this.ovTex.needsUpdate = true;
  }

  /** Each frame: the pulsing targets breathe gently (time in s). */
  breathe(t: number, reducedMotion = false) {
    if (!this._pulsing) return;
    this.pulseMesh.material.opacity = reducedMotion
      ? 0.9
      : 0.72 + 0.28 * Math.sin(t * 1.3) ** 2;
  }

  // ---------------------------------------------------------------- selection

  /** Circles on the targets of a selected piece or Shogi hand drop (red where it captures). */
  drawTargets(
    board: Board,
    square: Square | null,
    targets: Square[],
    side: Side
  ) {
    Art.setSeed(square ? square[0] * 10 + square[1] + 7 : 41);
    for (const [x, y] of targets) {
      const [cx, cy] = this.point(x, y);
      if (board[y]![x])
        Art.pencilCircle(this.hintCtx, cx, cy, 52, {
          color: "#e03131",
          width: 5,
          alpha: 0.9,
        });
      else
        Art.pencilCircle(this.hintCtx, cx, cy, 16, {
          color: Art.sideColor(side),
          width: 4,
          alpha: 0.7,
        });
    }
  }

  /** Remove the target circles (not composed: call compose()). */
  clearTargets() {
    wipe(this.hintCtx);
  }

  /** Chess: ring the king in check (red pencil), or clear it with null. */
  setCheck(square: Square | null) {
    wipe(this.checkCtx);
    if (square) {
      const [cx, cy] = this.point(square[0], square[1]);
      Art.setSeed(square[0] * 13 + square[1] * 7 + 3);
      Art.pencilCircle(this.checkCtx, cx, cy, 50, {
        color: "#e03131",
        width: 6,
        alpha: 0.85,
      });
      Art.pencilCircle(this.checkCtx, cx, cy, 43, {
        color: "#e03131",
        width: 3,
        alpha: 0.5,
      });
    }
    this.compose();
  }

  /** Lesson marks; replaces the previous ones ([] clears them). */
  setMarks(marks: readonly BoardMark[]) {
    wipe(this.markCtx);
    wipe(this.pulseCtx);
    const pulse = drawMarks(this.markCtx, this.pulseCtx, marks, this.point);
    this._pulsing = pulse;
    this.pulseMesh.visible = pulse;
    this.pulseTex.needsUpdate = true;
    this.compose();
  }

  // ---------------------------------------------------------------- trails

  clearTrails() {
    wipe(this.trailCtx);
    this.compose();
  }

  /** Older trails fade when a new move is drawn. */
  fadeTrails() {
    const ctx = this.trailCtx;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, this.trailCanvas.width, this.trailCanvas.height);
    ctx.restore();
  }

  /** Draws the dotted ink trail; returns a function that reveals it up to t∈[0,1]. */
  drawTrail(from: Square, to: Square, side: Side, initial: number) {
    const color = Art.sideColor(side);
    const [ax, ay] = this.point(from[0], from[1]);
    const [bx, by] = this.point(to[0], to[1]);
    const dist = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const nx = -(by - ay);
    const ny = bx - ax;
    const nl = Math.hypot(nx, ny) || 1;
    const bend = (Math.random() > 0.5 ? 1 : -1) * Math.min(28, dist * 9);
    const qx = (ax + bx) / 2 + (nx / nl) * bend;
    const qy = (ay + by) / 2 + (ny / nl) * bend;
    const curve = (t: number) => [
      (1 - t) ** 2 * ax + 2 * (1 - t) * t * qx + t * t * bx,
      (1 - t) ** 2 * ay + 2 * (1 - t) * t * qy + t * t * by,
    ];
    Art.pencilCircle(this.trailCtx, ax, ay, 30, {
      color,
      width: 3,
      alpha: 0.7,
    });
    const dots = Math.max(3, Math.round(dist * 4.2));
    let drawn = 0;
    const reveal = (t: number) => {
      const want = Math.floor(t * dots);
      for (; drawn < want; drawn++) {
        const [px, py] = curve((drawn + 0.5) / dots);
        this.trailCtx.fillStyle = color;
        this.trailCtx.globalAlpha = 0.85;
        this.trailCtx.beginPath();
        this.trailCtx.arc(
          px! + (Math.random() - 0.5) * 3,
          py! + (Math.random() - 0.5) * 3,
          5 + Math.random() * 2.5,
          0,
          6.3
        );
        this.trailCtx.fill();
        this.trailCtx.globalAlpha = 1;
      }
      this.compose();
    };
    if (initial) reveal(initial);
    return reveal;
  }

  /** Mark a Shogi drop landing square on the trail layer. */
  drawDropMark(to: Square, side: Side) {
    const color = Art.sideColor(side);
    const [bx, by] = this.point(to[0], to[1]);
    Art.pencilCircle(this.trailCtx, bx, by, 44, {
      color,
      width: 4,
      alpha: 0.8,
    });
    this.compose();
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
    Art.pencil(this.trailCtx, pts, {
      color: Art.sideColor(side),
      width: 4,
      alpha: 0.55,
      amp: 2,
    });
    this.compose();
  }

  /** Pencil-dust crumbs left on the paper after the eraser. */
  eraserCrumbs([x, y]: Square) {
    const [cx, cy] = this.point(x, y);
    const ctx = this.trailCtx;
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
    this.compose();
  }

  /** Promotion: little stars around the square. */
  sparkles([x, y]: Square, side: Side) {
    const [cx, cy] = this.point(x, y);
    for (let i = 0; i < 9; i++) {
      const ang = (i / 9) * Math.PI * 2 + Math.random() * 0.4;
      const r = 58 + Math.random() * 34;
      Art.doodleStar(
        this.trailCtx,
        cx + Math.cos(ang) * r,
        cy + Math.sin(ang) * r,
        12 + Math.random() * 9,
        i % 2 ? "#e8a400" : Art.sideColor(side)
      );
    }
    this.compose();
  }

  dispose() {
    this.ovTex.dispose();
    this.pulseTex.dispose();
  }
}
