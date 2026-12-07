// envelope: a paper envelope standing upright, front (+z) showing its back flap: two thin grey seam lines from the
// top corners meeting in a V at 0.55 of the height down, a red heart seal where they meet, a red stamp with a white
// border in the top-right corner; the back is plain cream paper. One draw call.
// Real 0.23 x 0.12 x 0.006 m = 0.122u long, 0.064u tall, 0.003u deep; resting on y = 0, centred on x and z.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G, heartShape } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, W = L(0.122), H = L(0.064);
  const CREAM = 0xf3ecdb, GREY = 0x8f8f98, WHITE = 0xfdfdf8, RED = 0xc0392b;
  const zf = L(0.0011);                                            // front face of the body slab
  // the V seam: line ends a little inside the top corners, meeting at (0, H - 0.55 H)
  const vy = H * 0.45, vx = W / 2 - L(0.005), vh = H - L(0.004);
  const a = Math.atan2(vh - vy, vx), len = Math.hypot(vx, vh - vy) + L(0.004);
  const line = (s) => G.box(len, L(0.005), L(0.0008), s * vx / 2, (vh + vy) / 2, zf + L(0.0003), s * a);
  // the stamp: white border, red square of 0.15 of the width on top of it, top-right corner
  const sw = L(0.0183), bb = L(0.0022), scx = W / 2 - L(0.005) - sw / 2 - bb, scy = H - L(0.005) - sw / 2 - bb;
  return solidProp([
    [G.slab(S.roundRect(W, H, L(0.002), 0, H / 2), L(0.0022), 0.25), CREAM],
    [line(-1), GREY], [line(1), GREY],
    [G.slab(S.roundRect(sw + 2 * bb, sw + 2 * bb, L(0.002), scx, scy), L(0.0007), 0.15).translate(0, 0, zf + L(0.00025)), WHITE],
    [G.slab(S.roundRect(sw, sw, L(0.0015), scx, scy), L(0.0007), 0.15).translate(0, 0, zf + L(0.0009)), RED],
    [G.slab(heartShape(), L(0.0007), 0).scale(L(0.017), L(0.015), 1).translate(0, vy, zf + L(0.0008)), RED],
  ], 0.12);
}