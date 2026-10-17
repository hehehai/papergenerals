/** Small turntable that shows one piece (disc + 3D line figure). */
import {
  PIECE_NAMES,
  type PieceDesign,
  type PieceType,
  type Side,
} from "@papergenerals/game";
import * as THREE from "three";
import * as Art from "./art";
import { buildFigure, disposeFigure, inkOutlineMaterial } from "./figure3d";

export class PiecePreview {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  private turntable = new THREE.Group();
  private faceMat = new THREE.MeshBasicMaterial();
  private figure: THREE.Group | null = null;
  private raf = 0;
  private dragX: number | null = null;
  private pausedUntil = 0;
  private observer: ResizeObserver;

  constructor(private container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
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
      inkOutlineMaterial
    );
    outline.position.y = 0.08;
    this.turntable.add(outline, base);

    const el = this.renderer.domElement;
    el.addEventListener("pointerdown", (e) => {
      this.dragX = e.clientX;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", (e) => {
      if (this.dragX === null) return;
      this.turntable.rotation.y += (e.clientX - this.dragX) * 0.01;
      this.dragX = e.clientX;
      this.pausedUntil = performance.now() + 1500;
    });
    el.addEventListener("pointerup", () => (this.dragX = null));
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(container);
    this.resize();
    this.raf = requestAnimationFrame(this.frame);
  }

  show(type: PieceType, side: Side, design: PieceDesign | null) {
    this.faceMat.map?.dispose();
    const tex = new THREE.CanvasTexture(
      Art.pieceFace(PIECE_NAMES[side][type], side)
    );
    tex.colorSpace = THREE.SRGBColorSpace;
    this.faceMat.map = tex;
    this.faceMat.needsUpdate = true;
    if (this.figure) {
      this.turntable.remove(this.figure);
      disposeFigure(this.figure);
      this.figure = null;
    }
    if (design?.strokes.length) {
      this.figure = buildFigure(design, side, {
        height: 1.2,
        thickness: 0.026,
      });
      this.figure.position.y = 0.16;
      this.turntable.add(this.figure);
    }
  }

  /** PNG snapshot of the current view (for thumbnails). */
  snapshot() {
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL("image/png");
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.observer.disconnect();
    if (this.figure) disposeFigure(this.figure);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private frame = () => {
    this.raf = requestAnimationFrame(this.frame);
    if (performance.now() > this.pausedUntil)
      this.turntable.rotation.y += 0.012;
    this.renderer.render(this.scene, this.camera);
  };
}
