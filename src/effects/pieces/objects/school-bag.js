// school-bag: a child's tall rectangular blue satchel seen from the front (+z), resting on y = 0.
// One draw call: soft rounded blue body, darker flap across the top third of the front with two
// straps hanging from it and gold buckles (the satchel closure, not a lunch-box lid), a lighter
// front pocket centred low with its own top flap and clasp, dark straps down both sides, and two
// shoulder straps on the back. No wheels, no handle on top.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const BLUE = 0x2a6fd6, DARK = 0x163a7a, STRAP = 0x0f2c5e, LIGHT = 0x8fc0f5, GOLD = 0xf2c230;
  const front = (depth, proud) => L(0.035) + (L(proud) - L(depth) / 2); // slab centre z so its face sits `proud` past the body face
  const parts = [
    // body: 0.18 x 0.22 x 0.07, softly rounded so it reads as a soft bag, not a tin box
    [G.slab(S.roundRect(L(0.18), L(0.22), L(0.015), 0, L(0.11)), L(0.07), 0.3), BLUE],
    // flap: full width, 0.06 high, top third of the front (y 0.16..0.22), standing proud of the face
    [G.slab(S.roundRect(L(0.18), L(0.06), L(0.006), 0, L(0.19)), L(0.01), 0.25).translate(0, 0, front(0.01, 0.0085)), DARK],
    // two straps hanging from the flap over the front, y 0.095..0.21
    [G.slab(S.roundRect(L(0.022), L(0.115), L(0.005), L(-0.055), L(0.1525)), L(0.008), 0.25).translate(0, 0, front(0.008, 0.0065)), STRAP],
    [G.slab(S.roundRect(L(0.022), L(0.115), L(0.005), L(0.055), L(0.1525)), L(0.008), 0.25).translate(0, 0, front(0.008, 0.0065)), STRAP],
    // gold buckles at the foot of each strap
    [G.box(L(0.028), L(0.02), L(0.004), L(-0.055), L(0.102), front(0.004, 0.0085)), GOLD],
    [G.box(L(0.028), L(0.02), L(0.004), L(0.055), L(0.102), front(0.004, 0.0085)), GOLD],
    // front pocket: 0.10 x 0.08, centred on the lower front (y 0.015..0.095)
    [G.slab(S.roundRect(L(0.10), L(0.08), L(0.008), 0, L(0.055)), L(0.012), 0.25).translate(0, 0, front(0.012, 0.0085)), LIGHT],
    // pocket top flap + clasp, so it reads as a pocket, not a painted panel
    [G.slab(S.roundRect(L(0.10), L(0.018), L(0.004), 0, L(0.092)), L(0.008), 0.25).translate(0, 0, front(0.008, 0.0085)), DARK],
    [G.box(L(0.016), L(0.014), L(0.004), 0, L(0.092), front(0.004, 0.0085)), GOLD],
    // side straps: dark bands down both flat sides, y 0.02..0.20
    [G.box(L(0.006), L(0.18), L(0.02), L(-0.091), L(0.11), 0), STRAP],
    [G.box(L(0.006), L(0.18), L(0.02), L(0.091), L(0.11), 0), STRAP],
    // back shoulder straps + cross bar (the back is a bag's harness, not a plain face)
    [G.slab(S.roundRect(L(0.024), L(0.16), L(0.006), L(-0.05), L(0.11)), L(0.01), 0.25).translate(0, 0, -front(0.01, 0.0085)), STRAP],
    [G.slab(S.roundRect(L(0.024), L(0.16), L(0.006), L(0.05), L(0.11)), L(0.01), 0.25).translate(0, 0, -front(0.01, 0.0085)), STRAP],
    [G.box(L(0.028), L(0.02), L(0.004), L(-0.05), L(0.045), -front(0.004, 0.0085)), GOLD],
    [G.box(L(0.028), L(0.02), L(0.004), L(0.05), L(0.045), -front(0.004, 0.0085)), GOLD],
  ];
  return solidProp(parts, 0.05, { roughness: 0.85 });
}
