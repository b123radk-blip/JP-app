// soap-bar: a pink rectangular bar, three raised ridges across the top (task 195b-soap-build-obj-soap-bar.md)
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function build(u, opts = {}) {
  // Top-view rounded rectangle (x = length, shape-y -> z), extruded as the bar's height, bevel = rounded edges.
  const body = G.slab(S.roundRect(0.058 * u, 0.037 * u, 0.008 * u), 0.0174 * u, 0.28).rotateX(-Math.PI / 2).translate(0, 0.0087 * u, 0);
  // Pale top face, slightly inset from the body's widest outline (as a real bar's top is, with rounded edges).
  const top = G.slab(S.roundRect(0.052 * u, 0.031 * u, 0.006 * u), 0.0014 * u, 0.2).rotateX(-Math.PI / 2).translate(0, 0.017 * u, 0);
  // Three short raised ridges running along z, inset from the front/back faces, near-white pink.
  const ridges = P.row(3, [-0.018 * u, 0.0194 * u, 0], [0.018 * u, 0.0194 * u, 0],
    (x) => [G.box(0.006 * u, 0.003 * u, 0.028 * u, x, 0.0194 * u, 0), 0xf8cfe0]);
  return solidProp([[body, 0xe98bb1], [top, 0xf4a9c3], ...ridges], 0.35, { roughness: 0.55 });
}
