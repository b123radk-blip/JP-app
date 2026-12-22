// ring: one plain gold wedding ring, a smooth torus facing +z (flat circular face
// toward the viewer, hole through the middle front-to-back). Outer diameter 0.011u,
// band (tube) diameter 0.0021u, so the hole is 0.0089u = 0.81 of the outer diameter.
// Circular cross-section, one band only: no gem, no engraving, no second band.
// Origin at the bottom middle: centre at y = 0.0055u. Eight 45-degree arcs in a
// light -> dark -> light gold gradient, so the polished metal reads with light and
// shade in the flat colour check instead of one flat bucket; one draw call.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';

export default function build(u, opts = {}) {
  const arc = new THREE.TorusGeometry(0.00445 * u, 0.00105 * u, 12, 40, Math.PI / 4);
  const tints = [0xeed26a, 0xe2c45f, 0xc4a344, 0xa68229, 0x9a741d, 0xa68229, 0xc4a344, 0xe2c45f];
  const parts = tints.map((c, k) => [arc.clone().rotateZ(k * Math.PI / 4).translate(0, 0.0055 * u, 0), c]);
  return solidProp(parts, 0.25, { roughness: 0.2, metalness: 0.85 });
}
