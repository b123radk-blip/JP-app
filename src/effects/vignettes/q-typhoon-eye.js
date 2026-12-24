// 台風 "typhoon" (w1596780): a small green island (village, lighthouse, palms, harbour) on a dark sea, and over it a
// gigantic white cloud spiral with a clear eye, turning anticlockwise. 10 s loop: 0-3.8 HOLD the storm: palms flat,
// waves high, rain, the boats leap, one soft flash in the cloud; 3.8-5.6 the eye:
// sudden stillness, a round shaft of sun on the village, everything drips; 5.6-7.2 the other wall (wind from the other
// side); 7.2-8.2 the spiral moves off, calm sea, last sun; 8.2-9.8 a new spiral wheels in from
// the upper right, its shadow falls, the storm builds back to the start.
import * as THREE from 'three';
import { acts, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { glow, beam } from './scene-kit.js';
import { TOP, HOUSES, PALMS, island, palms, boat, sea, spiral, rain } from './q-typhoon-eye-parts.js';
const LOOP = 10, TILT = 0.24, C = [0.79, 0.77, -0.12];
const k01 = (v, a, b) => EASE.smooth(between(v, a, b));
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), T2 = Math.PI * 2;
  const world = new THREE.Group(); world.position.copy(L(0.76, 0.11, 0)); world.rotation.x = TILT; world.scale.setScalar(1.14); group.add(world);
  const put = (o, x, y, z, to = world) => { o.position.set(x * u, y * u, z * u); to.add(o); return o; };
  const water = put(sea(u), 0, 0, 0.01), land = put(island(u), 0, 0, 0);
  const trees = put(palms(u), 0, 0, 0);
  const lit = [...land.children.map((o) => o.material), trees.material];           // darkened under the cloud
  const boats = [[-0.23, 0.205, 0xc8352a], [-0.13, 0.235, 0x2a5a9a], [-0.05, 0.195, 0xe0a030]].map(([x, z, c], i) => ({ x, z, m: put(boat(u, c, `boat${i}`), x, 0.02, z) }));
  const lamp = put(beam(u, { len: 0.34, r0: 0.012, r1: 0.075, color: 0xffe6a0 }), -0.31, TOP + 0.218, -0.03);
  const drops = many([[new THREE.SphereGeometry(0.0055 * u, 6, 4), 0xbfe4ff]], 50, 0.9); drops.userData.flies = true; drops.name = 'drips'; world.add(drops);
  const spray = many([[new THREE.SphereGeometry(0.0055 * u, 6, 4), 0xd8ecfa]], 60, 0.5); spray.userData.flies = true; spray.name = 'spray'; world.add(spray);
  const pour = put(rain(u), 0, 0.02, 0.03);
  // the sun: a warm last ray in the calm, a round shaft through the eye
  const ray = put(beam(u, { len: 0.75, r0: 0.03, r1: 0.17, color: 0xffd8a0 }), 0.56, 0.58, -0.05); ray.rotation.z = Math.PI + 0.65;
  const shaft = put(beam(u, { len: 0.6, r0: 0.05, r1: 0.19, color: 0xfff0b8 }), C[0], C[1] - 0.02, -0.03, group); shaft.position.copy(L(C[0], C[1] - 0.04, -0.05)); shaft.rotation.z = -Math.PI / 2 - 0.06;
  const pool = put(glow(u, { color: 0xffe29a, w: 0.46, h: 0.24 }), 0, TOP + 0.04, 0.03); pool.rotation.x = -Math.PI / 2 + 0.3;
  const cloud = spiral(u); group.add(cloud);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const eye = k01(v, 3.7, 4.4) * (1 - k01(v, 5.4, 5.9));
    // S: how hard it blows; W: from which side
    let S = 1 - k01(v, 3.6, 4.2) + k01(v, 5.5, 6.0) * (1 - k01(v, 7.1, 7.9)) + k01(v, 8.5, 9.7);
    const W = v > 4.8 && v < 8.2 ? -1 : 1, gust = 1 + 0.07 * Math.sin(T2 * ph * 13) + 0.05 * Math.sin(T2 * ph * 31);
    // the cloud: leaves to the upper left, a new one comes from the upper right
    const gone = k01(v, 7.0, 8.2), come = k01(v, 8.1, 9.7), away = v < 8.1 ? gone : 1 - come;
    const dx = v < 8.1 ? -0.2 * gone : 0.42 * (1 - come), dy = 0.17 * away;
    cloud.position.copy(L(C[0] + dx + 0.012 * Math.sin(T2 * ph), C[1] + dy, C[2]));
    const U = cloud.userData.U; U.rot.value = T2 * ph; U.size.value = 1 - 0.42 * away; U.k.value = v < 8.1 ? 1 - gone : k01(v, 8.15, 9.1);
    U.flash.value = 0.8 * bump(v, 1.7, 0.45) + 0.6 * bump(v, 6.3, 0.45);

    water.userData.U.ph.value = ph; water.userData.U.amp.value = S; water.userData.U.dir.value = W;
    const P = trees.userData.U; P.bend.value = W * S * 1.3 * gust + 0.03 * Math.sin(T2 * ph * 2); P.flut.value = S * Math.sin(T2 * ph * 37);
    const dim = 1 - 0.55 * Math.max(S, eye * 0.25); for (const m of lit) m.color.setScalar(dim);
    boats.forEach(({ x, z, m }, i) => {
      const a = T2 * ph * (12 + i) + i * 2.1, j = Math.max(0, Math.sin(a));
      m.position.set((x + 0.012 * S * W * Math.sin(a * 0.5)) * u, (0.028 + 0.004 * Math.sin(T2 * ph * 3 + i) + S * (0.012 + 0.04 * j)) * u, z * u); m.scale.setScalar(1.25); m.rotation.z = S * 0.5 * Math.cos(a) + 0.03 * Math.sin(T2 * ph * 3 + i);
    });
    lamp.rotation.y = T2 * ph * 3; lamp.set(0.6 + 0.6 * S);

    pour.userData.U.ph.value = ph; pour.userData.U.k.value = S; pour.userData.U.dir.value = W; pour.visible = S > 0.01;
    ray.set(Math.max(0, 1 - S - eye) * 0.45);
    shaft.set(eye * 0.85); pool.set(eye * 0.9 + 0.4 * Math.max(0, 1 - S - eye));
    for (let i = 0; i < 50; i++) {
      const c = (ph * 14 + rand(i, 1)) % 1, roof = i < 34, h = HOUSES[i % 8], p = PALMS[i % 5];
      const x = roof ? h[0] + (rand(i, 2) - 0.5) * 0.09 : p[0] + (rand(i, 2) - 0.5) * 0.14, y = roof ? TOP + 0.07 : TOP + 0.16, z = roof ? h[1] + 0.045 : p[1] + 0.03;
      drops.set(i, x * u, (y - (y - TOP) * c * c) * u, z * u, eye * (1 - c * 0.5), 0);
    }
    drops.commit();
    for (let i = 0; i < 60; i++) {
      const c = (ph * (11 + (i % 3)) + rand(i, 3)) % 1, wall = i < 36;
      const x = wall ? -0.33 + 0.33 * rand(i, 4) : (i % 2 ? 1 : -1) * (0.38 + 0.08 * rand(i, 4)), z = wall ? 0.31 - 0.08 * Math.abs(rand(i, 4) - 0.5) : -0.06 + 0.2 * (rand(i, 5) - 0.5);
      spray.set(i, (x + W * 0.07 * c) * u, (0.02 + (0.09 + 0.07 * rand(i, 6)) * 4 * c * (1 - c)) * u, z * u, S * S * (1.3 - c) * (0.5 + rand(i, 7)), 0);
    }
    spray.commit();
  } };
}
export const SCENES = { 'q-typhoon-eye': make };
