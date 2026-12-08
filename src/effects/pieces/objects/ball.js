// ball: a round playground ball (0.285 u cube): a white sphere resting on the origin, a red band round its widest
// part (a lathe following the sphere's surface, proud by 0.0025u so the seam shows), and a small dark valve disc
// flat on the very top. Read from any side: no front.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const R = 0.1425 * u, cy = R, WHITE = 0xf2f2f2, RED = 0xe0402c, VALVE = 0x4a4a4a;
  // the band: the sphere's surface at each height of the band (0.075 u tall, centred on the sphere's middle) plus
  // 0.0025 u, so its two rims stand out of the white and the seam where band meets sphere reads as a step
  const prof = [];
  for (let i = 0; i <= 6; i++) {
    const dy = -0.0375 * u + (0.075 * u * i) / 6;
    prof.push([Math.sqrt(R * R - dy * dy) + 0.0025 * u, cy + dy]);
  }
  const band = G.lathe(prof, 0, 0, 0, 0, 0, 0, 28);
  // the seam where the band meets the white: a thin dark ring just outside each rim (0.0375..0.0635 from the
  // middle, on the white), standing 0.006u out of the sphere so the line reads at the seat
  const seam = (s) => G.lathe([0, 1].map((k) => {
    const d = s * (0.0375 + 0.026 * k) * u;
    return [Math.sqrt(R * R - d * d) + 0.006 * u, cy + d];
  }), 0, 0, 0, 0, 0, 0, 28);
  // the valve: a disc 0.045 u across, 0.005 u thick, its rim seated into the sphere's crown so it cannot float
  const valve = G.cyl(0.0225 * u, 0.0225 * u, 0.005 * u, 0, 0.285 * u, 0, 0, 0, 0, 20);
  const group = new THREE.Group();
  const body = solidProp([[G.sphere(R, 0, cy, 0), WHITE]], 0.35, { roughness: 0.55 });
  body.name = 'ball';
  const mark = solidProp([[band, RED], [seam(0.0375), VALVE], [seam(-0.0375), VALVE], [valve, VALVE]], 0.45, { roughness: 0.5 });
  group.add(body, mark);
  return group;
}