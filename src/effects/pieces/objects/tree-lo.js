// tree-lo: a leafy summer tree, seen from the front (+z), resting on y = 0, centred on x and z. Real 5 x 6 x 5 m at 0.53.
// One draw call: brown tapered trunk (ground to 0.45 of the height, 0.1 of the width across) with two short bare
// branches forking out from its top nearly level (like a picture-book tree), their tips clear under the green
// balls so they read from the card view; the crown is 6 overlapping balls (one bright green centre, five darker
// green sides / front / back / bottom) forming one big round top from 0.35 to 1.0 of the height, the full width,
// the dark underside ball keeping the bottom round in shadow.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const BROWN = 0x7a4a26, GREEN = 0x5da53a, DARK = 0x37762b;
  const H = L(3.18), trunkH = H * 0.45;
  const ball = (r, x, y, z, c, sx = 1, sy = 1) => [G.sphere(L(r), L(x), L(y), L(z), sx, sy), c];
  // branch: base on the trunk's top (x ±0.05, y 1.30), 1.2 long, rising 14°, tip clear below the side balls
  const br = (s) => [G.cyl(L(0.06), L(0.035), L(1.2), L(0.632 * s), L(1.445), 0, 0, 0, -1.33 * s), BROWN];
  return solidProp([
    [G.cyl(L(0.09), L(0.1325), trunkH, 0, trunkH / 2, 0), BROWN],                                 // tapering trunk
    br(1), br(-1),                                                                                 // two short branches, both sides
    ball(0.85, 0, 2.30, 0, GREEN, 1, 1.02),                                                       // bright centre, top at 1.0 H
    ball(0.67, -0.70, 2.15, 0, DARK, 1.05), ball(0.67, 0.70, 2.15, 0, DARK, 1.05),                // sides: full width, lifted so the branches show
    ball(0.55, 0, 2.05, 0.70, DARK), ball(0.55, 0, 2.05, -0.70, DARK),                            // front and back
    ball(0.44, 0, 1.55, 0, DARK),                                                                 // round dark underside, crown from 0.35 H
  ]);
}