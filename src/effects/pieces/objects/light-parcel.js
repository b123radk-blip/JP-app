// light-parcel: white gift parcel, red ribbon cross, feather out of the top. 3 draw calls.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const W = 0.16 * u, H = 0.13 * u, D = 0.13 * u, R = 0.024 * u; // ribbon width = 0.15 of width
  const WHITE = 0xf7f5ef, RED = 0xd92632;
  const box = solidProp([[G.box(W, H, D, 0, H / 2, 0), WHITE]]);
  // ribbon wraps the whole parcel: vertical band (x) + horizontal band (y), proud of all faces
  const ribbon = solidProp([
    [G.box(R, H + 0.002 * u, D + 0.002 * u, 0, H / 2, 0), RED],
    [G.box(W + 0.002 * u, R, D + 0.002 * u, 0, H * 0.55, 0), RED],
  ]);
  // feather: pale teardrop vane + tan shaft, leaning slightly, base tucked into the top
  const vane = G.slab(S.poly([[-0.024 * u, 0], [0.024 * u, 0], [0.025 * u, 0.026 * u], [0.012 * u, 0.038 * u], [0, 0.048 * u], [-0.012 * u, 0.038 * u], [-0.025 * u, 0.026 * u]], 0.007 * u), 0.006 * u, 0.15)
    .rotateZ(-0.18).translate(0.045 * u, H - 0.02 * u, 0.055 * u);
  const shaft = G.poly([[0.045 * u, H - 0.02 * u, 0.055 * u], [0.036 * u, H + 0.028 * u, 0.055 * u]], 0.0022 * u);
  const feather = solidProp([[vane, 0x8fa8bc], [shaft, 0xc9a86a]]);
  const g = new THREE.Group(); g.add(box, ribbon, feather); return g;
}
