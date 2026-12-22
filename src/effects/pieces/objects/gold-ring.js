// gold-ring: one plain polished gold band, outer diameter 0.01u, depth 0.004u,
// in the x-y plane (round face toward +z), centred on the origin. No gems, no decorations.
// The cross-section is elliptical: thin across the band (0.0024u) but full 0.004u deep,
// so the hole is over half the diameter -- a finger ring, not a fat donut or bangle.
// Eight 45-degree arcs in a smooth light -> dark -> light gold gradient, so the polished
// metal reads with light and shade in the flat colour check instead of one flat bucket;
// still one plain gold colour family all round, even thickness all round the circle.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';

export default function build(u, opts = {}) {
  // Base torus R 0.0063333u, tube 0.002u, squashed 0.6 in x/y: outer radius 0.005u,
  // inner radius 0.0026u, z half-depth 0.002u.
  const arc = new THREE.TorusGeometry(0.0063333 * u, 0.002 * u, 12, 8, Math.PI / 4);
  const tints = [0xeed26a, 0xe2c45f, 0xc4a344, 0xa68229, 0x9a741d, 0xa68229, 0xc4a344, 0xe2c45f];
  const parts = tints.map((c, k) => [arc.clone().rotateZ(k * Math.PI / 4).scale(0.6, 0.6, 1), c]);
  return solidProp(parts, 0.25, { roughness: 0.2, metalness: 0.85 });
}
