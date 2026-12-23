// ああ: the new empty room: the chair that comes as a puzzle, the hanging lamp, screws, boards and the empty carton.
import * as THREE from 'three';
import { still, ball, lathe, tube } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';

// a chair 0.24 wide, seat at 0.19, back to 0.44; its origin is its middle (0.22 up) so it can be turned about it
export function chair(u) {
  const g = new THREE.Group(); g.name = 'chair';
  const geos = [rbox(0.25, 0.032, 0.23, 0.01).translate(0, -0.046, 0)];
  for (const x of [-0.102, 0.102]) {
    geos.push(rbox(0.032, 0.19, 0.032, 0.008).translate(x, -0.125, 0.09), rbox(0.034, 0.44, 0.032, 0.008).translate(x, 0, -0.095));
    geos.push(rbox(0.018, 0.02, 0.17, 0.005).translate(x, -0.15, 0));
  }
  geos.push(rbox(0.23, 0.07, 0.024, 0.01).translate(0, 0.178, -0.095), rbox(0.19, 0.032, 0.018, 0.006).translate(0, 0.075, -0.095), rbox(0.19, 0.02, 0.018, 0.005).translate(0, -0.15, 0.09));
  g.add(solid(u, mat.wood(u, 0xc9853f), 'chair-wood', ...geos));
  const c = [];
  for (const x of [-0.125, 0.125]) c.push([x, -0.22, 0.106], [x, -0.22, -0.111], [x, 0.22, -0.111], [x, -0.03, 0.115], [x, -0.03, -0.115]);
  const q = new THREE.Vector3();
  // how far below its middle the chair reaches as it is turned now (in u)
  g.drop = () => -Math.min(...c.map((p) => q.set(...p).applyEuler(g.rotation).y));
  return g;
}
export function lamp(u) {                                            // origin: where the cord hangs from
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(still(u, [[G.cyl(0.004, 0.004, 0.2, 0, -0.1, 0), 0x1a1a1a], [lathe([[0.001, -0.19], [0.03, -0.195], [0.045, -0.215], [0.105, -0.27], [0.11, -0.285], [0.1, -0.28], [0.04, -0.23], [0.001, -0.22]]), 0x2f6a5a]], 'lamp-shade'));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03 * u, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffe9b0 })); bulb.position.y = -0.282 * u; bulb.name = 'bulb'; g.add(bulb);
  return g;
}
export function screws(u, floor) {
  const d = many([[G.cyl(0.0045, 0.0025, 0.038, 0, 0, 0, 0, 0, Math.PI / 2, 10), 0x40464e], [G.cyl(0.008, 0.008, 0.005, -0.021, 0, 0, 0, 0, Math.PI / 2, 14), 0x565c66]], 12, 0.15);
  d.name = 'screws';
  for (let i = 0; i < 12; i++) { const x = 0.3 + rand(i, 1) * 1.05, z = 0.04 + rand(i, 2) * 0.15; d.set(i, x * u, (floor(z) + 0.008) * u, z * u, 1, 0, rand(i, 3) * 6.3); }
  d.commit(); return d;
}
export function clutter(u) {                                          // an opened carton, two spare boards against the wall, a screwdriver
  return still(u, [[rbox(0.2, 0.14, 0.12, 0.008).translate(0, 0.07, 0), 0xb08a58], [rbox(0.19, 0.006, 0.07, 0.002).rotateX(-0.7).translate(0, 0.16, -0.085), 0xc29c68],
    [rbox(0.006, 0.07, 0.11, 0.002).rotateZ(0.8).translate(-0.125, 0.155, 0), 0xc29c68], [rbox(0.06, 0.004, 0.122, 0.001).translate(0, 0.141, 0), 0x8a6a40],
    [rbox(0.045, 0.4, 0.016, 0.006).rotateZ(-0.1).translate(0.14, 0.2, -0.05), 0xd09a58], [rbox(0.045, 0.34, 0.016, 0.006).rotateZ(-0.2).translate(0.19, 0.17, -0.03), 0xd09a58]], 'clutter', { glow: 0.15 });
}
export function finger(u, skin) { return still(u, [[new THREE.CapsuleGeometry(0.014, 0.05, 6, 14), skin]], 'finger'); }
export { ball, tube };
