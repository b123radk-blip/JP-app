// bus: a city bus seen from the side, front at +x, side to the learner at +z, resting on y = 0.
// Three draw calls: body (long red slab, rounded corners, cream roof band on top), glass & trim (four pale windows,
// windscreen, rear window, glass door with dark divider, yellow destination sign, dark bumpers, lights),
// running gear (two dark tyres with grey hubs).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function bus(u, opts = {}) {
  const L = (x) => x * u;
  // rounded rectangle outline at x, y with size w, h and corner radius r
  const rr = (x, y, w, h, r) => {
    const s = new THREE.Shape();
    s.moveTo(L(x + r), L(y));
    s.lineTo(L(x + w - r), L(y)); s.quadraticCurveTo(L(x + w), L(y), L(x + w), L(y + r));
    s.lineTo(L(x + w), L(y + h - r)); s.quadraticCurveTo(L(x + w), L(y + h), L(x + w - r), L(y + h));
    s.lineTo(L(x + r), L(y + h)); s.quadraticCurveTo(L(x), L(y + h), L(x), L(y + h - r));
    s.lineTo(L(x), L(y + r)); s.quadraticCurveTo(L(x), L(y), L(x + r), L(y));
    return s;
  };
  // body: long side profile, near-vertical front, rounded roof and rear corners, bottom skirt line at y 0.04
  const s = new THREE.Shape();
  s.moveTo(L(-0.30), L(0.04)); s.lineTo(L(0.345), L(0.04));
  s.quadraticCurveTo(L(0.375), L(0.045), L(0.375), L(0.11));
  s.lineTo(L(0.375), L(0.27));
  s.quadraticCurveTo(L(0.375), L(0.33), L(0.315), L(0.33));
  s.lineTo(L(-0.29), L(0.33));
  s.quadraticCurveTo(L(-0.365), L(0.33), L(-0.365), L(0.26));
  s.lineTo(L(-0.365), L(0.10));
  s.quadraticCurveTo(L(-0.365), L(0.04), L(-0.30), L(0.04));
  const body = G.slab(s, L(0.23), 0.2);
  // glass on the learner's side: door near the front, then four big windows
  const win = (x) => G.slab(rr(x, 0.19, 0.10, 0.095, 0.012), L(0.014), 0.3).translate(0, 0, L(0.117));
  const glass = [
    win(0.025), win(-0.085), win(-0.195), win(-0.305),
    G.slab(rr(0.12, 0.075, 0.11, 0.21, 0.015), L(0.014), 0.3).translate(0, 0, L(0.117)),   // door glass, tall
    G.box(L(0.012), L(0.205), L(0.012), L(0.175), L(0.1775), L(0.121), 0),                   // door divider
    G.box(L(0.014), L(0.13), L(0.19), L(0.373), L(0.22), 0, 0),                               // windscreen
    G.box(L(0.014), L(0.10), L(0.16), L(-0.366), L(0.215), 0, 0),                            // rear window
    G.box(L(0.15), L(0.03), L(0.012), L(0.25), L(0.2925), L(0.118), 0),                      // destination sign
    G.box(L(0.018), L(0.022), L(0.2), L(0.379), L(0.051), 0, 0),                              // front bumper
    G.box(L(0.016), L(0.022), L(0.195), L(-0.369), L(0.051), 0, 0),                           // rear bumper
    G.sphere(L(0.015), L(0.377), L(0.09), L(0.075)), G.sphere(L(0.015), L(0.377), L(0.09), L(-0.075)),   // headlights
    G.box(L(0.014), L(0.034), L(0.034), L(-0.369), L(0.10), L(0.085), 0),                      // tail lights
    G.box(L(0.014), L(0.034), L(0.034), L(-0.369), L(0.10), L(-0.085), 0),
  ];
  // running gear: tyres half under the body, sticking slightly past its sides, grey hubs on the outside
  const wheel = (x, s2) => [
    G.cyl(L(0.05), L(0.05), L(0.028), L(x), L(0.05), L(s2 * 0.124), Math.PI / 2, 0, 0, 20),
    G.cyl(L(0.028), L(0.028), L(0.032), L(x), L(0.05), L(s2 * 0.1315), Math.PI / 2, 0, 0, 14),
  ];
  return new THREE.Group().add(
    solidProp([[body, 0xcf4030]]),
    solidProp([[glass[0], 0xcfeaf7], [glass[1], 0xcfeaf7], [glass[2], 0xcfeaf7], [glass[3], 0xcfeaf7],
      [glass[4], 0xcfeaf7], [glass[5], 0x3a3d42], [glass[6], 0xcfeaf7], [glass[7], 0xcfeaf7],
      [glass[8], 0xffd95c], [glass[9], 0x3a3d42], [glass[10], 0x3a3d42],
      [glass[11], 0xfff3bd], [glass[12], 0xfff3bd], [glass[13], 0xff6a50], [glass[14], 0xff6a50]]),
    solidProp([[wheel(0.29, 1)[0], 0x1e1e22], [wheel(-0.26, 1)[0], 0x1e1e22],
      [wheel(0.29, -1)[0], 0x1e1e22], [wheel(-0.26, -1)[0], 0x1e1e22],
      [wheel(0.29, 1)[1], 0xa9aeb6], [wheel(-0.26, 1)[1], 0xa9aeb6],
      [wheel(0.29, -1)[1], 0xa9aeb6], [wheel(-0.26, -1)[1], 0xa9aeb6]])
  );
}