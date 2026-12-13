/** WebGL resources of one board: drawing buffer, lights and shader preparation. */
import * as THREE from "three";
import { INK } from "../art";
import type { GpuSignals, QualityProfile } from "../quality";

/** What the context says about the GPU (for 画质 自动). */
function gpuSignals(r: THREE.WebGLRenderer, caveat: boolean): GpuSignals {
  let renderer = "";
  try {
    const gl = r.getContext();
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    renderer = String(
      gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? ""
    );
  } catch {
    // unknown
  }
  return { renderer, maxTextureSize: r.capabilities.maxTextureSize, caveat };
}

function pixelRatio(quality: QualityProfile, game: boolean) {
  const cap = quality.maxDpr;
  return Math.min(window.devicePixelRatio || 1, game ? cap.game : cap.other);
}

export class BoardRenderer {
  readonly renderer: THREE.WebGLRenderer;
  readonly gpu: GpuSignals;
  private sun = new THREE.DirectionalLight(0xffffff, 1.8);
  private size = new THREE.Vector2();
  private parallelCompile: boolean;
  private shaderEpoch = 0;
  private compiledEpoch = -1;
  private compiling = false;

  constructor(
    private container: HTMLElement,
    private scene: THREE.Scene,
    quality: QualityProfile,
    private game: boolean,
    private invalidate: () => void,
    private onLost?: () => void
  ) {
    // Changing the size of a live drawing buffer can synchronously wait for
    // the GPU. Start at the final dimensions, not the default 300 × 150.
    const ratio = pixelRatio(quality, game);
    const w = container.clientWidth;
    const h = container.clientHeight;
    const make = (failIfMajorPerformanceCaveat: boolean) => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(w * ratio));
      canvas.height = Math.max(1, Math.floor(h * ratio));
      return new THREE.WebGLRenderer({
        canvas,
        antialias: quality.antialias,
        alpha: false,
        failIfMajorPerformanceCaveat,
      });
    };
    let caveat = false;
    try {
      this.renderer = make(true);
    } catch {
      // Software / blocklisted GPU: allow it, but tell 自动. No WebGL at
      // all throws here too (BoardView shows the 2D board).
      caveat = true;
      this.renderer = make(false);
    }
    const r = this.renderer;
    this.gpu = gpuSignals(r, caveat);
    this.parallelCompile = r.extensions.has("KHR_parallel_shader_compile");
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    // The sun never moves: redraw shadows only when pieces move.
    r.shadowMap.autoUpdate = false;
    r.localClippingEnabled = true;
    const el = r.domElement;
    el.style.display = "block";
    el.style.touchAction = "none";
    el.style.width = el.style.height = "100%";
    if (onLost) el.addEventListener("webglcontextlost", onLost);
    // Paper until the first frame is drawn (a fresh canvas shows black).
    r.setClearColor(INK.paper);
    r.clear();
    container.appendChild(el);

    const sun = this.sun;
    sun.position.set(-5, 12, 6);
    sun.castShadow = quality.shadowMap > 0;
    const shadowSize = quality.shadowMap || 512;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    Object.assign(sun.shadow.camera, {
      left: -9,
      right: 9,
      top: 9,
      bottom: -9,
      near: 1,
      far: 40,
    });
    sun.shadow.radius = 6;
    scene.background = new THREE.Color(INK.paper);
    scene.add(new THREE.HemisphereLight(0xfffaf0, 0xb8a98f, 1.6), sun);
  }

  resize(quality: QualityProfile) {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    const ratio = pixelRatio(quality, this.game);
    const size = this.renderer.getSize(this.size);
    if (size.x !== w || size.y !== h || this.renderer.getPixelRatio() !== ratio)
      this.renderer.setDrawingBufferSize(w, h, ratio);
  }

  setShadows(size: number) {
    const sun = this.sun;
    if (sun.castShadow !== size > 0) {
      sun.castShadow = size > 0;
      // The lights' shadow count is part of every lit shader.
      this.newMaterials();
    }
    if (size && size !== sun.shadow.mapSize.x) {
      sun.shadow.mapSize.set(size, size);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
  }

  newMaterials() {
    this.shaderEpoch++;
  }

  /** Keep the previous frame while the new shaders compile. */
  shadersReady(camera: THREE.Camera) {
    if (!this.parallelCompile || this.compiledEpoch === this.shaderEpoch)
      return true;
    if (!this.compiling) {
      this.compiling = true;
      const epoch = this.shaderEpoch;
      const done = () => {
        this.compiling = false;
        this.compiledEpoch = epoch;
        this.invalidate();
      };
      this.renderer.compileAsync(this.scene, camera).then(done, done);
    }
    return false;
  }

  dispose() {
    const r = this.renderer;
    if (this.onLost)
      r.domElement.removeEventListener("webglcontextlost", this.onLost);
    r.dispose();
    r.domElement.remove();
    // Give the browser its context slot back. Neither Three nor BoardView
    // should react to this as an unexpected loss and switch to 2D.
    if (!r.getContext().isContextLost()) r.forceContextLoss();
  }
}
