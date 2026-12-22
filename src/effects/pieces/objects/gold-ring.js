// gold-ring: one plain polished gold torus band, outer diameter 0.01u, band thickness / depth 0.004u,
// in the x-y plane (round face toward +z), centred on the origin. No gems, no decorations.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  return solidProp([[G.torus(0.003 * u, 0.002 * u, Math.PI * 2, 0, 0, 0), 0xd4af37]], 0.25, { roughness: 0.2, metalness: 0.85 });
}
