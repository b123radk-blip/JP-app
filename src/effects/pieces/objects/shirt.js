// shirt: a T-shirt laid flat and standing upright, front (+z) to the learner, hem resting on y = 0.
// One draw call: a blue T body with its two short sleeves splayed out and down (the silhouette a child knows: a
// wide top, narrow bottom), a round neck opening cut out of the top edge, a white stripe across the chest, navy
// cuff bands at the sleeve ends and a navy hem band (both faces).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const BLUE = 0x2f6fd6, WHITE = 0xf7f5ef, NAVY = 0x17356e;
  // the right half, top to bottom: the neck edge 0.045 on the shoulder line (0.371), the shoulder bend, the sleeve
  // splayed out to +-0.1325 with its cuff edge 0.30..0.196, the armpit back in at 0.085, the side seam to the hem.
  const right = [[0.045, 0.371], [0.09, 0.345], [0.1325, 0.3], [0.1325, 0.196], [0.085, 0.242], [0.085, 0]];
  const neck = [];                                   // the round neck opening: 0.09 wide, dipped 0.058 into the top
  for (let i = 6; i >= 1; i--) {
    const a = (i * Math.PI) / 7;
    neck.push([0.045 * Math.cos(a), 0.371 - 0.058 * Math.sin(a)]);
  }
  const pts = [
    ...right.slice().reverse().map(([x, y]) => [-x, y]),   // left side: hem up to the left neck edge
    ...neck,                                              // across the neck opening, left to right
    ...right,                                              // right side: neck edge down to the hem
  ];
  const body = G.slab(S.poly(pts.map(([x, y]) => [L(x), L(y)]), L(0.006)), L(0.019), 0.2);
  // details sit proud of the front face, then mirror to the back
  const zf = L(0.011);
  const stripe = G.slab(S.roundRect(L(0.168), L(0.034), L(0.012), 0, L(0.173)), L(0.005), 0.25).translate(0, 0, zf);
  const hem = G.slab(S.roundRect(L(0.168), L(0.028), L(0.009), 0, L(0.019)), L(0.005), 0.25).translate(0, 0, zf);
  // a cuff band across the last 0.016 of each sleeve, hugging its top edge, its cuff edge and its underside, so the
  // sleeve itself still reads blue
  const cuff = (s) => G.slab(S.poly([[s * 0.1195, 0.2977], [s * 0.1325, 0.3], [s * 0.1325, 0.196], [s * 0.1195, 0.201]]
    .map(([x, y]) => [L(x), L(y)]), L(0.004)), L(0.005), 0.25).translate(0, 0, zf);
  const det = [[stripe, WHITE], [hem, NAVY], [cuff(1), NAVY], [cuff(-1), NAVY]];
  return solidProp([[body, BLUE], ...P.mirror(det, 'z')]);
}