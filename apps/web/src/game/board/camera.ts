/**
 * The camera over the board: auto-framed into the part of the screen the
 * HUD leaves free (framing.ts), turned by the player (OrbitControls: drag,
 * zoom) and, on game screens, nudged (pan: right drag, Shift + drag, two
 * fingers, arrow keys — clamped and remembered), with an animated way back.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { BoardGeometry } from "../board-geometry";
import {
  NUDGE_X,
  NUDGE_Z,
  sameInsets,
  type SafeInsets,
  viewport,
  ZERO_INSETS,
} from "../view-framing";
import { computeHome, type Home, loadNudge, saveNudge } from "./framing";

/** Vertical field of view (degrees) of the area the board is framed in. */
const FOV = 34;

const ease = (t: number) => t * t * (3 - 2 * t);

export class BoardCamera {
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  private insets: SafeInsets;
  /** Auto-framed camera (no user rotation / zoom / nudge). */
  private home: Home | null = null;
  /** User's pan relative to home.target (world x / z). */
  private nudge = new THREE.Vector2();
  private saveTimer = 0;
  /** Bumped when a reframe/reset takes over the camera (stops a reset tween). */
  private viewEpoch = 0;
  /** A reset tween is moving the target: that is not the player panning. */
  private resetting = false;
  /** Called while the player pans the board (e.g. to drop a hint). */
  onNudge?: () => void;

  constructor(
    el: HTMLCanvasElement,
    private container: HTMLElement,
    private geo: () => BoardGeometry,
    private canNudge: boolean,
    insets: SafeInsets | undefined,
    private hooks: {
      changed: () => void;
      tween: (ms: number, fn: (t: number) => void) => Promise<void>;
    },
    ariaLabel?: string
  ) {
    this.insets = insets ?? ZERO_INSETS;
    if (canNudge) {
      const saved = loadNudge();
      this.nudge.set(saved.x, saved.z);
    }
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    this.controls = new OrbitControls(this.camera, el);
    // Pan = the small "nudge": right drag, Shift/Ctrl + left drag, two-finger
    // drag, arrow keys (when the canvas has focus). Clamped in clampNudge().
    this.controls.enablePan = canNudge;
    this.controls.screenSpacePanning = false; // keep the target on the paper
    this.controls.enableDamping = true;
    this.controls.minPolarAngle = 0.15;
    this.controls.maxPolarAngle = 1.2;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 48;
    this.controls.minAzimuthAngle = -0.9;
    this.controls.maxAzimuthAngle = 0.9;
    if (canNudge) {
      el.tabIndex = 0;
      el.style.outline = "none";
      if (ariaLabel) el.setAttribute("aria-label", ariaLabel);
      // Arrow keys move the board itself (← = board goes left).
      this.controls.keys = {
        LEFT: "ArrowRight",
        UP: "ArrowDown",
        RIGHT: "ArrowLeft",
        BOTTOM: "ArrowUp",
      };
      this.controls.listenToKeyEvents(el);
    }
  }

  /** The view has been framed at least once. */
  get framed() {
    return this.home !== null;
  }

  /** Screen areas covered by HUD panels; the board is framed in the rest. */
  setInsets(insets: SafeInsets) {
    if (sameInsets(insets, this.insets)) return;
    this.insets = { ...insets };
    this.reframe(false);
  }

  /**
   * Re-fit the board into the area not covered by the HUD. Keeps the player's
   * rotation / zoom / nudge unless `fresh` or the layout changed bucket
   * (portrait ↔ landscape picks another camera tilt).
   */
  reframe(fresh: boolean) {
    this.hooks.changed();
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    const vp = viewport(w, h, this.insets);
    // Same pixels-per-radian as a camera that only sees the free area, with
    // its optical centre moved to the middle of that area: perspective is
    // unchanged and raycasting (projectionMatrixInverse) stays exact.
    this.camera.aspect = w / h;
    this.camera.fov = THREE.MathUtils.radToDeg(
      2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * (h / vp.h))
    );
    this.camera.setViewOffset(w, h, vp.shiftX, vp.shiftY, w, h);
    this.camera.updateProjectionMatrix();

    const prev = this.home;
    const home = computeHome(
      vp.w / vp.h,
      FOV,
      this.geo().frame,
      !this.canNudge
    );
    let zoom = 1;
    let dPolar = 0;
    let theta = 0;
    if (prev && !fresh && prev.bucket === home.bucket) {
      const s = new THREE.Spherical().setFromVector3(
        this.camera.position.clone().sub(this.controls.target)
      );
      zoom = s.radius / prev.distance;
      dPolar = s.phi - prev.polar;
      theta = s.theta;
    }
    this.viewEpoch++;
    this.resetting = false;
    this.flushDamping();
    this.home = home;
    this.controls.target.set(
      home.target.x + this.nudge.x,
      0,
      home.target.z + this.nudge.y
    );
    this.placeCamera(home.distance * zoom, home.polar + dPolar, theta);
    // Arrow keys move the board ~0.3 world units per press.
    const worldPerPx =
      (2 * home.distance * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / vp.h;
    this.controls.keyPanSpeed = 0.3 / worldPerPx;
  }

  /** Animated return to the auto-framed view; forgets the player's nudge. */
  resetView() {
    if (!this.home) return;
    this.nudge.set(0, 0);
    if (this.canNudge) {
      clearTimeout(this.saveTimer);
      this.saveTimer = 0;
      saveNudge({ x: 0, z: 0 });
    }
    this.flushDamping();
    const home = this.home;
    const fromTarget = this.controls.target.clone();
    const from = new THREE.Spherical().setFromVector3(
      this.camera.position.clone().sub(fromTarget)
    );
    const to = new THREE.Spherical(home.distance, home.polar, 0);
    const epoch = ++this.viewEpoch;
    this.resetting = true;
    void this.hooks
      .tween(450, (t) => {
        if (epoch !== this.viewEpoch || this.home !== home) return;
        const e = ease(t);
        this.controls.target.lerpVectors(fromTarget, home.target, e);
        this.placeCamera(
          THREE.MathUtils.lerp(from.radius, to.radius, e),
          THREE.MathUtils.lerp(from.phi, to.phi, e),
          THREE.MathUtils.lerp(from.theta, to.theta, e)
        );
      })
      .then(() => {
        // Resolves after the last frame of the tween has been clamped.
        if (epoch === this.viewEpoch) this.resetting = false;
      });
  }

  private placeCamera(radius: number, phi: number, theta: number) {
    const c = this.controls;
    const s = new THREE.Spherical(
      THREE.MathUtils.clamp(radius, c.minDistance, c.maxDistance),
      THREE.MathUtils.clamp(phi, c.minPolarAngle, c.maxPolarAngle),
      THREE.MathUtils.clamp(theta, c.minAzimuthAngle, c.maxAzimuthAngle)
    );
    this.camera.position.setFromSpherical(s).add(c.target);
    this.camera.lookAt(c.target);
    c.update();
  }

  /** Drop leftover damped motion so it does not drift a freshly set view. */
  private flushDamping() {
    const c = this.controls;
    c.enableDamping = false;
    c.update();
    c.enableDamping = true;
  }

  /** Each frame: damping / keys, then the nudge kept in range. Returns whether the view moved. */
  update(): boolean {
    const changed = this.controls.update();
    this.clampNudge();
    return changed;
  }

  /** Keep the nudge within range of the auto-framed centre; remember it. */
  private clampNudge() {
    const home = this.home;
    if (!home) return;
    const t = this.controls.target;
    const nx = THREE.MathUtils.clamp(t.x - home.target.x, -NUDGE_X, NUDGE_X);
    const nz = THREE.MathUtils.clamp(t.z - home.target.z, -NUDGE_Z, NUDGE_Z);
    const fix = new THREE.Vector3(
      home.target.x + nx - t.x,
      -t.y,
      home.target.z + nz - t.z
    );
    if (fix.lengthSq() > 1e-12) {
      t.add(fix);
      this.camera.position.add(fix);
    }
    if (
      Math.abs(nx - this.nudge.x) > 1e-4 ||
      Math.abs(nz - this.nudge.y) > 1e-4
    ) {
      // Only panning (or a reset tween) moves the target; rotate and zoom
      // orbit around it.
      if (this.resetting) this.nudge.set(nx, nz);
      else {
        this.setNudge(nx, nz);
        this.onNudge?.();
      }
    }
  }

  private setNudge(x: number, z: number) {
    this.nudge.set(x, z);
    if (!this.canNudge) return;
    // Throttled (damping keeps nudging for a moment after the drag ends).
    if (this.saveTimer) return;
    this.saveTimer = window.setTimeout(() => {
      this.saveTimer = 0;
      saveNudge({ x: this.nudge.x, z: this.nudge.y });
    }, 400);
  }

  /** How far the figures lean back: more when the camera looks down steeply. */
  lean() {
    return -THREE.MathUtils.clamp(
      0.48 * (Math.PI / 2 - this.controls.getPolarAngle()),
      0.22,
      0.62
    );
  }

  dispose() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      saveNudge({ x: this.nudge.x, z: this.nudge.y });
    }
    this.controls.dispose();
  }
}
