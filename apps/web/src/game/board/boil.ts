/**
 * The "boil": the board's pencil lines jitter a little a few times a second,
 * like hand-drawn animation. Flat textured materials sample their texture
 * through a noise offset that changes with a shared seed.
 */
import * as THREE from "three";

const BOIL_NOISE = `uniform float boilSeed;
float bh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+boilSeed)*43758.5453);}
float bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y);}
`;

/** The seed every boiling material reads (change `value` to jitter). */
export type BoilSeed = { value: number };

/** An unlit material showing `map`, jittered by `seed`. */
export function boilMaterial(
  map: THREE.Texture,
  seed: BoilSeed,
  opts: THREE.MeshBasicMaterialParameters = {}
) {
  const m = new THREE.MeshBasicMaterial({ map, ...opts });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.boilSeed = seed;
    shader.fragmentShader =
      BOIL_NOISE +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `vec2 buv = vMapUv + (vec2(bn(vMapUv*70.0), bn(vMapUv*70.0+17.0)) - 0.5) * 0.0011;
           vec4 sampledDiffuseColor = texture2D(map, buv); diffuseColor *= sampledDiffuseColor;`
      );
  };
  return m;
}

/** A colour texture of a 2D canvas. */
export function canvasTexture(canvas: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
