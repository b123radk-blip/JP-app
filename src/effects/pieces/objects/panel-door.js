// panel-door: a single flat panel door leaf, front to the learner (+z), origin at the bottom middle
// (centred on x and z), hinge edge at -x, free edge at +x, height +y. One draw call (solidProp merges by colour): warm-brown slab,
// four raised panels (two columns of two) on the front face, a gold knob on a short stem near the free
// (right) edge, and three dark hinge barrels on the left edge only.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const W = 0.54, H = 1.02, D = 0.05;                 // leaf size; front face at z = +D/2
  const wood = 0x9a6330, panel = 0xb57f42, panelLo = 0x7d4f26, gold = 0xf0c04a, dark = 0x2b2622;

  const parts = [
    [G.box(L(W), L(H), L(D), 0, L(H / 2), 0), wood],
    // four raised panels: 0.2 x 0.4, columns centred x -0.135 / +0.135, rows y 0.06-0.46 and 0.56-0.96
    // (lower pair shaded darker than the slab, upper pair lighter, so the panels read as four separate leaves)
    ...[-0.135, 0.135].flatMap((cx) => [[0.26, panelLo], [0.76, panel]].map(([cy, c]) =>
      [G.slab(S.roundRect(L(0.2), L(0.4), L(0.015), L(cx), L(cy)), L(0.012), 0.15).translate(0, 0, L(D / 2 + 0.006)), c])),
    // knob: short stem on the front face, then the 0.03-across gold sphere, near the free edge at y 0.55
    [G.cyl(L(0.008), L(0.008), L(0.01), L(0.21), L(0.55), L(D / 2 + 0.002), Math.PI / 2, 0, 0, 12), gold],
    [G.sphere(L(0.015), L(0.21), L(0.55), L(D / 2 - 0.003)), gold],  // seated low so the leaf stays 0.05u deep overall
    // three hinge barrels on the left (-x) edge only, axis vertical, standing proud of the edge
    ...P.row(3, [0, L(0.16), 0], [0, L(0.86), 0], (x, y) => [G.cyl(L(0.02), L(0.02), L(0.09), L(-W / 2 - 0.01), y, 0, 0, 0, 0, 14), dark]),
  ];
  return solidProp(parts);
}
