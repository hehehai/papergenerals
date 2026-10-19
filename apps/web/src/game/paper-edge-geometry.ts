import { BufferGeometry, Float32BufferAttribute } from "three";

/** Three identical silhouette layers, submitted together without changing UVs. */
export function paperEdgeGeometry(thickness: number) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  for (const [layer, z] of [-0.25, 0, 0.25].entries()) {
    positions.push(-0.5, 1, z * thickness, 0.5, 1, z * thickness);
    positions.push(-0.5, 0, z * thickness, 0.5, 0, z * thickness);
    uvs.push(0, 1, 1, 1, 0, 0, 1, 0);
    for (let i = 0; i < 4; i++) normals.push(0, 0, 1);
    const offset = layer * 4;
    indices.push(
      offset,
      offset + 2,
      offset + 1,
      offset + 2,
      offset + 3,
      offset + 1
    );
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}
