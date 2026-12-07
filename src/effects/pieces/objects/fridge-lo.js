// fridge-lo: a tall fridge seen from the front (+z), resting on y = 0, centred on x and z. One draw call: pale white
// body (tall rounded box, vertical edges rounded) with pale mint door fronts, dark grey details standing off the
// front: a thin gap line across the front at 0.65 of the height (short top door / tall bottom door), two long
// vertical handle bars near the right edge (one per door) and a dark plinth strip around the bottom 0.04 of the
// height. Real 0.6 x 1.7 x 0.65 m.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const W = L(0.318), H = L(0.901), D = L(0.345);              // length (x), height (y), depth (z)
  const white = 0xf3f5f0, mint = 0xd9e8dd, grey = 0x3a3d42;
  // body: tall box, vertical edges rounded (corner radius in the outline), front/back edges softly bevelled
  const body = G.slab(S.roundRect(W, H, L(0.03), 0, H / 2), D, 0.15);
  // plinth: dark grey strip around the bottom 0.04 of the height, a touch wider than the body so it reads all round
  const plinth = G.box(W + L(0.004), L(0.901 * 0.04), D + L(0.004), 0, L(0.901 * 0.02), 0);
  // gap line: a thin dark strip across the front at 0.65 of the height, standing just off the doors
  const gapY = L(0.901 * 0.65);
  const gap = G.slab(S.roundRect(W - L(0.016), L(0.012), L(0.005), 0, gapY), L(0.012), 0.2).translate(0, 0, D / 2);
  // door fronts: pale mint panels standing just off the front, split by the gap line (short top, tall bottom)
  const topDoor = G.slab(S.roundRect(W - L(0.012), H - L(0.901 * 0.04) - gapY - L(0.012), L(0.012), 0, (gapY + H - L(0.901 * 0.04)) / 2 + L(0.006)), L(0.008), 0.2).translate(0, 0, D / 2);
  const botDoor = G.slab(S.roundRect(W - L(0.012), gapY - L(0.012) - L(0.901 * 0.04), L(0.012), 0, (gapY + L(0.901 * 0.04)) / 2), L(0.008), 0.2).translate(0, 0, D / 2);
  // two long vertical handle bars (0.03 of the width), near the right edge, one on each door, off the front
  const hx = W / 2 - L(0.036), hz = D / 2 + L(0.011), hw = L(0.318 * 0.03);
  const handle = (y0, y1) => G.box(hw, y1 - y0, L(0.014), hx, (y0 + y1) / 2, hz);
  const topHandle = handle(gapY - L(0.10), gapY - L(0.02));
  const botHandle = handle(gapY - L(0.28), gapY - L(0.12));

  return solidProp([[body, white], [topDoor, mint], [botDoor, mint], [plinth, grey], [gap, grey], [topHandle, grey], [botHandle, grey]], 0.5, { roughness: 0.35 });
}