// handset: the receiver of an old telephone, standing on end: a fat round-backed grip with a round cup at each end, both
// cups facing +z (the ear and the mouth). Bright red, so a hand round the grip still leaves two red cups showing: the shape
// everyone draws for "on the phone", where a smartphone at an ear vanishes behind the hand. 1 draw call.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u) {
  const L = (x) => x * u, H = 0.12, r = 0.0125, RED = 0xd8342c, DARK = 0x2a2024, Q = Math.PI / 2;
  const parts = [];
  // the grip bows away from the face: short round pieces along an arc
  const at = (f) => [f * H, -0.006 - 0.016 * Math.sin(Math.PI * f)];
  for (let i = 0; i < 9; i++) {
    const [y0, z0] = at(0.1 + 0.8 * i / 9), [y1, z1] = at(0.1 + 0.8 * (i + 1) / 9), len = Math.hypot(y1 - y0, z1 - z0) * 1.25;
    parts.push([G.cyl(L(r), L(r), L(len), 0, 0, 0, 0, 0, 0, 14).rotateX(Math.atan2(z1 - z0, y1 - y0)).translate(0, L((y0 + y1) / 2), L((z0 + z1) / 2)), RED]);
  }
  for (const y of [0.02, H - 0.02]) {
    parts.push([G.cyl(L(0.021), L(0.017), L(0.026), 0, L(y), L(0.004), Q, 0, 0, 20), RED]);
    parts.push([G.cyl(L(0.0165), L(0.0165), L(0.002), 0, L(y), L(0.0176), Q, 0, 0, 20), DARK]);
  }
  return new THREE.Group().add(solidProp(parts));
}
