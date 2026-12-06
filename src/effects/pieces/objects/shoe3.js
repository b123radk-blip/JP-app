// shoe3: lace-up shoe, toe at +x, outer side at +z. Sole + heel block dark, brown upper, cream toe cap, dark opening
// with padded rim, white criss-cross laces over the instep. One merged mesh.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const DARK = 0x26221f, BROWN = 0x8a5a34, CREAM = 0xe9dcc4, INK = 0x141210, TAN = 0xc7a06a, WHITE = 0xfaf6ee;
  // sole: flat bottom, top line rising toward the heel (a wedge), slight toe lift at the front
  const sole = G.slab(S.poly([[L(-0.17), 0], [L(0.155), 0], [L(0.17), L(0.016)], [L(0.15), L(0.032)], [L(0.02), L(0.036)], [L(-0.17), L(0.052)]], L(0.008)), L(0.125), 0.15);
  // upper: low rounded toe, top line sloping up to an ankle collar at the back, dipping at the throat
  const upper = G.slab(S.poly([[L(-0.155), L(0.02)], [L(-0.17), L(0.07)], [L(-0.155), L(0.125)], [L(-0.122), L(0.146)], [L(-0.092), L(0.13)], [L(-0.04), L(0.112)], [L(0.03), L(0.096)], [L(0.1), L(0.078)], [L(0.15), L(0.052)], [L(0.165), L(0.034)], [L(0.158), L(0.02)]], L(0.012)), L(0.11), 0.2);
  // toe cap: cream, wraps the front, a shade wider than the upper so it shows on both sides
  const cap = G.slab(S.poly([[L(0.085), L(0.02)], [L(0.085), L(0.078)], [L(0.13), L(0.076)], [L(0.168), L(0.042)], [L(0.166), L(0.02)]], L(0.012)), L(0.12), 0.2);
  // opening: dark squashed dome on the top back, padded tan rim around it
  const hole = G.sphere(L(0.03), L(-0.103), L(0.124), 0, 1.45, 0.45, 0.8);
  const rim = G.torus(L(0.038), L(0.0085)).rotateX(Math.PI / 2).translate(L(-0.103), L(0.129), 0);
  // laces: white criss-cross over the instep, dark eyelets at the sides
  const laces = P.laces([[L(-0.048), L(0.112)], [L(0.002), L(0.098)], [L(0.052), L(0.086)], [L(0.095), L(0.075)]], L(0.052), L(0.009), { color: WHITE, eyelet: INK });
  return solidProp([[sole, DARK], [upper, BROWN], [cap, CREAM], [hole, INK], [rim, TAN], ...laces], 0.42, { roughness: 0.8 });
}