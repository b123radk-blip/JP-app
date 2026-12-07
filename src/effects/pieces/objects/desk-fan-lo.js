// desk-fan-lo: an electric desk fan standing on a table, blades facing +z. One mesh: white base + stand + hub + motor,
// grey cage ring + 6 spoke rods, three light-blue slab-ellipse blades 120 degrees apart inside the cage.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const L = 0.185, H = 0.239, D = 0.133;           // real size of the whole object in u
const WHITE = 0xf2f2f2, GREY = 0x8c8c8c, BLUE = 0x7fb8e0;
const CY = 0.7 * H, R = 0.5 * L * 0.95;          // cage centre height, cage radius (0.95 keeps the top inside 0.239)
const ellipse = (rx, ry) => { const s = new THREE.Shape(); s.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0); return s; };

export default function build(u, opts = {}) {
  const parts = [];
  // base: flat white disc, 0.7 of the length across, 0.06 of the height thick
  parts.push([G.cyl(0.35 * L * u, 0.37 * L * u, 0.06 * H * u, 0, 0.03 * H * u, 0, 0, 0, 0, 24), WHITE]);
  // stand: white rod from the base up to 0.55 of the height
  parts.push([G.cyl(0.012 * u, 0.016 * u, 0.55 * H * u, 0, 0.275 * H * u, -0.02 * u, 0, 0, 0, 10), WHITE]);
  // cage: grey torus facing +z at 0.7 of the height, with 6 thin grey rods like wheel spokes across its front
  parts.push([G.torus(R * u, 0.006 * u, Math.PI * 2, 0, CY * u, 0.02 * u), GREY]);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 6 + Math.PI / 12;    // 6 rods through the hub = 12 half-spokes, offset so none is vertical-only
    parts.push([G.cyl(0.0028 * u, 0.0028 * u, 2 * R * u, 0, CY * u, 0.02 * u, 0, 0, a + Math.PI / 2, 6), GREY]);
  }
  // blades: three flat light-blue ellipse slabs 120 degrees apart inside the cage, around a white hub disc
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    const blade = G.slab(ellipse(0.26 * L * u, 0.13 * L * u), 0.006 * u, 0.2, { curveSegments: 10 })
      .translate(0.20 * L * u, 0, 0).rotateZ(a).translate(0, CY * u, 0.02 * u);
    parts.push([blade, BLUE]);
  }
  parts.push([G.cyl(0.05 * L * u, 0.05 * L * u, 0.02 * u, 0, CY * u, 0.03 * u, Math.PI / 2, 0, 0, 16), WHITE]);
  // motor: white box behind the hub (toward -z)
  parts.push([G.box(0.17 * L * u, 0.17 * L * u, 0.42 * D * u, 0, CY * u, -0.16 * D * u), WHITE]);
  return solidProp(parts);
}