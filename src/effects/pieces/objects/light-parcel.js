// light-parcel: a small white gift parcel 0.16 long (x) x 0.13 tall (y) x 0.13 deep (z), resting on y = 0,
// front toward +z. A red ribbon wraps the box in both directions so it crosses on the front face, and a
// a white feather sticks up out of the top. Two draw calls: box + ribbons, feather + shaft.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

// feather is a pale grey-white, not pure white: it still reads as a white feather, but the
// shading separates it from the white box in flat colour and in light
const WHITE = 0xf7f5ef, RED = 0xd81e30, FEATHER = 0xd8dce0, SHAFT = 0x9a8a6d;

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
  // feather: a white leaf outline, widest just above the top edge and tapering to a pointed tip,
  // standing in the +z-facing plane and leaning toward +x, its base sunk only 0.01 into the top
  // so the whole wide vane (not just the tip) shows above the box; a thin shaft down its centre
  const f = S.poly([[-0.009, 0], [-0.029, 0.009], [-0.030, 0.020], [-0.018, 0.032], [0, 0.042], [0.018, 0.032], [0.030, 0.020], [0.029, 0.009]].map(([x, y]) => [L(x), L(y)]), L(0.003));
  const vane = G.slab(f, 0.004 * u, 0.2).rotateZ(-0.15).translate(L(0.045), L(H - 0.01), L(0.03));
  const shaft = G.box(L(0.003), L(0.04), L(0.005), 0, 0, 0).rotateZ(-0.15).translate(L(0.045), L(H - 0.01 + 0.02), L(0.032));
  const feather = solidProp([[vane, FEATHER], [shaft, SHAFT]], 0.2, { roughness: 0.9 });
  feather.name = 'feather';
  return new THREE.Group().add(body, feather);
}
