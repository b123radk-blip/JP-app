// desk-lamp: a desk lamp at its real size (about 0.139 x 0.235 x 0.090 u), seen from the side, the shade pointing
// down-forward toward +x: a flat dark round base, a lower arm rising from it and a short hinge ball, then the upper
// arm leaning forward to the cone shade (a lathe, wide red mouth down-forward), with a pale bulb just showing in the
// mouth. Two draw calls: the whole lamp in one, the glowing bulb in another.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, DARK = 0x2b2e35, JOINT = 0x6d737d, STEEL = 0xc3c9d1, RED = 0xe0452c, BULB = 0xfff2cc;
  // base: a flat heavy disc (r 0.045, 0.6 of the length across), a little wider at the bottom; the arm rises from it
  // at x = -0.024 so the shade reaches the +x end
  const base = G.cyl(L(0.043), L(0.046), L(0.016), L(-0.024), L(0.008), 0, 0, 0, 0, 26);
  // arm in two straight pieces with a joint: the lower one almost upright (leaning 3 deg back), the upper one 28 deg
  // forward, ending at the shade's narrow end (0.010, 0.226)
  const low = G.cyl(L(0.0105), L(0.0105), L(0.1442), L(-0.0275), L(0.078), 0, 0, 0, 0.0486, 14);
  const high = G.cyl(L(0.0098), L(0.0098), L(0.0863), L(-0.0105), L(0.188), 0, 0, 0, -0.4955, 14);
  const hinge = G.sphere(L(0.0175), L(-0.031), L(0.150), 0);
  // cone shade: a lathe about its own axis, 30 deg from vertical so the wide mouth faces down-forward; the mouth
  // (r 0.030) sits at (0.041, 0.172), the closed top cap at y 0.234
  const shade = G.lathe([[0.0300, 0], [0.0296, 0.005], [0.0240, 0.020], [0.0150, 0.043], [0.0105, 0.058],
    [0.0100, 0.066], [0.0075, 0.0705], [0, 0.0715]].map(([r, h]) => [L(r), L(h)]), L(0.041), L(0.1723), 0, 0, 0, 0.5236, 26);
  const body = solidProp([[base, DARK], [low, STEEL], [high, STEEL], [hinge, JOINT], [shade, RED]], 0.3, { roughness: 0.3 });
  body.name = 'desk-lamp';
  // the bulb: a pale sphere pushed just out of the mouth, glowing
  const bulb = solidProp([[G.sphere(L(0.016), L(0.044), L(0.1671), 0)], ], 0.9, { roughness: 0.35 });
  return new THREE.Group().add(body, bulb);
}