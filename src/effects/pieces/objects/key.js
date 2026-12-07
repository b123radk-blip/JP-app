// key: a metal door key standing upright, bow at the top, face toward +z, 0.013 x 0.034 x 0.002 u (real 25 x 65 x 4 mm).
// The bow is a gold ring (torus) whose outer width is 0.4 of the height, with a round hole through it; a straight gold
// shaft (0.12 of the width thick) runs down to the bottom; three dark-gold square teeth stick out to +x along the lower
// shaft, clearly separated by gaps. One solidProp, one draw call.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, GOLD = 0xe8b32a, DARK = 0x8a5e10, BRONZE = 0x5a3d0a;
  const H = 0.034, W = 0.013, bowR = 0.4 * H / 2, tube = 0.001, bowY = H - bowR;      // bow outer radius, tube, centre
  const sw = 0.12 * W, sx = sw / 2;                                                    // shaft width, half of it
  const parts = [
    [G.torus(L(bowR - tube), L(tube), Math.PI * 2, 0, L(bowY)), GOLD],                 // the ring: hole through z
    [G.box(L(sw), L(bowY), L(0.002), 0, L(bowY / 2), 0), GOLD],                        // the shaft, up into the ring
    [G.box(L(sw + 0.0024), L(0.0016), L(0.002), 0, L(bowY - 0.0075)), BRONZE],         // a dark collar at the shoulder
  ];
  const tw = 0.0028, th = 0.002;                                                       // three teeth out to +x
  for (let i = 0; i < 3; i++) parts.push([G.box(L(tw), L(th), L(0.002), L(sx + tw / 2 - 0.0002), L(0.0018 + i * 0.0038)), DARK]);
  return solidProp(parts, 0.18);
}