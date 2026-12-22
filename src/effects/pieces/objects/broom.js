// broom: straw broom seen from the side (+z), bristles flat on y=0, handle leaning 40 deg from vertical toward +x.
// Fits the 0.159 x 0.4 x 0.048 box: the handle runs corner to corner (its top reaches the box's top-right corner,
// its foot the bottom-left), the fan is as wide as the box. 3 meshes: handle, bristles, red band.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const BROWN = 0x8a5a2b, STRAW = 0xe8c832, STRAW_D = 0xc9a227, RED = 0xd0362c;
  const group = new THREE.Group();
  // handle: its own y along its length, foot at (-0.0875, 0.08), top at (0.0875, 0.289): run 0.175, rise 0.209 -> 40 deg
  const len = Math.hypot(0.165, 0.209) * u;
  const handle = solidProp([[G.cyl(0.018 * u, 0.018 * u, len, 0, 0.19 * u, 0, 0, 0, -40 * Math.PI / 180, 14), BROWN]], 0.35, { roughness: 0.85 });
  handle.name = 'handle';
  // bristles: flat fan, 0.159 wide, 0.09 tall, bottom on the floor, top gathered at the handle foot; straw lines fan out on both faces
  const fan = S.poly([[-0.09 * u, 0.09 * u], [-0.05 * u, 0.09 * u], [0.05 * u, 0], [-0.09 * u, 0]], 0.01 * u);
  const parts = [[G.slab(fan, 0.044 * u, 0.2), STRAW]];
  for (const z of [0.024, -0.024]) for (let i = 0; i < 5; i++) {
    const bx = -0.09 + (0.14 * i) / 4;
    parts.push([G.poly([[-0.085 * u, 0.088 * u, z * u], [bx * u, 0.002 * u, z * u]], 0.0028 * u), STRAW_D]);
  }
  const bristles = solidProp(parts, 0.45, { roughness: 0.9 });
  bristles.name = 'bristles';
  // red binding band, 0.03 tall along the handle, wrapped round the top of the bristles
  const band = solidProp([[G.cyl(0.024 * u, 0.024 * u, 0.03 * u, -0.062 * u, 0.095 * u, 0, 0, 0, -40 * Math.PI / 180, 16), RED]], 0.4, { roughness: 0.7 });
  band.name = 'band';
  group.add(handle, bristles, band);
  return new THREE.Group().add(group);
}
