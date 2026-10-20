/**
 * Clicks on the 3D board: a tap (one pointer, no modifier, hardly moved)
 * picks the square under it — a legal target or a piece's disc wins over a
 * tall figure in front — and a double click on the paper around the board
 * resets the view. Drags belong to the camera (OrbitControls).
 */
import { type Board, sameSquare, type Square } from "@papergenerals/game";
import * as THREE from "three";
import type { BoardGeometry } from "../board-geometry";
import type { BoardPieces } from "./pieces";

export interface BoardInputHost {
  el: HTMLCanvasElement;
  camera: THREE.PerspectiveCamera;
  world: THREE.Group;
  paper: THREE.Mesh;
  pieces: BoardPieces;
  geo: () => BoardGeometry;
  /** The position on the board (null before the first one). */
  board: () => Board | null;
  /** Legal targets of the selected piece (clicks prefer them). */
  targets: () => readonly Square[];
  /** Double click on the paper: back to the framed view (game screens). */
  resetView?: () => void;
  onSquare: (square: Square) => void;
}

export class BoardInput {
  private ray = new THREE.Raycaster();
  private downAt: [number, number] | null = null;
  private pointers = new Set<number>();
  private clickPointer: number | null = null;

  constructor(private h: BoardInputHost) {
    const el = h.el;
    el.addEventListener("pointerdown", this.onPointerDown);
    el.addEventListener("pointerup", this.onPointerUp);
    el.addEventListener("pointercancel", this.onPointerCancel);
    el.addEventListener("dblclick", this.onDoubleClick);
    el.addEventListener("contextmenu", this.onContextMenu);
  }

  /** A finger / button is down on the board. */
  get pressed() {
    return this.pointers.size > 0;
  }

  private onPointerDown = (e: PointerEvent) => {
    this.pointers.add(e.pointerId);
    // A tap is one primary pointer without modifiers; a second finger, the
    // right button or Shift (pan) never selects a square.
    const tap =
      this.pointers.size === 1 &&
      e.button === 0 &&
      !e.shiftKey &&
      !e.ctrlKey &&
      !e.metaKey;
    this.clickPointer = tap ? e.pointerId : null;
    this.downAt = tap ? [e.clientX, e.clientY] : null;
  };

  private onPointerUp = (e: PointerEvent) => {
    this.pointers.delete(e.pointerId);
    const down = this.downAt;
    if (this.clickPointer !== e.pointerId) return;
    this.clickPointer = null;
    this.downAt = null;
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6)
      return;
    const sq = this.pick(e.clientX, e.clientY);
    if (sq) this.h.onSquare(sq);
  };

  private onPointerCancel = (e: PointerEvent) => {
    this.pointers.delete(e.pointerId);
    if (this.clickPointer === e.pointerId) {
      this.clickPointer = null;
      this.downAt = null;
    }
  };

  private onContextMenu = (e: Event) => e.preventDefault();

  /** Double-click on the paper around the board: back to the framed view. */
  private onDoubleClick = (e: MouseEvent) => {
    if (e.button !== 0 || !this.h.resetView) return;
    if (this.onBoard(e.clientX, e.clientY)) return;
    this.h.resetView();
  };

  private ndc(clientX: number, clientY: number) {
    const rect = this.h.el.getBoundingClientRect();
    return new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
  }

  /** Is this screen point on the board (grid + labels) or on a piece? */
  private onBoard(clientX: number, clientY: number) {
    this.ray.setFromCamera(this.ndc(clientX, clientY), this.h.camera);
    if (this.ray.intersectObjects(this.h.pieces.hitTargets(true), true).length)
      return true;
    const hp = this.ray.intersectObject(this.h.paper)[0];
    if (!hp) return false;
    const lp = this.h.world.worldToLocal(hp.point.clone());
    const { halfW, halfD } = this.h.geo().bounds;
    return Math.abs(lp.x) <= halfW && Math.abs(lp.z) <= halfD;
  }

  /** The square under a screen point (client px), or null. */
  pick(clientX: number, clientY: number): Square | null {
    this.ray.setFromCamera(this.ndc(clientX, clientY), this.h.camera);
    const hits = this.ray
      .intersectObjects(this.h.pieces.hitTargets(false), true)
      .filter((h) => h.object.userData.pid !== undefined);
    const geo = this.h.geo();
    const squareOfId = (id: number): Square | null => {
      const board = this.h.board();
      if (!board) return null;
      const { files, ranks } = geo;
      for (let y = 0; y < ranks; y++)
        for (let x = 0; x < files; x++)
          if (board[y]![x]?.id === id) return [x, y];
      return null;
    };
    const hp = this.ray.intersectObject(this.h.paper)[0];
    const lp = hp ? this.h.world.worldToLocal(hp.point.clone()) : null;
    const paperSquare = lp ? geo.squareAt(lp.x, lp.z) : null;
    // A piece is selected: a standing figure in front may hide the square
    // the player means (a capture on the far rank). Anything under the
    // pointer that is a legal target wins.
    const targets = this.h.targets();
    if (targets.length) {
      const isTarget = (q: Square | null) =>
        !!q && targets.some((t) => sameSquare(t, q));
      for (const h of hits) {
        const q = squareOfId(h.object.userData.pid as number);
        if (isTarget(q)) return q;
      }
      if (isTarget(paperSquare)) return paperSquare;
    }
    // A tall figure in front may cover the disc of the piece behind it:
    // when the pointer is on that disc and on its square, the disc wins.
    if (paperSquare && hits.length > 1) {
      const disc = hits.find(
        (h) =>
          h.object === this.h.pieces.get(h.object.userData.pid as number)?.base
      );
      const q = disc && squareOfId(disc.object.userData.pid as number);
      if (q && sameSquare(q, paperSquare)) return q;
    }
    const hit = hits[0];
    if (hit) {
      const q = squareOfId(hit.object.userData.pid as number);
      if (q) return q;
    }
    return paperSquare;
  }

  dispose() {
    const el = this.h.el;
    el.removeEventListener("pointerdown", this.onPointerDown);
    el.removeEventListener("pointerup", this.onPointerUp);
    el.removeEventListener("pointercancel", this.onPointerCancel);
    el.removeEventListener("dblclick", this.onDoubleClick);
    el.removeEventListener("contextmenu", this.onContextMenu);
  }
}
