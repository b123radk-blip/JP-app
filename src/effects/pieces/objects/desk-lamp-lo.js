// desk-lamp-lo: a desk lamp at its real size (about 0.126 x 0.234 x 0.086 u), seen from the side, the shade pointing
// down-forward toward +x: a flat dark round base (0.08 u across, about 0.6 of the length), a slim lower arm leaning
// 5 deg back from it to a grey joint ball at half the height, an upper arm leaning 18 deg forward to a cone shade
// (a lathe: mouth r 0.043, 0.052 deep), the wide mouth tilted 40 deg past vertical so it faces down-forward, bright
// red, with a pale bulb just showing in the wide end. Two draw calls: the whole lamp in one, the glowing bulb in another.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, DARK = 0x2b2e35, JOINT = 0x6d737d, STEEL = 0xc3c9d1, RED = 0xe0452c, BULB = 0xfff2cc;
  const TILT = 0.698;                                     // 40 deg from vertical, the mouth facing down-forward (+x)
  // base: a flat heavy disc, r 0.038 top / 0.040 bottom, 0.014 tall, centred x = -0.025 so the shade reaches the +x end
  const base = G.cyl(L(0.038), L(0.040), L(0.014), L(-0.025), L(0.007), 0, 0, 0, 0, 26);
  // arm in two straight pieces with a joint: the lower one rises from the base to the ball at (-0.040, 0.120)
  // (leaning 5 deg back), the upper one leans 18 deg forward to the shade's narrow cap at (-0.005, 0.228)
  const low = G.cyl(L(0.0080), L(0.0080), L(0.1070), L(-0.0350), L(0.067), 0, 0, 0, 0.094, 14);
  const high = G.cyl(L(0.0075), L(0.0075), L(0.1140), L(-0.0225), L(0.174), 0, 0, 0, -0.313, 14);
  const hinge = G.sphere(L(0.0150), L(-0.040), L(0.120), 0);
  // cone shade: a lathe about its own axis, mouth r 0.043 at the bottom easing to a cap r 0.012 / r 0 at h 0.052,
  // tilted 40 deg from vertical; the mouth centre sits at (0.0285, 0.188) so the cap meets the upper arm's end
  const shade = G.lathe([[0.0430, 0], [0.0400, 0.006], [0.0340, 0.016], [0.0270, 0.027],
    [0.0200, 0.037], [0.0150, 0.045], [0.0120, 0.0495], [0, 0.052]].map(([r, h]) => [L(r), L(h)]),
    L(0.0285), L(0.188), 0, 0, 0, TILT, 26);
  const body = solidProp([[base, DARK], [low, STEEL], [high, STEEL], [hinge, JOINT], [shade, RED]], 0.3, { roughness: 0.3 });
  body.name = 'desk-lamp-lo';
  // the bulb: a pale sphere in the mouth, pushed 0.012u out along the shade's axis so it just shows in the wide end
  const bulb = solidProp([[G.sphere(L(0.017), L(0.0365), L(0.1795), 0)]], 0.9, { roughness: 0.35 });
  return new THREE.Group().add(body, bulb);
}