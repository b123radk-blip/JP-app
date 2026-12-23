// スカート skirt (w1067470), "she is wearing a long skirt": a woman on a golden-evening hilltop, her back half to us,
// in a long pleated coral skirt. 10 s loop: 0-1.5 the wind flies the skirt to one side; 1.4-2.8 she smooths it with her
// hand; 2.7-6.8 she turns twice, arms out, and the skirt opens into a wide bell (spread held 4.3-5.8); 6.3-8 it swings on,
// wraps and swings back; 7.4-10 (and on into the next loop) it rests in the wind.
import * as THREE from 'three';
import { acts, inOut, bump, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { shadow, glow } from './scene-kit.js';
import { skirt, belt, hill, grass, farHills, HILL } from './q-long-skirt-parts.js';

const LOOP = 10, T0 = 2.7, T1 = 6.8, Y0 = 2.45, TURNS = 2, TAU = Math.PI * 2, SIZE = 1.16;
const sm = (x) => x * x * (3 - 2 * x), ramp = (v, a, b) => sm(between(v, a, b));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const her = toy(u, { age: 'adult', hair: 'ponytail', hairColor: 'chestnut', outfit: 'sweater', top: 0xfff0d2, trim: 0xf0d9ae, bottom: 0x5e2c2e, shoes: 0x5a3422 });
  const woman = new THREE.Group(); woman.name = 'woman'; woman.scale.setScalar(SIZE);
  const S = skirt(u); woman.add(her.group, S.mesh, belt(u)); group.add(woman);
  const waistband = woman.children[2];
  woman.position.copy(L(0.76, HILL.top - 0.004, 0));
  const land = hill(u); land.position.copy(L(HILL.x, 0, 0));
  const blades = grass(u); blades.mesh.position.copy(L(HILL.x, 0, 0));
  const far = farHills(u); far.position.copy(L(0, 0, 0));
  const sh = shadow(u, { w: 0.5, d: 0.3 }); sh.position.copy(L(0.8, HILL.top + 0.002, 0));
  const sky = glow(u, { color: 0xb88a2c, w: 1.35, h: 1.1, power: 1.4 }); sky.position.copy(L(0.85, 0.6, -0.6));
  const sun = glow(u, { color: 0xffdc8a, w: 0.34, h: 0.34, power: 2.2 }); sun.position.copy(L(1.27, 0.48, -0.55));
  group.add(sky, sun, land, blades.mesh, far, sh);
  const seeds = many([[G.sphere(0.007 * u), 0xfff2c0]], 26, 0.9); seeds.userData.flies = true; group.add(seeds);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = (v / LOOP) * TAU;
    const x = between(v, T0, T1), turn = x * x * x * (x * (x * 6 - 15) + 10), vel = (30 * x * x * (1 - x) * (1 - x) * TURNS * TAU) / (T1 - T0);
    const yaw = Y0 + turn * TURNS * TAU;
    const spread = ramp(v, 3.1, 4.35) * (1 - ramp(v, 5.8, 7.1)) + 0.16 * bump(v, 7.3, 0.9);
    const d = Math.max(0, v - 6.1), back = -1.5 * Math.sin(d * 4.1) * Math.exp(-d * 1.35) * ramp(v, 6.1, 6.6) * (1 - ramp(v, 8.4, 9.4));
    const u1 = S.un;
    u1.uYaw.value = yaw % TAU; u1.uS.value = spread; u1.uTw.value = vel * 0.2 + back; u1.uWrap.value = 0.14 * bump(v, 6.5, 1.1);
    u1.uWind.value = 1 - ramp(v, 3.0, 4.2) + ramp(v, 7.0, 8.4); u1.uPh.value = ph; blades.un.uPh.value = ph;
    const arms = inOut(v, 2.9, 0.9, 6.0, 1.0), smooth = inOut(v, 1.3, 0.5, 2.5, 0.5), run = ramp(v, 1.8, 2.5);
    her.reset(); her.idle(t, LOOP);
    her.group.rotation.y = yaw % TAU; waistband.rotation.y = yaw % TAU;
    her.face('smile', 1); her.blink(bump(v, 0.9, 0.2) + bump(v, 8.6, 0.22));
    her.legs(turn * 14, 0.45 * Math.min(1, vel / 2));
    her.look(0.14 * Math.sin(ph) - 0.3 * smooth + 0.5 * inOut(v, 8.2, 0.6, 9.4, 0.5), -0.34 * smooth + 0.1 * arms);
    her.lean(0.1 * smooth, -0.08 * smooth);
    if (smooth > 0) her.arm('R', [-(0.15 + 0.02 * run) * u, (0.385 - 0.085 * run) * u, (0.085 - 0.02 * run) * u], smooth);
    if (arms > 0) {
      her.arm('R', [-0.36 * u, (0.5 + 0.025 * Math.sin(ph * 6)) * u, 0.05 * u], arms);
      her.arm('L', [0.36 * u, (0.5 - 0.025 * Math.sin(ph * 6)) * u, 0.05 * u], arms);
    }
    for (let i = 0; i < 26; i++) {                                 // seeds on the wind, left to right
      const f = (rand(i, 1) + (v / LOOP) * (1 + (i % 2))) % 1, q = L(0.2 + 1.2 * f, 0.1 + 0.8 * rand(i, 2) + 0.05 * Math.sin(ph * 3 + i), -0.3 + 0.2 * rand(i, 3));
      seeds.set(i, q.x, q.y, q.z, Math.sin(Math.PI * f) * (0.5 + rand(i, 4)), 0);
    }
    seeds.commit();
  } };
}
export const SCENES = { 'q-long-skirt': make };
