// 橋 bridge (w1237410): a long suspension bridge over a wide foggy river at night, from the near bank (big, left front) to
// the far bank (small, right back). Loop 10 s: the deck lamps light one by one from near to far (0.3-3.3), then one car's
// white headlights cross from the far bank to the near one (3.4-7.6), then the lamps go out softly in the same order
// (7.7-9.8). Water with the lamps' broken reflections, two banks and three drifting fog layers move all the time.
import * as THREE from 'three';
import { acts, inOut, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { still, ball } from './toy-people-kit.js';
import { P, sc, DIR, TOWERS, deckY, bridge, banks, car, water, fog, haze, glows, beam } from './q-bridge-fog-parts.js';

const LOOP = 10, LAMPS = 13, DRIVE = [3.4, 7.6];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'river'; world.position.copy(L(0, 0, 0)); group.add(world);

  const lamps = Array.from({ length: LAMPS }, (_, i) => {
    const s = 0.035 + 0.93 * i / (LAMPS - 1), k = sc(s), foot = P(s, 1.08);
    return { s, k, foot, head: [foot[0], foot[1] + 0.092 * k, foot[2] + 0.004], x: foot[0], z: foot[2] };
  });
  const posts = still(u, lamps.flatMap(({ k, foot, head }) => [
    [new THREE.CylinderGeometry(0.004 * k, 0.006 * k, 0.09 * k, 10).translate(foot[0], foot[1] + 0.045 * k, foot[2]), 0x8c9fc0],
    [ball(0.012 * k, head[0], head[1], head[2]), 0x7a6650],
  ]), 'lamp-posts', { glow: 0.4 });
  const bulbs = many([[G.sphere(0.016 * u), 0xffc25a]], LAMPS, 1); bulbs.name = 'bulbs';
  const halos = glows(u, lamps.map(({ k, head }) => ({ at: [head[0], head[1], head[2] + 0.02], r: 0.07 * k, color: 0xffa838 })), 'lamp-glows');
  // warm light on the piers and towers, and the red beacons on top
  const towerSpots = TOWERS.flatMap(({ s, top }) => {
    const k = sc(s), c = P(s, 1.5);
    return [{ at: [c[0], deckY(s) - 0.13 * k, c[2] + 0.05], r: 0.13 * k, color: 0x9a5a0a }, { at: [c[0], top + 0.04 * k, c[2] + 0.02], r: 0.045 * k, color: 0x901808 }];
  });
  const towerGlow = glows(u, towerSpots, 'tower-glows', 0);
  const river = water(u, lamps);
  const fogs = [fog(u, 0, [0.95, 0.46, -0.4], 1.6, 0.34, 0.7), fog(u, 1, [0.82, 0.22, -0.04], 1.45, 0.24, 0.7), fog(u, 2, [0.74, 0.1, 0.34], 1.35, 0.17, 0.45)];

  const drive = new THREE.Group(); drive.name = 'drive';
  const auto = car(u), light = beam(u); light.position.set(0.075 * u, 0.036 * u, 0); drive.add(auto, light);
  const eyeAt = [-1, 1].map((side) => { const g = new THREE.Group(); g.name = side < 0 ? 'eye-left' : 'eye-right'; g.position.set(0.075 * u, 0.036 * u, side * 0.022 * u); return g; });
  const eye = eyeAt.map((g) => { const m = glows(u, [{ at: [0, 0, 0], r: 0.05, color: 0xf2f8ff }], `headlight-${g.name}`); g.add(m); return m; });
  drive.add(...eyeAt);

  world.add(haze(u), river, banks(u), bridge(u), posts, bulbs, towerGlow, halos, drive, ...fogs);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = (((A.u % LOOP) + LOOP) % LOOP) / LOOP * Math.PI * 2;
    const lit = lamps.map((_, i) => inOut(v, 0.3 + i * 0.22, 0.35, 7.7 + i * 0.12, 0.7));
    lamps.forEach(({ k, head }, i) => {
      const flash = 1 + 0.35 * Math.sin(Math.PI * between(v, 0.3 + i * 0.22, 0.75 + i * 0.22));
      bulbs.set(i, head[0] * u, head[1] * u, (head[2] + 0.004) * u, lit[i] * k * flash, 0);
      halos.material.uniforms.uL.value[i] = lit[i] * 0.8 * flash;
      river.material.uniforms.uL.value[i] = lit[i];
    });
    bulbs.commit();
    towerGlow.material.uniforms.uL.value.splice(0, 4, lit[3], 0.55 + 0.35 * Math.sin(ph * 4), lit[9], 0.55 - 0.35 * Math.sin(ph * 4));

    // the car: from the far bank to the near one, fading in and out at the banks
    const f = EASE.linear(between(v, DRIVE[0], DRIVE[1])), s = 1 - (0.04 + 0.95 * (0.85 * f + 0.15 * f * f * (3 - 2 * f)));
    const on = inOut(v, DRIVE[0], 0.4, DRIVE[1] - 0.35, 0.4), k = sc(s) * 1.3, p = P(s, 0.55, 0.012 * sc(s)), q = P(Math.max(0, s - 0.02), 0.55, 0.012 * sc(s));
    drive.visible = on > 0.001;
    drive.position.set(p[0] * u, p[1] * u, p[2] * u); drive.scale.setScalar(k * Math.min(1, on * 1.6));
    drive.rotation.set(0, Math.atan2(DIR[1], -DIR[0]), Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2])), 'YZX');
    light.userData.uniforms.uA.value = on * 0.7;
    for (const g of eye) g.material.uniforms.uL.value[0] = on;
    river.material.uniforms.uCar.value.set(p[0] + DIR[0] * -0.05, 0.015 + 0.3 * (0.35 - p[2]) / 0.8, on);
    river.material.uniforms.uPh.value = ph;
    fogs.forEach((m, i) => { m.material.uniforms.uPh.value = ph; m.position.x = 0.025 * u * Math.sin(ph + i * 2.2); });
  } };
}
export const SCENES = { 'q-bridge-fog': make };
