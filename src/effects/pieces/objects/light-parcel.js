// light-parcel: a small white gift parcel 0.16 long (x) x 0.13 tall (y) x 0.13 deep (z), resting on y = 0,
// front toward +z. A red ribbon wraps the box in both directions so it crosses on the front face, and a
// pale-gold feather sticks up out of the top. Two draw calls: box + ribbons, feather + shaft.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

const WHITE = 0xf7f5ef, RED = 0xd81e30, FEATHER = 0xe9d38a, SHAFT = 0x8a6a3a;

export default function build(u, opts = {}) {
  const L = (x) => x * u, W = 0.16, H = 0.13, D = 0.13, RB = 0.024, OFF = 0.006, BY = 0.065;
  const body = solidProp([
    [G.box(L(W), L(H), L(D), 0, L(H / 2), 0), WHITE],
    // vertical band (along z) over the top, down the front and back faces, centred on x
    [G.box(L(RB), L(OFF), L(D), 0, L(H + OFF / 2), 0), RED],
    [G.box(L(RB), L(H), L(OFF), 0, L(H / 2), L(D / 2 + OFF / 2)), RED],
    [G.box(L(RB), L(H), L(OFF), 0, L(H / 2), -L(D / 2 + OFF / 2)), RED],
    // horizontal band (along x) around the box at mid-height: crosses the vertical band on front and back
    [G.box(L(W), L(RB), L(OFF), 0, L(BY), L(D / 2 + OFF / 2)), RED],
    [G.box(L(W), L(RB), L(OFF), 0, L(BY), -L(D / 2 + OFF / 2)), RED],
    [G.box(L(OFF), L(RB), L(D), L(W / 2 + OFF / 2), L(BY), 0), RED],
    [G.box(L(OFF), L(RB), L(D), -L(W / 2 + OFF / 2), L(BY), 0), RED],
  ], 0.1, { roughness: 0.85 });
  // feather: a leaf outline (wide at mid-height, pointed tip) standing in the +z-facing plane, leaning
  // slightly toward +x, its base sunk into the top of the box; a thin brown shaft down its centre
  const f = S.poly([[-0.026, 0], [-0.024, 0.016], [-0.008, 0.032], [0, 0.045], [0.008, 0.032], [0.024, 0.016], [0.026, 0]].map(([x, y]) => [L(x), L(y)]), L(0.004));
  const vane = G.slab(f, 0.003 * u, 0.3).rotateZ(-0.12).translate(L(0.045), L(H - 0.015), L(0.02));
  const shaft = G.box(L(0.003), L(0.05), L(0.004), L(0.045), L(H + 0.007), L(0.02)).rotateZ(-0.12);
  const feather = solidProp([[vane, FEATHER], [shaft, SHAFT]], 0.2, { roughness: 0.9 });
  feather.name = 'feather';
  return new THREE.Group().add(body, feather);
}
