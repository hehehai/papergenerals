/**
 * Capture animations ("吃子演出"), chosen by the capturing side's set:
 * - scribble: ink scribble on the square, the piece spins off to the tray
 * - crumple:  the piece scrunches up into a paper ball that is tossed away
 * - eraser:   an eraser rubs it out top-down (pencil dust), it reappears in the tray
 * Shared by the board and the workshop preview; each runs ~0.7–1 s.
 */
import type { CaptureAnim } from "@papergenerals/game";
import * as THREE from "three";
import { inkOutlineMaterial } from "./figure3d";

export interface FxHost {
  tween(dur: number, fn: (t: number) => void): Promise<void>;
  /** Parent for temporary meshes; same space as the piece roots. */
  layer: THREE.Object3D;
}

export interface FxPiece {
  root: THREE.Object3D;
  lift: THREE.Object3D;
}

export interface CaptureFxOptions {
  host: FxHost;
  piece: FxPiece;
  /** Where the captured piece ends up (tray slot), in layer space. */
  dest: THREE.Vector3;
  /** Texture for the paper ball (the piece's face). */
  faceMap?: THREE.Texture | null;
  /** Peak height of the toss (scribble 1.6, crumple 2.1). */
  arc?: number;
  /** False once the scene was resynced; the effect then only cleans up. */
  alive?: () => boolean;
  /** The piece arrived at `dest` (switch it to its lying pose). */
  land: () => void;
  /** scribble: draw the ink scribble on the square. */
  onScribble?: () => void;
  /** eraser: crumbs fell around this layer-space point. */
  onDust?: (at: THREE.Vector3) => void;
}

const ease = (t: number) => t * t * (3 - 2 * t);

export function playCaptureFx(kind: CaptureAnim, o: CaptureFxOptions) {
  if (kind === "crumple") return crumple(o);
  if (kind === "eraser") return erase(o);
  return scribble(o);
}

/** How long the captured piece stays on its square before leaving (ms). */
export const CAPTURE_HOLD_MS: Record<CaptureAnim, number> = {
  scribble: 0,
  crumple: 400,
  eraser: 640,
};

function guard(o: CaptureFxOptions, fn: (t: number) => void) {
  return (t: number) => {
    if (!o.alive || o.alive()) fn(t);
  };
}

function resetLift(lift: THREE.Object3D) {
  lift.scale.set(1, 1, 1);
  lift.rotation.set(0, 0, 0);
  lift.visible = true;
}

// ---------------------------------------------------------------- scribble
async function scribble(o: CaptureFxOptions) {
  const { root } = o.piece;
  o.onScribble?.();
  const a = root.position.clone();
  await o.host.tween(
    700,
    guard(o, (t) => {
      const e = ease(t);
      root.position.lerpVectors(a, o.dest, e);
      root.position.y = Math.sin(Math.PI * e) * (o.arc ?? 1.6);
      root.rotation.y = e * Math.PI * 2;
    })
  );
  root.rotation.set(0, 0, 0);
  if (!o.alive || o.alive()) {
    root.position.copy(o.dest);
    o.land();
  }
}

// ---------------------------------------------------------------- crumple
function crumpledGeometry(seed: number) {
  const geo = new THREE.IcosahedronGeometry(0.27, 2);
  const pos = geo.attributes.position!;
  const v = new THREE.Vector3();
  // Same displacement for vertices shared between faces (hash of position).
  const h = (x: number, y: number, z: number) => {
    const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + seed) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const k = 0.78 + h(+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)) * 0.4;
    v.multiplyScalar(k);
    v.y *= 0.88;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function paperBall(faceMap?: THREE.Texture | null) {
  const geo = crumpledGeometry(Math.random() * 100);
  const ball = new THREE.Group();
  const paper = new THREE.Mesh(
    geo,
    new THREE.MeshLambertMaterial({
      color: faceMap ? 0xffffff : 0xf7f1e3,
      map: faceMap ?? null,
      flatShading: true,
    })
  );
  paper.castShadow = true;
  const outline = new THREE.Mesh(geo, inkOutlineMaterial);
  outline.scale.setScalar(1.09);
  ball.add(outline, paper);
  return {
    ball,
    dispose: () => {
      geo.dispose();
      (paper.material as THREE.Material).dispose();
    },
  };
}

async function crumple(o: CaptureFxOptions) {
  const { root, lift } = o.piece;
  const jitter = () => (Math.random() - 0.5) * 2;
  // 1. scrunch up in place, shaking
  await o.host.tween(
    380,
    guard(o, (t) => {
      const e = ease(t);
      const j = 0.1 * e;
      lift.scale.set(
        1 - 0.62 * e + jitter() * j,
        1 - 0.72 * e + jitter() * j,
        1 - 0.62 * e + jitter() * j
      );
      lift.rotation.set(jitter() * 0.25 * e, e * 1.2, jitter() * 0.25 * e);
    })
  );
  // 2. swap to a paper ball and toss it to the tray
  const { ball, dispose } = paperBall(o.faceMap);
  const a = root.position.clone().setY(0.2);
  ball.position.copy(a);
  o.host.layer.add(ball);
  lift.visible = false;
  const spin = new THREE.Vector3(
    4 + Math.random() * 3,
    2 + Math.random() * 3,
    3 + Math.random() * 2
  );
  await o.host.tween(
    560,
    guard(o, (t) => {
      const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      ball.position.lerpVectors(a, o.dest, e);
      ball.position.y = 0.2 + Math.sin(Math.PI * e) * (o.arc ?? 2.1) - e * 0.05;
      ball.rotation.set(spin.x * t, spin.y * t, spin.z * t);
      ball.scale.setScalar(Math.min(1, 0.6 + t * 3));
    })
  );
  // 3. it unfolds back into the (sleeping) piece
  o.host.layer.remove(ball);
  dispose();
  resetLift(lift);
  if (o.alive && !o.alive()) return;
  root.position.copy(o.dest);
  o.land();
  await o.host.tween(
    180,
    guard(o, (t) => {
      const s = 0.5 + 0.5 * t + Math.sin(t * Math.PI) * 0.18;
      lift.scale.set(s, s, s);
    })
  );
  lift.scale.set(1, 1, 1);
}

// ---------------------------------------------------------------- eraser
function eraserMesh() {
  const g = new THREE.Group();
  const body = new THREE.BoxGeometry(0.62, 0.24, 0.3);
  const sleeve = new THREE.BoxGeometry(0.34, 0.27, 0.33);
  const pink = new THREE.MeshLambertMaterial({ color: 0xf6a5b5 });
  const blue = new THREE.MeshLambertMaterial({ color: 0x4d8fe0 });
  const parts: [THREE.BoxGeometry, THREE.Material, number][] = [
    [body, pink, 0],
    [sleeve, blue, 0.1],
  ];
  for (const [geo, mat, x] of parts) {
    const m = new THREE.Mesh(geo, mat);
    const line = new THREE.Mesh(geo, inkOutlineMaterial);
    line.scale.setScalar(1.08);
    m.position.x = line.position.x = x;
    m.castShadow = true;
    g.add(line, m);
  }
  // white stripe on the sleeve
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.275, 0.335),
    new THREE.MeshLambertMaterial({ color: 0xffffff })
  );
  stripe.position.x = 0.1;
  g.add(stripe);
  return {
    eraser: g,
    dispose: () => {
      g.traverse((c) => {
        const m = c as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry.dispose();
        if (m.material !== inkOutlineMaterial)
          (m.material as THREE.Material).dispose();
      });
    },
  };
}

/** Swap a subtree's materials for transparent, clippable clones. */
function fadeable(obj: THREE.Object3D, clip: THREE.Plane) {
  const swaps: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
  const clones: THREE.Material[] = [];
  obj.traverse((c) => {
    const m = c as THREE.Mesh;
    if (!m.isMesh) return;
    swaps.push([m, m.material]);
    const cl = (mat: THREE.Material) => {
      const k = mat.clone();
      k.transparent = true;
      k.clippingPlanes = [clip];
      clones.push(k);
      return k;
    };
    m.material = Array.isArray(m.material)
      ? m.material.map(cl)
      : cl(m.material);
  });
  return {
    opacity(a: number) {
      for (const k of clones) k.opacity = a;
    },
    restore() {
      for (const [m, mat] of swaps) m.material = mat;
      for (const k of clones) k.dispose();
    },
  };
}

function dustCloud(n: number) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const pink = new THREE.Color(0xe7a0ae);
  const lead = new THREE.Color(0x6b625a);
  for (let i = 0; i < n; i++) {
    pos[i * 3 + 1] = -10;
    (i % 3 ? pink : lead).toArray(col, i * 3);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.06,
    vertexColors: true,
    transparent: true,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  const vel = new Float32Array(n * 3);
  const born = new Float32Array(n).fill(-1);
  return {
    points,
    spawn(i: number, at: THREE.Vector3, t: number) {
      pos[i * 3] = at.x + (Math.random() - 0.5) * 0.5;
      pos[i * 3 + 1] = at.y;
      pos[i * 3 + 2] = at.z + (Math.random() - 0.5) * 0.3;
      vel[i * 3] = (Math.random() - 0.5) * 1.6;
      vel[i * 3 + 1] = Math.random() * 1.2;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 1.6;
      born[i] = t;
    },
    step(dt: number) {
      for (let i = 0; i < n; i++) {
        if (born[i]! < 0) continue;
        vel[i * 3 + 1] -= 6 * dt;
        for (let k = 0; k < 3; k++) pos[i * 3 + k] += vel[i * 3 + k]! * dt;
        if (pos[i * 3 + 1]! < 0.01) {
          pos[i * 3 + 1] = 0.01;
          vel[i * 3] = vel[i * 3 + 1] = vel[i * 3 + 2] = 0;
        }
      }
      geo.attributes.position!.needsUpdate = true;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}

async function erase(o: CaptureFxOptions) {
  const { root, lift } = o.piece;
  const top = 1.55;
  const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 50);
  const fade = fadeable(lift, clip);
  const { eraser, dispose } = eraserMesh();
  const dust = dustCloud(42);
  o.host.layer.add(eraser, dust.points);
  const at = root.position.clone();
  const wp = new THREE.Vector3();
  let spawned = 0;
  let last = 0;
  const DUR = 640;
  await o.host.tween(
    DUR,
    guard(o, (t) => {
      const dt = Math.min(0.05, ((t - last) * DUR) / 1000);
      last = t;
      // eraser comes down in 15% of the time, then rubs top → bottom
      const drop = Math.min(1, t / 0.15);
      const rub = Math.max(0, (t - 0.15) / 0.85);
      const y = top + 0.6 * (1 - drop) - rub * (top - 0.12);
      eraser.position.set(
        at.x + Math.sin(rub * Math.PI * 9) * 0.32,
        y + 0.12,
        at.z
      );
      eraser.rotation.set(0.25, 0.4, Math.sin(rub * Math.PI * 9) * 0.25);
      // world-space cut so everything above the eraser is gone
      eraser.getWorldPosition(wp);
      clip.constant = rub > 0 ? wp.y - 0.08 : 50;
      fade.opacity(rub > 0.75 ? 1 - (rub - 0.75) / 0.25 : 1);
      const want = Math.floor(rub * 42);
      for (; spawned < want; spawned++)
        dust.spawn(spawned, eraser.position.clone().setY(y), t);
      dust.step(dt);
    })
  );
  o.onDust?.(at);
  // eraser lifts off, dust settles and fades
  const from = eraser.position.clone();
  await o.host.tween(
    200,
    guard(o, (t) => {
      eraser.position.set(from.x + t * 0.5, from.y + t * 1.2, from.z);
      (dust.points.material as THREE.PointsMaterial).opacity = 1 - t;
      dust.step(0.016);
    })
  );
  o.host.layer.remove(eraser, dust.points);
  dispose();
  dust.dispose();
  if (o.alive && !o.alive()) {
    fade.restore();
    return;
  }
  // reappears lying in the tray
  clip.constant = 50;
  fade.opacity(0);
  root.position.copy(o.dest);
  o.land();
  await o.host.tween(
    240,
    guard(o, (t) => fade.opacity(t))
  );
  fade.restore();
}
