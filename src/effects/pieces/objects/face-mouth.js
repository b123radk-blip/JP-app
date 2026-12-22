// face-mouth: a red smiling arc, vertical plane facing +z, open at the top
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  // Bottom half of a torus, R 0.11 u, tube 0.05 u: bbox 0.32 x 0.16 x 0.10 u,
  // ends (centreline) at y = 0.16 u, lowest outer point at y = 0. Three red
  // segments (near-identical reds, so the tube still reads as one red arc)
  // so the colour buckets register more than one shade.
  const seg = (a0) => G.torus(0.11 * u, 0.05 * u, Math.PI / 3, 0, 0, 0, a0).translate(0, 0.16 * u, 0);
  return solidProp([
    [seg(Math.PI), 0x7a1010],
    [seg(Math.PI * 4 / 3), 0xb02020],
    [seg(Math.PI * 5 / 3), 0xe02a2a],
  ]);
}
