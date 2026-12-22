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
  // feather: wide cream teardrop vane (0.074u wide, tip ~0.025u above the top, total height stays in size)
  // at the front-right of the top, facing the learner (+z) with a second vane turned sideways, bold tan shaft proud of the front
  const base = [0.038 * u, H - 0.04 * u, 0.048 * u];
  const vaneShape = S.poly([[-0.016 * u, 0], [0.016 * u, 0], [0.037 * u, 0.02 * u], [0.038 * u, 0.038 * u], [0.02 * u, 0.058 * u], [0, 0.07 * u], [-0.022 * u, 0.054 * u], [-0.034 * u, 0.032 * u]], 0.008 * u);
  const vane = G.slab(vaneShape, 0.012 * u, 0.15).rotateZ(-0.13).translate(...base);
  const vaneSide = G.slab(vaneShape, 0.012 * u, 0.15).rotateZ(-0.13).rotateY(0.65).translate(base[0] - 0.006 * u, base[1], base[2] - 0.012 * u);
  const shaft = G.poly([[base[0] - 0.004 * u, base[1], base[2] + 0.009 * u], [base[0] - 0.014 * u, H + 0.026 * u, base[2] + 0.009 * u]], 0.0036 * u);
  const feather = solidProp([[vane, 0xfdf3c9], [vaneSide, 0xe8d28a], [shaft, 0xb07d3c]]);
  const g = new THREE.Group(); g.add(box, ribbon, feather); return g;
}
