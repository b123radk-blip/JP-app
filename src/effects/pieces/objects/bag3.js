// bag3: a soft shoulder bag seen from the front (+z): rounded tan body (0.21 x 0.085 x 0.08 u), front bulging 0.006 u,
// darker flap over the top half with one gold button and a lighter stitch line, one flat strap band arching from the
// top corners to y 0.155. Three draw calls: leather (body + bulge + strap), flap + stitch, button.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function bag3(u, opts = {}) {
  const L = (x) => x * u;
  const tan = 0xc08a4e, dark = 0x7c4a24, pale = 0xf3e2c4, gold = 0xf2c14e;
  // body: soft rounded slab, 0.21 wide, y 0..0.085, corner radius 0.02; a second panel bulges 0.006 out of its front
  const body = G.slab(S.roundRect(L(0.21), L(0.085), L(0.02), 0, L(0.0425)), L(0.074), 0.25);
  const bulge = G.slab(S.roundRect(L(0.19), L(0.07), L(0.026), 0, L(0.0425)), L(0.01), 0.35).translate(0, 0, L(0.038));
  // strap: ONE flat band (0.0085 wide, 0.003 thick: a round tube squashed in z), ends tucked into the top corners,
  // one smooth arch to y 0.155 in the middle, empty space under it
  const strap = G.tube([[-0.092, 0.078], [-0.052, 0.133], [0, 0.155], [0.052, 0.133], [0.092, 0.078]].map(([x, y]) => [L(x), L(y)]), L(0.00425)).scale(1, 1, 0.35);
  // flap: darker rounded panel over the top half of the front, standing 0.004 out of the bulge
  const flap = G.slab(S.roundRect(L(0.196), L(0.038), L(0.011), 0, L(0.064)), L(0.006), 0.3).translate(0, 0, L(0.044));
  // stitch: a thin lighter tube along the flap's bottom and side edges, inset from its rim
  const stitch = G.tube([[-0.089, 0.076], [-0.089, 0.052], [0, 0.0505], [0.089, 0.052], [0.089, 0.076]].map(([x, y]) => [L(x), L(y), L(0.0475)]), L(0.0035));
  // button: one small gold disc in the middle of the flap
  const button = G.sphere(L(0.004), 0, L(0.064), L(0.0465), 1, 1, 0.55);
  return new THREE.Group().add(
    solidProp([[body, tan], [bulge, tan], [strap, dark]], 0.18, { roughness: 0.75 }),
    solidProp([[flap, dark], [stitch, pale]], 0.18, { roughness: 0.8 }),
    solidProp([[button, gold]], 0.3, { roughness: 0.25 })
  );
}