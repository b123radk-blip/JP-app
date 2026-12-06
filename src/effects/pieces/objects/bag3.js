// bag3: a soft shoulder bag seen from the front (+z): rounded tan body (0.21 x 0.085 x 0.08 u) with a soft bulging front,
// darker flap over the top half with one gold button and a lighter stitch line, and ONE flat strap band attached at the
// two top corners that rises steeply into a tall teardrop loop (crown y 0.18, within +25% of the real 0.159 u height).
// Three draw calls: leather (body + bulge + strap), flap + stitch, button.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function bag3(u, opts = {}) {
  const L = (x) => x * u;
  const tan = 0xc08a4e, dark = 0x7c4a24, pale = 0xf3e2c4, gold = 0xf2c14e;
  // body: SOFT rounded slab, 0.21 wide, y 0..0.085, generously rounded corners (r 0.028) and fat bevel so the
  // edges read soft, never like a hard case's trim; a second panel bulges 0.006 out of its front like a filled pouch
  const body = G.slab(S.roundRect(L(0.21), L(0.085), L(0.028), 0, L(0.0425)), L(0.068), 0.32);
  const bulge = G.slab(S.roundRect(L(0.18), L(0.06), L(0.028), 0, L(0.036)), L(0.01), 0.45).translate(0, 0, L(0.035));
  // strap: ONE flat band (0.0085 wide, ~0.0026 thick: a round tube squashed in z) attached exactly at the two TOP
  // CORNERS (x +-0.1, y 0.085); it rises STEEPLY at the sides and curves over into a tall teardrop loop crowned at
  // y 0.18, so it reads as a long shoulder strap hanging up, not the low wide semicircle of a suitcase handle
  const strap = G.tube([[-0.1, 0.085], [-0.097, 0.125], [-0.082, 0.158], [-0.045, 0.176], [0, 0.18],
    [0.045, 0.176], [0.082, 0.158], [0.097, 0.125], [0.1, 0.085]].map(([x, y]) => [L(x), L(y)]), L(0.00425)).scale(1, 1, 0.3);
  // flap: darker rounded panel over the top half of the front, standing 0.004 out of the bulge
  const flap = G.slab(S.roundRect(L(0.185), L(0.038), L(0.011), 0, L(0.064)), L(0.006), 0.3).translate(0, 0, L(0.042));
  // stitch: a thin lighter tube along the flap's bottom and side edges, inset from its rim
  const stitch = G.tube([[-0.084, 0.076], [-0.084, 0.052], [0, 0.0505], [0.084, 0.052], [0.084, 0.076]].map(([x, y]) => [L(x), L(y), L(0.0455)]), L(0.0035));
  // button: one small gold disc in the middle of the flap
  const button = G.sphere(L(0.004), 0, L(0.064), L(0.0455), 1, 1, 0.55);
  return new THREE.Group().add(
    solidProp([[body, tan], [bulge, tan], [strap, dark]], 0.18, { roughness: 0.75 }),
    solidProp([[flap, dark], [stitch, pale]], 0.18, { roughness: 0.8 }),
    solidProp([[button, gold]], 0.3, { roughness: 0.25 })
  );
}