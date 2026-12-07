// desk-lamp: a desk lamp at its real size (about 0.134 x 0.226 x 0.094 u), seen from the side, the shade pointing
// down-forward toward +x: a flat dark round base, a slim lower arm rising from it and a grey joint ball, then the upper
// arm leaning forward to a WIDE SHALLOW cone shade (a lathe: mouth r 0.044, only 0.055 deep, so it reads as the shallow
// cone of a real lamp and not a tall party hat), the wide mouth 40 deg past vertical with a pale bulb showing in it.
// Two draw calls: the whole lamp in one, the glowing bulb in another.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, DARK = 0x2b2e35, JOINT = 0x6d737d, STEEL = 0xc3c9d1, RED = 0xe0452c, BULB = 0xfff2cc;
  const TILT = 0.698;                                     // 40 deg from vertical, the mouth facing down-forward (+x)
  // base: a flat heavy disc (r 0.044 top / 0.047 bottom, 0.6-0.7 of the length across), a little wider at the bottom;
  // the arm rises from it at x = -0.024 so the shade reaches the +x end
  const base = G.cyl(L(0.044), L(0.047), L(0.016), L(-0.023), L(0.008), 0, 0, 0, 0, 26);
  // arm in two straight pieces with a joint, the elbow clearly bent: the slim lower one leans 11 deg back from the
  // base to the joint at (-0.045, 0.118), the upper one 22 deg forward to the shade's narrow cap at (-0.003, 0.224)
  const low = G.cyl(L(0.0088), L(0.0088), L(0.1130), L(-0.0345), L(0.065), 0, 0, 0, 0.196, 14);
  const high = G.cyl(L(0.0082), L(0.0082), L(0.1145), L(-0.0240), L(0.171), 0, 0, 0, -0.377, 14);
  const hinge = G.sphere(L(0.0155), L(-0.045), L(0.118), 0);
  // cone shade: a lathe turned about its own axis, wide and shallow (mouth r 0.044, back cap r 0.008 at h 0.0545),
  // tilted 40 deg from vertical so the wide mouth faces down-forward; the mouth centre sits at (0.030, 0.178)
  const shade = G.lathe([[0.0440, 0], [0.0434, 0.005], [0.0380, 0.015], [0.0300, 0.027], [0.0230, 0.037],
    [0.0180, 0.045], [0.0145, 0.050], [0.0080, 0.0535], [0, 0.0545]].map(([r, h]) => [L(r), L(h)]),
    L(0.030), L(0.178), 0, 0, 0, TILT, 26);
  const body = solidProp([[base, DARK], [low, STEEL], [high, STEEL], [hinge, JOINT], [shade, RED]], 0.3, { roughness: 0.3 });
  body.name = 'desk-lamp';
  // the bulb: a pale sphere in the mouth, pushed 0.010u out along the shade's axis so it just shows in the wide end
  const bulb = solidProp([[G.sphere(L(0.020), L(0.0364), L(0.1703), 0)]], 0.9, { roughness: 0.35 });
  return new THREE.Group().add(body, bulb);
}