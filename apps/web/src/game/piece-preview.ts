/** Small turntable that shows one piece (disc + its figure + stickers). */
import {
  type CaptureAnim,
  DEFAULT_PIECE_ANIM,
  type IdleAnim,
  other,
  aiArtUrlOf,
  paperArtOf,
  pieceLookOf,
  type PieceDesign,
  type SetPieceType,
  type Side,
  type Variant,
} from "@papergenerals/game";
import * as THREE from "three";
import * as Art from "./art";
import { playCaptureFx } from "./capture-fx";
import { buildPieceFigure, buildStickers, PieceResources } from "./decor3d";
import { buildFigure, disposeFigure } from "./figure3d";
import { hasSketchPaperArt } from "./paper3d";
import { sketchKey } from "./sketch-cutout";
import { idlePose } from "./piece-anim";

const PREVIEW_IDLE_FPS: Record<IdleAnim, number> = {
  still: 0,
  sway: 15,
  breathe: 20,
  bounce: 30,
};
const IDLE_SLEEP_MS = 60_000;
import { SceneLoop } from "./scene-loop";
import { TweenQueue } from "./tween-queue";
import { disposeScene } from "./dispose-scene";
import { chessTypeOf, shogiSlotOf, slotChar } from "./piece-names";
import { loadShogiFace } from "./prefs";
import { SHOGI_KOMA_POLY, shogiPieceFaceCanvas } from "./shogi-faces";

function createPreviewShogiGeometry(scale: number, depth: number) {
  const shape = new THREE.Shape();
  for (let i = 0; i < SHOGI_KOMA_POLY.length; i++) {
    const [px, py] = SHOGI_KOMA_POLY[i]!;
    const x = (px - 0.5) * scale;
    const y = (0.5 - py) * scale;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position!;
  const uv = geo.attributes.uv!;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    uv.setXY(i, x / scale + 0.5, 0.5 - z / scale);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export class PiecePreview {
  private renderer: THREE.WebGLRenderer;
  private assets = new PieceResources(true);
  private disposed = false;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  private turntable = new THREE.Group();
  private root = new THREE.Group();
  private lift = new THREE.Group();
  private holder = new THREE.Group();
  private faceMat = new THREE.MeshBasicMaterial();
  private discBase: THREE.Mesh;
  private discOutline: THREE.Mesh;
  private shogiBase: THREE.Mesh;
  private shogiOutline: THREE.Mesh;
  private wire: THREE.Group | null = null;
  private decor: THREE.Group | null = null;
  private faceKey = "";
  private wireKey = "";
  /** Side + type the shown figure belongs to. */
  private figureOf = "";
  /** A drawing's new cut-out waits for the strokes to settle. */
  private pendingPaper = 0;
  private side: Side = "r";
  private idle: IdleAnim = DEFAULT_PIECE_ANIM.idle;
  private sleeping = false;
  /** A flat paper standee: rock it to and fro instead of spinning it edge-on. */
  private paper = false;
  private spin = 0;
  /** Auto-rotation is off by default so the preview rests at 0 FPS; user drags 360°. */
  private autoRotate = false;
  private reducedMotion = false;
  private motionMq: MediaQueryList | null = null;
  private onMotionChange: (() => void) | null = null;
  private dirty = true;
  private lastRender = 0;
  private demo: Promise<void> | null = null;
  private tweens = new TweenQueue();
  private loop: SceneLoop;
  private dragX: number | null = null;
  private pausedUntil = 0;
  private observer: ResizeObserver;

  constructor(private container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.localClippingEnabled = true;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.cursor = "grab";
    this.renderer.domElement.style.touchAction = "none";
    container.appendChild(this.renderer.domElement);
    this.camera.position.set(0, 1.5, 3.4);
    this.camera.lookAt(0, 0.55, 0);
    this.scene.add(new THREE.HemisphereLight(0xfffaf0, 0xb8a98f, 1.7));
    const light = new THREE.DirectionalLight(0xffffff, 1.6);
    light.position.set(-2, 4, 3);
    this.scene.add(light, this.turntable);
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43, 0.45, 0.16, 48),
      [
        new THREE.MeshLambertMaterial({ color: 0xefe6d2 }),
        this.faceMat,
        new THREE.MeshLambertMaterial({ color: 0xe8dcc4 }),
      ]
    );
    base.position.y = 0.08;
    base.rotation.y = Math.PI / 2;
    const outline = new THREE.Mesh(
      new THREE.CylinderGeometry(0.455, 0.475, 0.17, 48),
      this.assets.outline
    );
    outline.position.y = 0.08;
    const shogiBase = new THREE.Mesh(createPreviewShogiGeometry(0.96, 0.16), [
      this.faceMat,
      new THREE.MeshLambertMaterial({ color: 0xefe6d2 }),
    ]);
    shogiBase.position.y = 0.005;
    shogiBase.visible = false;
    const shogiOutline = new THREE.Mesh(
      createPreviewShogiGeometry(1.01, 0.17),
      this.assets.outline
    );
    shogiOutline.position.y = 0;
    shogiOutline.visible = false;
    this.discBase = base;
    this.discOutline = outline;
    this.shogiBase = shogiBase;
    this.shogiOutline = shogiOutline;
    this.holder.position.y = 0.16;
    this.lift.add(outline, base, shogiOutline, shogiBase, this.holder);
    this.root.add(this.lift);
    this.turntable.add(this.root);

    const el = this.renderer.domElement;
    el.addEventListener("pointerdown", (e) => {
      this.dragX = e.clientX;
      el.setPointerCapture(e.pointerId);
      this.invalidate();
    });
    el.addEventListener("pointermove", (e) => {
      if (this.dragX === null) return;
      this.turntable.rotation.y += (e.clientX - this.dragX) * 0.01;
      this.dragX = e.clientX;
      this.pausedUntil = performance.now() + 1500;
      this.invalidate();
    });
    el.addEventListener("pointerup", () => {
      this.dragX = null;
    });
    el.addEventListener("pointercancel", () => {
      this.dragX = null;
    });
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (mq) {
      this.motionMq = mq;
      this.reducedMotion = mq.matches;
      this.onMotionChange = () => {
        this.reducedMotion = mq.matches;
        this.invalidate();
      };
      mq.addEventListener?.("change", this.onMotionChange);
    }
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(container);
    this.resize();
    this.loop = new SceneLoop(container, this.frame);
  }

  /**
   * Show a slot's design on its disc; `variant` picks the disc's face (the
   * 汉字 in xiangqi, the silhouette in chess).
   */
  show(
    type: SetPieceType,
    side: Side,
    design: PieceDesign | null,
    variant: Variant = "xiangqi"
  ) {
    this.side = side;
    const isShogi = variant === "shogi" && !!shogiSlotOf(type);
    this.discBase.visible = !isShogi;
    this.discOutline.visible = !isShogi;
    this.shogiBase.visible = isShogi;
    this.shogiOutline.visible = isShogi;
    const chess = variant === "chess" ? chessTypeOf(type) : null;
    const shogiStyle = isShogi ? loadShogiFace() : "";
    const faceKey = `${variant}|${shogiStyle}|${side}${type}`;
    if (this.faceKey !== faceKey) {
      this.faceKey = faceKey;
      this.faceMat.map?.dispose();
      const tex = new THREE.CanvasTexture(
        isShogi
          ? shogiPieceFaceCanvas(type, side, loadShogiFace())
          : chess
            ? Art.chessPieceFace(chess, side)
            : Art.pieceFace(slotChar(type, side), side)
      );
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(
        4,
        this.renderer.capabilities.getMaxAnisotropy()
      );
      this.faceMat.map = tex;
      this.faceMat.needsUpdate = true;
      this.invalidate();
    }
    window.clearTimeout(this.pendingPaper);
    const look = pieceLookOf(design);
    const art = paperArtOf(design);
    this.paper = look === "paper" || look === "sketch";
    if (this.paper && design) {
      // Paper standee: cheap to rebuild once its picture is cut out; it
      // carries its own stickers (placed on the picture's frame).
      const src =
        look === "sketch"
          ? `sketch|${sketchKey(design.strokes, side)}`
          : art!.kind === "builtin"
            ? `${art!.id}|${variant}|${type}|${JSON.stringify(design.strokes)}`
            : `${aiArtUrlOf(art!, side)}|${JSON.stringify(design.strokes)}`;
      const key = `paper|${side}|${src}|${JSON.stringify(design.decor ?? null)}`;
      if (key === this.wireKey) return;
      const build = () => {
        this.wireKey = key;
        this.figureOf = side + type;
        this.clearFigure();
        this.wire = buildPieceFigure(this.assets, design, side, {
          type,
          pieceType: type,
          variant,
          height: 1.2,
          onUpdate: () => this.invalidate(),
        });
        this.holder.add(this.wire);
        this.invalidate();
      };
      // While drawing / erasing / undoing on the shown piece, cut the new
      // drawing out once the strokes settle; the old cut-out stays meanwhile.
      if (
        look === "sketch" &&
        this.wire &&
        this.figureOf === side + type &&
        !hasSketchPaperArt(design.strokes, side)
      )
        this.pendingPaper = window.setTimeout(build, 160);
      else build();
      return;
    }
    this.figureOf = side + type;
    // Rebuilding the wire tubes is the costly part: skip it while only the
    // stickers change (dragging, resizing…).
    const wireKey = side + JSON.stringify(design?.strokes ?? []);
    if (wireKey !== this.wireKey) {
      this.wireKey = wireKey;
      if (this.wire) {
        this.holder.remove(this.wire);
        disposeFigure(this.wire);
        this.wire = null;
      }
      if (design?.strokes.length) {
        this.wire = buildFigure(this.assets, design, side, {
          height: 1.2,
          thickness: 0.026,
        });
        this.holder.add(this.wire);
      }
    }
    if (this.decor) {
      this.holder.remove(this.decor);
      disposeFigure(this.decor);
      this.decor = null;
    }
    if (design?.decor?.stickers.length) {
      this.decor = buildStickers(this.assets, design, side, 1.2);
      this.holder.add(this.decor);
    }
    this.invalidate();
  }

  private clearFigure() {
    for (const k of ["wire", "decor"] as const) {
      const g = this[k];
      if (!g) continue;
      this.holder.remove(g);
      disposeFigure(g);
      this[k] = null;
    }
  }

  /** Turn the turntable to an angle and hold it there for a while. */
  setAngle(rad: number, holdMs = 60_000) {
    this.turntable.rotation.y = rad;
    this.pausedUntil = performance.now() + holdMs;
    this.invalidate();
  }

  /** Toggle optional turntable auto-rotation (off by default; ignored under reduced motion). */
  setAutoRotate(on: boolean) {
    this.autoRotate = on;
    this.invalidate();
  }

  setIdle(idle: IdleAnim) {
    this.idle = idle;
    this.invalidate();
  }

  /** Render count and state (tests). */
  stats() {
    return {
      frames: this.renderer.info.render.frame,
      autoRotate: this.autoRotate,
      idle: this.idle,
      angle: this.turntable.rotation.y,
    };
  }

  /** Demo of a capture animation on the shown piece; it then gets back up. */
  playCapture(kind: CaptureAnim) {
    if (this.demo) return this.demo;
    this.pausedUntil = performance.now() + 3500;
    const ink = Art.sideColor(other(this.side));
    let decal: { mesh: THREE.Mesh; dispose: () => void } | null = null;
    this.demo = playCaptureFx(kind, {
      host: { tween: (d, fn) => this.tween(d, fn), layer: this.scene },
      piece: { root: this.root, lift: this.lift },
      dest: new THREE.Vector3(0, 0, 0),
      faceMap: this.faceMat.map,
      alive: () => !this.disposed,
      arc: kind === "crumple" ? 1.1 : 0.9,
      land: () => {
        this.sleeping = true;
      },
      onScribble: () => {
        decal = scribbleDecal(ink);
        this.scene.add(decal.mesh);
      },
    })
      .then(() => this.tween(750, () => undefined))
      .then(() => {
        this.sleeping = false;
        const d = decal;
        if (d)
          return this.tween(300, (t) => {
            (d.mesh.material as THREE.MeshBasicMaterial).opacity = 1 - t;
          }).then(() => {
            this.scene.remove(d.mesh);
            d.dispose();
          });
      })
      .finally(() => {
        this.root.position.set(0, 0, 0);
        this.root.rotation.set(0, 0, 0);
        this.demo = null;
        this.invalidate();
      });
    this.invalidate();
    return this.demo;
  }

  /** PNG snapshot of the current view (for thumbnails). */
  snapshot() {
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL("image/png");
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.loop.dispose();
    this.tweens.clear();
    window.clearTimeout(this.pendingPaper);
    if (this.motionMq && this.onMotionChange)
      this.motionMq.removeEventListener?.("change", this.onMotionChange);
    this.observer.disconnect();
    this.clearFigure();
    this.assets.dispose();
    this.faceMat.map?.dispose();
    this.faceMat.map = null;
    disposeScene(this.scene);
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.renderer.forceContextLoss();
  }

  private invalidate() {
    this.dirty = true;
    this.loop?.wake();
  }

  private tween(dur: number, fn: (t: number) => void) {
    if (this.disposed) return Promise.resolve();
    const done = this.tweens.add(dur, fn);
    this.invalidate();
    return done;
  }

  private resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.invalidate();
  }

  private frame = (now: number): number => {
    const tweening = this.tweens.size > 0;
    this.tweens.advance(now);
    const effectiveIdle: IdleAnim = this.reducedMotion ? "still" : this.idle;
    const rotating =
      this.autoRotate && !this.reducedMotion && now > this.pausedUntil;
    const active =
      tweening || this.tweens.size > 0 || rotating || this.dragX !== null;
    const fps = this.sleeping ? 0 : PREVIEW_IDLE_FPS[effectiveIdle];
    const animReady = fps > 0 && now - this.lastRender >= 1000 / fps - 4;
    const sleep = () =>
      fps > 0 ? Math.max(0, this.lastRender + 1000 / fps - now) : IDLE_SLEEP_MS;
    if (!active && !this.dirty && !animReady) return sleep();
    if (rotating) {
      this.spin += 0.012;
      if (this.paper) {
        // ease back towards the rocking angle after a drag
        const target = Math.sin(this.spin * 0.8) * 0.75;
        this.turntable.rotation.y +=
          (target - this.turntable.rotation.y) * 0.05;
      } else this.turntable.rotation.y += 0.012;
    }
    const h = this.holder;
    if (this.sleeping) {
      h.rotation.set(0, 0, (Math.PI / 2) * 0.92);
      h.position.set(0.2, 0.1, 0);
      h.scale.set(1, 1, 1);
    } else {
      const pose = idlePose(effectiveIdle, now / 1000, 0);
      h.rotation.set(0, pose.yaw, pose.roll);
      h.position.set(0, 0.16 + pose.hop, 0);
      h.scale.set(pose.sx, pose.sy, pose.sx);
    }
    this.dirty = false;
    this.lastRender = now;
    this.renderer.render(this.scene, this.camera);
    return active ? 0 : sleep();
  };
}

/** An ink scribble lying on the ground (preview stand-in for the board overlay). */
function scribbleDecal(color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const pts: [number, number][] = [];
  for (let i = 0; i < 14; i++)
    pts.push([
      40 + (i % 2) * 176 + (Math.random() - 0.5) * 20,
      50 + i * 12 + (Math.random() - 0.5) * 6,
    ]);
  Art.pencil(ctx, pts, { color, width: 9, alpha: 0.75, amp: 3 });
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 1.4),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.004;
  return {
    mesh,
    dispose: () => {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      map.dispose();
    },
  };
}
