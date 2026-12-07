// desk-lamp: a desk lamp at its real size (about 0.136 x 0.234 x 0.092 u), seen from the side, the shade pointing
// down-forward toward +x: a flat dark round base, a slim lower arm rising from it and a joint ball, then the upper
// arm leaning forward to the cone shade (a lathe, wide red mouth down-forward), with a pale bulb just showing in the
// mouth. Two draw calls: the whole lamp in one, the glowing bulb in another.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, DARK = 0x2b2e35, JOINT = 0x6d737d, STEEL = 0xc3c9d1, RED = 0xe0452c, BULB = 0xfff2cc;
  // base: a flat heavy disc (r 0.046, 0.6 of the length across), a little wider at the bottom; the arm rises from it
  // at x = -0.024 so the shade reaches the +x end
  const base = G.cyl(L(0.044), L(0.047), L(0.016), L(-0.023), L(0.008), 0, 0, 0, 0, 26);
  // arm in two straight pieces with a joint: the slim lower one almost upright (4 deg back), the upper one 25 deg
  // forward, ending at the shade's narrow end (0.004, 0.226)
  const low = G.cyl(L(0.0088), L(0.0088), L(0.1441), L(-0.0265), L(0.078), 0, 0, 0, 0.0417, 14);
  const high = G.cyl(L(0.0082), L(0.0082), L(0.0837), L(-0.013), L(0.188), 0, 0, 0, -0.4318, 14);
  const hinge = G.sphere(L(0.0155), L(-0.030), L(0.150), 0);
  // cone shade: a lathe about its own axis, 34 deg from vertical so the wide mouth (r 0.034) faces down-forward; the
  // mouth sits at (0.0387, 0.1746), the closed top cap at y 0.233
  const shade = G.lathe([[0.0340, 0], [0.0336, 0.005], [0.0270, 0.020], [0.0170, 0.043], [0.0115, 0.056],
    [0.0105, 0.062], [0.0078, 0.068], [0, 0.070]].map(([r, h]) => [L(r), L(h)]), L(0.0387), L(0.1746), 0, 0, 0, 0.5934, 26);
  const body = solidProp([[base, DARK], [low, STEEL], [high, STEEL], [hinge, JOINT], [shade, RED]], 0.3, { roughness: 0.3 });
  body.name = 'desk-lamp';
  // the bulb: a pale sphere pushed just out of the mouth, glowing
  const bulb = solidProp([[G.sphere(L(0.017), L(0.0426), L(0.1688), 0)]], 0.9, { roughness: 0.35 });
  return new THREE.Group().add(body, bulb);
}