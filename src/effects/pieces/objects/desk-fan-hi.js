// desk-fan-hi: an electric desk fan standing on a table, blades facing the viewer (+z) (object task 159)
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  const W = 0.185 * u, H = 0.239 * u, D = 0.133 * u;   // real 0.35 x 0.45 x 0.25 m: length x height x depth
  const white = 0xf2f2f2, grey = 0x8c8c8c, blue = 0x7fb8e0;
  const cy = 0.7 * H;                                   // the cage is centred at 0.7 of the height
  const tube = 0.007 * u, R = 0.5 * W - tube;           // the grey ring is 1.0 of the length across
  // the base: a flat white disc 0.7 of the length across, 0.06 of the height thick, resting on y = 0
  const base = G.cyl(0.35 * W, 0.35 * W, 0.06 * H, 0, 0.03 * H, 0, 0, 0, 0, 24);
  // the stand: a thin white rod from the base's middle up to 0.55 of the height
  const stand = G.cyl(0.03 * W, 0.03 * W, 0.55 * H, 0, 0.275 * H, 0, 0, 0, 0, 12);
  // six thin grey spokes across the cage front, from the hub to the ring, like the spokes of a wheel
  const spokes = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, r0 = 0.012 * u, r1 = R + 0.002 * u, len = r1 - r0, rm = (r0 + r1) / 2;
    spokes.push(G.cyl(0.0045 * u, 0.0045 * u, len, Math.cos(a) * rm, cy + Math.sin(a) * rm, 0.005 * u, 0, 0, a - Math.PI / 2, 8));
  }
  // the white disc hub at the cage's middle and the white box motor behind it (toward -z)
  const hub = G.cyl(0.02 * u, 0.02 * u, 0.014 * u, 0, cy, 0.005 * u, Math.PI / 2, 0, 0, 16);
  const motor = G.box(0.25 * W, 0.25 * W, 0.032 * u, 0, cy, -0.018 * u);
  // three light blue flat blades (slab ellipses) 120 degrees apart: long and thin, reaching from the hub toward
  // the ring like a real fan's blades, each tilted along its radius so it reads as a blade, not a petal
  const blades = [];
  for (let i = 0; i < 3; i++) {
    const e = new THREE.Shape();
    e.ellipse(0.17 * W, 0, 0.14 * W, 0.055 * W, 0, Math.PI * 2, false, 0.5);    // long radially, thin, swept ~29°
    blades.push(G.slab(e, 0.006 * u, 0.3, { curveSegments: 10 }).rotateZ((i / 3) * Math.PI * 2).translate(0, cy, 0));
  }
  return solidProp([[base, white], [stand, white], [hub, white], [motor, white],
    [G.torus(R, tube, Math.PI * 2, 0, cy, 0), grey], ...spokes.map((g) => [g, grey]), ...blades.map((g) => [g, blue])]);
}