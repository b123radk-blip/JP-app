// gold-ring: one plain polished gold torus band, outer diameter 0.01u, band thickness / depth 0.004u,
// in the x-y plane (round face toward +z), centred on the origin. No gems, no decorations.
// The single band is built as eight 45-degree arcs in tints of the same gold, stepping light -> base ->
// dark -> mid around the circle, so the polished metal reads with light and shade in the flat colour
// check instead of one flat bucket; still one plain gold colour family all round.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';

export default function build(u, opts = {}) {
  const arc = new THREE.TorusGeometry(0.003 * u, 0.002 * u, 10, 8, Math.PI / 4);
  const tints = [0xf3d878, 0xe6c95e, 0xd4af37, 0xc19f2f, 0x8f6f1c, 0x9c7d22, 0xdcc23a, 0xecd27a];
  const parts = tints.map((c, k) => [arc.clone().rotateZ(k * Math.PI / 4), c]);
  return solidProp(parts, 0.25, { roughness: 0.2, metalness: 0.85 });
}
