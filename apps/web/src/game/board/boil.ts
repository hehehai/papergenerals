/** Canvas texture helper for the 3D board (paper & overlay layers). */
import * as THREE from "three";

/** A colour texture of a 2D canvas. */
export function canvasTexture(canvas: HTMLCanvasElement, anisotropy = 1) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  if (anisotropy > 1) t.anisotropy = anisotropy;
  return t;
}
