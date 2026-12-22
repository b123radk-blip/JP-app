// school-bag: a child's tall rectangular blue satchel seen from the front (+z), resting on y = 0.
// One draw call: blue body, darker flap across the top third of the front, lighter front pocket centred low.
// No wheels, no top handles.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const BLUE = 0x2a6fd6, DARK = 0x163a7a, LIGHT = 0x8fc0f5;
  return solidProp([
    [G.box(L(0.18), L(0.22), L(0.07), 0, L(0.11), 0), BLUE],
    // flap: full width, 0.06 high, top third of the front (y 0.16..0.22), standing proud of the face
    [G.slab(S.roundRect(L(0.18), L(0.06), L(0.006), 0, L(0.19)), L(0.008), 0.25).translate(0, 0, L(0.035)), DARK],
    // front pocket: 0.10 x 0.08, centred on the lower front (y 0.015..0.095)
    [G.slab(S.roundRect(L(0.10), L(0.08), L(0.008), 0, L(0.055)), L(0.008), 0.25).translate(0, 0, L(0.035)), LIGHT],
  ], 0.05, { roughness: 0.85 });
}
