import type { BufferGeometry, Light, Material, Mesh, Object3D } from "three";

/**
 * Release scene-owned meshes after removing figures that borrow cached
 * materials. Textures have separate ownership and are released by the caller.
 */
export function disposeScene(root: Object3D) {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  root.traverse((object) => {
    const mesh = object as Mesh;
    if (mesh.isMesh) {
      if (!mesh.geometry.userData.shared) geometries.add(mesh.geometry);
      for (const material of Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material]) {
        if (!material.userData.shared) materials.add(material);
      }
    }
    // Shadow render targets aren't released by WebGLRenderer.dispose().
    (object as Light & { shadow?: { dispose(): void } }).shadow?.dispose();
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
}
