// coat2: a coat hanging by its collar loop, seen from the front (front toward +z), resting on y = 0 (task 087).
// Three draw calls: back (the dark silhouette that fills every seam and edges the outline), cloth (the red front panel and
// the two slightly darker sleeves, pulled 0.014u apart so the dark shows through as the armhole seam), details (a narrow
// cream turn-down collar and lapel V, four gold buttons on a dark front opening, two flapped pockets, cream cuffs and the
// loop the scene hangs the coat by).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const DARK = 0x2b2430, RED = 0xc4392b, RED2 = 0xa83024, CREAM = 0xf2e6cc, GOLD = 0xf5c542;
  // 1. back: the whole silhouette (collar top, shoulders sloping to rounded sleeve heads, sleeves down to the cuffs,
  // hem a little wider than the shoulders), dark, so every seam reads as a dark line
  const sil = S.poly([[0.07, 0.392], [0.14, 0.356], [0.166, 0.336], [0.178, 0.29], [0.178, 0.19], [0.172, 0.128],
    [0.15, 0.096], [0.146, 0.08], [0.144, 0.016], [0.142, 0], [-0.142, 0], [-0.144, 0.016], [-0.146, 0.08],
    [-0.15, 0.096], [-0.168, 0.104], [-0.178, 0.19], [-0.178, 0.29], [-0.166, 0.336], [-0.14, 0.356], [-0.07, 0.392]]
      .map(([x, y]) => [L(x), L(y)]), L(0.016), 0.16, { curveSegments: 3 });
  const back = solidProp([[G.slab(sil, L(0.062), 0.16), DARK]], 0.4, { roughness: 0.9 });
  // 2. cloth: the front panel (collar down to the hem, the armhole seam slanting in to the armpit) and the two sleeves
  const panel = S.poly([[0.066, 0.386], [0.132, 0.35], [0.112, 0.288], [0.116, 0.15], [0.136, 0.022], [0.134, 0.008],
    [-0.134, 0.008], [-0.136, 0.022], [-0.116, 0.15], [-0.112, 0.288], [-0.132, 0.35], [-0.066, 0.386]]
      .map(([x, y]) => [L(x), L(y)]), L(0.01), 0.14, { curveSegments: 3 });
  const sleeve = S.poly([[0.15, 0.35], [0.164, 0.334], [0.172, 0.29], [0.172, 0.19], [0.168, 0.104], [0.15, 0.096],
    [0.128, 0.104], [0.128, 0.2], [0.126, 0.286]].map(([x, y]) => [L(x), L(y)]), L(0.01), 0.14, { curveSegments: 3 });
  const cloth = solidProp([
    [G.slab(panel, L(0.046), 0.14).translate(0, 0, L(0.018)), RED],
    ...P.mirror([[G.slab(sleeve, L(0.046), 0.14).translate(0, 0, L(0.018)), RED2]], 'x'),
  ], 0.4, { roughness: 0.85 });
  // 3. details: the collar and its narrow lapel V, four gold buttons on a dark front opening, two flapped pockets, cream
  // cuffs and the loop the scene hangs the coat by
  const lapel = S.poly([[-0.068, 0.384], [-0.032, 0.384], [0, 0.252], [-0.006, 0.238], [-0.022, 0.252]]
    .map(([x, y]) => [L(x), L(y)]), L(0.005));
  const DS = (shape, z = 0.042, bevel = 0.16) => G.slab(shape, L(0.016), bevel, { curveSegments: 3, bevelSegments: 1 }).translate(0, 0, L(z));
  const det = solidProp([
    [DS(S.roundRect(L(0.134), L(0.036), L(0.012), 0, L(0.374)), 0.04, 0.18), CREAM],
    ...P.mirror([[DS(lapel, 0.042, 0.15), CREAM]], 'x'),
    [DS(S.roundRect(L(0.015), L(0.36), L(0.006), 0, L(0.19)), 0.042, 0.15), DARK],
    ...P.row(4, [0, L(0.286), L(0.046)], [0, L(0.104), L(0.046)], (x, y, z) => [G.cyl(L(0.019), L(0.019), L(0.014), x, y, z, Math.PI / 2, 0, 0, 10), GOLD]),
    ...P.mirror([
      [DS(S.roundRect(L(0.078), L(0.05), L(0.01), L(0.072), L(0.176))), RED2],
      [DS(S.roundRect(L(0.084), L(0.022), L(0.008), L(0.072), L(0.206)), 0.044, 0.2), DARK],
      [DS(S.roundRect(L(0.044), L(0.026), L(0.008), L(0.149), L(0.112))), CREAM],
    ], 'x'),
    [G.torus(L(0.022), L(0.0068)).translate(0, L(0.432), 0), DARK],
  ], 0.45, { roughness: 0.8 });
  const g = new THREE.Group();
  g.add(back, cloth, det);
  return g;
}