// トイレ toilet (w1084810): a museum at night shows its finest exhibit, a spotless Japanese toilet on a round pedestal
// behind velvet ropes. Loop 9 s: lid opens with dignity 0.5-2.0, blue light 1.5, the arc of water rises 2.0, the water
// swirls round once 2.4-4.4, one sheet comes down 2.6-3.6 and folds into a triangle 3.8-4.6, shine held 4.6-7.0,
// then water, paper and lid go back 7.0-8.8.
import * as THREE from 'three';
import { acts, timeline, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, beam, shadow } from './scene-kit.js';
import { toilet, wall, floor, exhibit, paper, fountain, pool, starShape } from './q-museum-toilet-parts.js';
const LOOP = 9;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const CX = 0.76;
  const back = wall(u, 1.16, 0.98); back.position.copy(L(CX, 0.1, -0.42)); group.add(back);
  const hall = new THREE.Group(); hall.name = 'hall'; hall.position.copy(L(CX, 0.088, -0.02)); hall.rotation.x = 0.26; group.add(hall);
  hall.add(floor(u, 1.16, 0.7));
  const sh = shadow(u, { w: 0.52, d: 0.46 }); sh.position.set(-0.06 * u, 0.085 * u, -0.02 * u); hall.add(sh); sh.set(0.7, 0);
  const wc = toilet(u); wc.group.position.set(-0.08 * u, 0.082 * u, 0.0); wc.group.rotation.set(0.1, -0.62, 0); wc.group.scale.setScalar(1.16); hall.add(wc.group);
  const water = pool(u); water.mesh.position.set(0, 0.262 * u, 0.042 * u); wc.group.add(water.mesh);
  const arc = fountain(u, [-0.09, 0.3, 0.02], [0.085, 0.29, 0.1], 0.23); wc.group.add(arc.mesh);
  const halo = glow(u, { color: 0x2fa8ff, w: 0.55, h: 0.28 }); halo.position.set(0, 0.34 * u, 0.17 * u); wc.group.add(halo);
  const roll = paper(u); roll.group.position.set(0.375 * u, 0.082 * u, 0.12 * u); roll.group.rotation.y = 0.25; hall.add(roll.group);
  hall.add(exhibit(u, [[-0.49, -0.2], [-0.44, 0.27], [0.45, 0.27], [0.5, -0.2]]));
  // the spotlight from the ceiling
  const light = beam(u, { len: 1.0, r0: 0.05, r1: 0.34, color: 0xfff1d0 }); light.position.copy(L(CX - 0.05, 1.14, -0.08)); light.rotation.z = -Math.PI / 2; group.add(light);
  const lamp = glow(u, { color: 0xfff0c8, w: 0.3, h: 0.14 }); lamp.position.copy(L(CX - 0.05, 1.09, -0.1)); group.add(lamp);
  const drops = many([[new THREE.SphereGeometry(0.01 * u, 10, 8), 0xaee6ff]], 8, 0.7); drops.userData.flies = true; wc.group.add(drops);
  const stars = many([[G.slab(starShape(0.05), 0.004, 0.001).scale(u, u, u), 0xfff6d8]], 4, 0.9); stars.userData.flies = true; group.add(stars);
  const spots = [[CX - 0.22, 0.79, 3.9], [CX + 0.11, 0.64, 4.9], [CX - 0.3, 0.45, 5.9], [CX + 0.06, 0.82, 0.3]];
  const P = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { open: [0.5, 1.5, 'smooth'], lit: [1.4, 0.8], up: [2.0, 0.7, 'out'], down: [7.0, 0.6], swirl: [2.3, 2.3, 'smooth'], sheet: [2.6, 1.1, 'smooth'], fold: [3.8, 0.8, 'smooth'], roll: [7.2, 0.9, 'smooth'], unfold: [6.9, 0.5], shut: [7.45, 1.35, 'smooth'] });
    const open = T.open - T.shut, lit = Math.max(0, T.lit - between(v, 7.4, 8.4));
    wc.lid.rotation.x = -1.74 * open;
    water.set(T.swirl * 2, bump(v, 2.3, 2.4), lit);
    halo.set(0.7 * lit * (0.9 + 0.1 * Math.sin(v * 4)), v / LOOP);
    arc.set(T.up, T.down, v * 2.2);
    const run = T.up >= 1 && T.down < 0.7 ? 1 : 0;
    for (let i = 0; i < 8; i++) {
      const k = (v * 1.6 + i / 8) % 1, s = i < 5 ? 0.97 : 1;
      arc.curve.getPointAt(s, P);
      const a = i * 2.4, r = 0.045 * k * u;
      drops.set(i, P.x + Math.cos(a) * r, P.y + (0.05 * k * (1 - k)) * u * 2, P.z + Math.sin(a) * r, run * (1 - k) * 0.75, 0);
    }
    drops.commit();
    roll.set(lerp(0.06, 0.23, T.sheet - T.roll), T.fold - T.unfold);
    light.set(0.34 + 0.05 * lit, v / LOOP); lamp.set(0.6, v / LOOP);
    spots.forEach(([x, y, at], i) => {
      const k = bump(v, at, 0.9);
      P.copy(L(x, y, 0.2)); stars.set(i, P.x, P.y, P.z, k, v * 0.7);
    });
    stars.commit();
  } };
}
export const SCENES = { 'q-museum-toilet': make };
