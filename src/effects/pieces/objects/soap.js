// soap: a rounded-rectangle bar of soap standing on y = 0, its 0.24 length along x, 0.16 height, 0.08 depth, front
// toward +z. One draw call: the pink slab (rounded corners, edges rounded by the bevel), a pale pink oval patch flat
// on the middle of the front (a third of the slab's height, two thirds of its length) standing 0.004u proud, and a
// white highlight band along the top edge of the front, 0.1 of the slab's height tall. The back is plain pink.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

const PINK = 0xef8fa8, PALE = 0xfbd9e5, WHITE = 0xfdf6f2, FRONT = 0.04;   // the front face sits at z = FRONT

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const oval = new THREE.Shape();
  oval.absellipse(0, 0, L(0.075), L(0.038), 0, Math.PI * 2, false, 0);    // 0.15 x 0.076: a band across the middle
  return new THREE.Group().add(solidProp([
    [G.slab(S.roundRect(L(0.24), L(0.16), L(0.035), 0, L(0.08)), L(0.08), 0.2), PINK],
    [G.slab(oval, L(0.008), 0.15, { curveSegments: 16 }).translate(0, L(0.082), L(FRONT + 0.002)), PALE],
    [G.slab(S.roundRect(L(0.185), L(0.016), L(0.007), 0, L(0.134)), L(0.008), 0.15).translate(0, 0, L(FRONT + 0.002)), WHITE],
  ], 0.15, { roughness: 0.5 }));
}