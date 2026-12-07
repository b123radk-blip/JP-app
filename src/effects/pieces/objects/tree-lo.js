// tree-lo: a leafy summer tree, seen from the front (+z), resting on y = 0, centred on x and z. Real 5 x 6 x 5 m at 0.53.
// One draw call: brown tapered trunk (ground to 0.45 of the height, 0.1 of the width across) with two short bare
// branches reaching out from the top of the trunk, visible below the crown's silhouette like a picture-book tree;
// the crown is 6 overlapping balls (one bright green centre, five darker green sides / front / back / bottom)
// forming one big round top from 0.35 to 1.0 of the height, the full width, the dark underside balls keeping the
// bottom round in shadow.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const BROWN = 0x7a4a26, GREEN = 0x5da53a, DARK = 0x37762b;
  const H = L(3.18), trunkH = H * 0.45;
  const ball = (r, x, y, z, c, sx = 1, sy = 1) => [G.sphere(L(r), L(x), L(y), L(z), sx, sy), c];
  return solidProp([
    [G.cyl(L(0.09), L(0.1325), trunkH, 0, trunkH / 2, 0), BROWN],                                 // tapering trunk
    [G.cyl(L(0.05), L(0.028), L(0.62), L(0.31), L(1.25), 0, 0, 0, -1.19), BROWN],                 // branch out to +x, below the crown
    [G.cyl(L(0.05), L(0.028), L(0.62), L(-0.31), L(1.25), 0, 0, 0, 1.19), BROWN],                 // branch out to -x
    ball(0.85, 0, 2.26, 0, GREEN, 1, 1.02),                                                       // bright centre, top
    ball(0.60, -0.74, 2.00, 0, DARK, 1.05), ball(0.60, 0.74, 2.00, 0, DARK, 1.05),                // sides: full width
    ball(0.58, 0, 1.95, 0.72, DARK), ball(0.58, 0, 1.95, -0.72, DARK),                            // front and back
    ball(0.52, 0, 1.64, 0, DARK),                                                                 // round dark underside
  ]);
}