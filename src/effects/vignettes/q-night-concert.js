// コンサート concert (w1051970): an open-air stage on a summer night. 0-1 s dark: truss, speaker towers, the heads of a
// crowd. 1 s one spotlight finds the singer. 2 s she lifts her arm, a fan of coloured beams opens, the band lights up, the
// drums beat and the crowd's lights rise and sway. 5-7.4 s she holds the microphone out to them. Gold snippets sink. 9 s
// the light fades back to the dark of the start. Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { beam, glow, mist } from './scene-kit.js';
import { stageSet, drumKit, keyboard, guitar, mic, micStand, stick, person, rim, armUp, light, scrap } from './q-night-concert-parts.js';

const LOOP = 10, FLOOR = 0.205, TAU = Math.PI * 2;

// darken or light everything in obj (k 0..1)
function dimmer(objs) {
  const mats = new Map();
  for (const o of objs) o.traverse((m) => { if (m.material?.color && !mats.has(m.material)) mats.set(m.material, [m.material.color.clone(), m.material.emissiveIntensity]); });
  return (k, floor = 0.07) => { const f = lerp(floor, 1, k); for (const [m, [c, e]] of mats) { m.color.copy(c).multiplyScalar(f); if (e != null) m.emissiveIntensity = e * f; } };
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const set = at(stageSet(u), 0, 0, 0);

  const singer = toy(u, { age: 'adult', hair: 'long', hairColor: 'chestnut', outfit: 'sweater', top: 0xdfe6f4, bottom: 0x2a2c48, shoes: 0xd8dce8 });
  at(singer.group, 0.8, FLOOR, -0.02); singer.group.scale.setScalar(0.86);
  const D = singer.dims, hand = D.neck - 0.045 * u;
  const axe = guitar(u); singer.group.add(axe);
  const M0 = new THREE.Vector3(-0.075 * u, D.neck - 0.035 * u, 0.15 * u);
  const voice = mic(u); singer.group.add(voice);
  const pole = micStand(u, M0.y / u); pole.position.set(M0.x, 0, M0.z); singer.group.add(pole);

  const drummer = toy(u, { age: 'adult', hair: 'short', hairColor: 'black', outfit: 'tee', top: 0x8a48c8 });
  at(drummer.group, 0.47, FLOOR, -0.27); drummer.group.scale.setScalar(0.74);
  const kit = at(drumKit(u), 0.47, FLOOR, -0.13); kit.scale.setScalar(0.95);
  const sticks = [stick(u), stick(u)]; drummer.group.add(...sticks);

  const player = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'tee', top: 0x1f9a98, glasses: true });
  at(player.group, 1.2, FLOOR, -0.2); player.group.scale.setScalar(0.72); player.group.rotation.y = -0.2;
  const keys = keyboard(u, 0.275); at(keys, 1.19, FLOOR, -0.08); keys.rotation.y = -0.2;

  const dimBand = dimmer([drummer.group, player.group, kit, keys]), dimSing = dimmer([singer.group]), dimSet = dimmer([set]);

  const spot = beam(u, { len: 0.93, r0: 0.02, r1: 0.22, color: 0xfff0d0 }); at(spot, 0.95, 1.05, 0); spot.rotation.z = -Math.PI / 2 - 0.16;
  const pool = glow(u, { color: 0xffe0b0, w: 0.5, h: 0.1 }); at(pool, 0.8, FLOOR + 0.008, 0.05);
  const halo = glow(u, { color: 0x6a50d8, w: 1.25, h: 0.9 }); at(halo, 0.82, 0.55, -0.4);
  const COLS = [0x9a50ff, 0xffc040, 0x30e0d0, 0xffc040, 0x9a50ff, 0x30e0d0];
  const fan = COLS.map((c, i) => { const b = beam(u, { len: 0.92, r0: 0.01, r1: 0.085, color: c }); at(b, 0.6 + i * 0.09, FLOOR + 0.03, -0.32); return b; });
  const lamps = [0.45, 0.62, 0.95, 1.12].map((x, i) => at(glow(u, { color: COLS[i], w: 0.13 }), x, 1.02, -0.26));
  const haze = at(mist(u, { color: 0x8a78d0, w: 1.3, h: 0.35 }), 0.82, 0.4, -0.3);

  // the crowd: three rows, the nearest lowest
  const crowd = [];
  [[0.13, 0.145, 9, 0.85], [0.22, 0.095, 8, 0.98], [0.31, 0.042, 7, 1.12]].forEach(([z, y, n, k], r) => {
    for (let i = 0; i < n; i++) { const j = crowd.length; crowd.push({ x: 0.22 + (i + 0.5 + 0.35 * (rand(j, 1) - 0.5)) * 1.18 / n, y: y + 0.025 * (rand(j, 2) - 0.5), z, k: k * (0.9 + 0.2 * rand(j, 3)), arms: rand(j, 4) < 0.7 ? (rand(j, 5) < 0.3 ? 2 : 1) : 0, r }); }
  });
  const heads = many(person(u), crowd.length, 0), edge = many(rim(u), crowd.length, 0.8), arms = many(armUp(u), crowd.length * 2, 0.1), lamp = many(light(u), crowd.length * 2, 1.3);
  const SPARK = 150, field = many(light(u), SPARK, 1.3);
  const N = 70, gold = many(scrap(u), N, 0.75); gold.userData.flies = true; field.userData.flies = true; lamp.userData.flies = true;
  group.add(heads, edge, arms, lamp, field, gold);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { spot: [0.9, 0.7], all: [2.1, 0.9], down: [9.0, 0.9] });
    const S = T.spot * (1 - T.down), F = T.all * (1 - T.down), beat = v * 2 * TAU * 0.8;    // 1.6 beats a second
    const sway = Math.sin(v / 2.5 * TAU) * F;
    dimSing(S); dimBand(F, 0.06); dimSet(F, 0.45);
    spot.set(S * (1.5 - 0.7 * F), 0); pool.set(S * 0.8); halo.set(F * 0.45); haze.set(F * 0.7, v / LOOP);
    lamps.forEach((l) => l.set(0.05 + F * 0.85));
    fan.forEach((b, i) => {
      const spread = (i - 2.5) * 0.3 * F;
      b.rotation.z = Math.PI / 2 - spread + 0.13 * Math.sin(v / 5 * TAU + (i % 2) * Math.PI) * F;
      b.set(F * 2.3);
    });

    // the singer: strums, lifts her arm, holds the microphone out, sings
    singer.reset(); singer.idle(t, LOOP);
    const up = inOut(v, 1.8, 0.45, 3.9, 0.5), take = inOut(v, 4.5, 0.5, 8.0, 0.5), out = inOut(v, 5.2, 0.6, 7.0, 0.6);
    singer.lean(0.02 + 0.08 * out, 0.035 * sway);
    singer.face('smile', 1); singer.blink(inOut(v, 3.4, 0.1, 3.55, 0.1));
    singer.look(0.12 * sway, up * 0.15 - 0.05 * out, 0.05 * sway);
    const strum = Math.sin(beat) * 0.012 * F;
    const rest = new THREE.Vector3(-0.07 * u, hand - 0.13 * u + strum * u, 0.14 * u);
    const high = new THREE.Vector3(-0.27 * u, D.neck + 0.2 * u, 0.04 * u);
    const far = new THREE.Vector3(-0.26 * u, D.neck - 0.08 * u, 0.2 * u);
    const R = rest.clone().lerp(high, up).lerp(M0, take).lerp(far, out);
    singer.arm('R', R, 1);
    singer.arm('L', [0.13 * u, hand - 0.07 * u, 0.13 * u], 1);
    axe.position.set(-0.005 * u, hand - 0.135 * u, 0.135 * u); axe.rotation.z = 0.5; axe.scale.setScalar(0.88);
    const held = v > 5.0 && v < 8.0;
    voice.position.copy(held ? singer.handPos('R') : M0); voice.position.z += D.handR; voice.rotation.set(-0.25 + 0.75 * out, 0, -0.25 * out);

    drummer.reset(); drummer.idle(t, LOOP); drummer.sit(1, 0.24 * u); drummer.face('smile', 1); drummer.lean(0.1, 0.05 * sway);
    drummer.look(0.2 * sway, -0.05, 0);
    [['R', -1], ['L', 1]].forEach(([side, s], i) => {
      const hit = Math.abs(Math.sin(beat / 2 + i * Math.PI / 2)) * F;
      drummer.arm(side, [s * 0.16 * u, (0.4 + 0.15 * hit) * u, 0.1 * u], 1);
      const p = drummer.handPos(side); sticks[i].position.copy(p); sticks[i].position.z += 0.02 * u;
      sticks[i].rotation.set(0.4, 0, -s * (1.9 - 1.4 * hit));
    });
    player.reset(); player.idle(t, LOOP); player.face('smile', 1); player.lean(0.1, 0.07 * sway); player.look(-0.2 + 0.15 * sway, -0.15 * (1 - 0.5 * sway), 0.06 * sway);
    [['R', -1], ['L', 1]].forEach(([side, s], i) => player.arm(side, [(s * 0.09 + 0.02 * Math.sin(beat / 4 + i * 2) * F) * u, (0.275 / 0.72 + 0.045 + 0.02 * Math.abs(Math.sin(beat / 2 + i)) * F) * u, 0.13 * u], 1));

    crowd.forEach((c, j) => {
      const s = Math.sin(v / 2.5 * TAU - c.x * 0.9) * F, bob = 0.005 * Math.sin(v / LOOP * TAU * (3 + (j % 4)) + j) * (1 - F);
      const p = L(c.x + s * 0.012, c.y + bob, c.z);
      heads.set(j, p.x, p.y, p.z, c.k, -s * 0.07); edge.set(j, p.x, p.y, p.z, c.k, -s * 0.07);
      for (let a = 0; a < 2; a++) {
        const i = j * 2 + a, rise = between(v, 2.3 + rand(j, 6 + a) * 1.2, 3.1 + rand(j, 6 + a) * 1.2) * (1 - between(v, 8.8 + rand(j, 8) * 0.4, 9.7));
        const e = rise * rise * (3 - 2 * rise);
        if (a >= c.arms || e <= 0) { arms.set(i, 0, 0, 0, 0); lamp.set(i, 0, 0, 0, 0); continue; }
        const side = c.arms === 2 ? (a ? 1 : -1) : (j % 2 ? 1 : -1), rz = -side * 0.18 - s * 0.38 + (1 - e) * side * -2.2;
        const len = 1.2 + 0.4 * rand(j, 9 + a), bx = p.x + side * 0.048 * c.k * u, by = p.y - (0.02 + 0.03 * (1 - e)) * u;
        arms.set(i, bx, by, p.z - 0.012 * u, c.k * e * len, rz);
        const tip = 0.175 * c.k * len * e * u;
        lamp.set(i, bx - Math.sin(rz) * tip, by + Math.cos(rz) * tip, p.z, e * c.k * (1.15 + 0.15 * Math.sin(v / LOOP * TAU * 6 + j)), 0);
      }
    });
    heads.commit(); edge.commit(); arms.commit(); lamp.commit();
    for (let i = 0; i < SPARK; i++) {
      const x = 0.22 + ((i * 0.7549) % 1) * 1.18, h = (i * 0.5698) % 1, z = 0.08 + h * 0.2;
      const on = between(v, 2.4 + rand(i, 11) * 1.6, 2.9 + rand(i, 11) * 1.6) * (1 - between(v, 8.9 + rand(i, 12) * 0.4, 9.6));
      const s = Math.sin(v / 2.5 * TAU - x * 0.9);
      const p = L(x + s * 0.028, 0.27 - h * 0.16 + 0.04 * rand(i, 13), z - 0.03);
      field.set(i, p.x, p.y, p.z, on * (0.25 + 0.5 * rand(i, 14)), 0);
    }
    field.commit();
    for (let i = 0; i < N; i++) {
      const start = 2.8 + rand(i, 21) * 3.4, age = v - start, y = 1.1 - age * (0.17 + 0.07 * rand(i, 22));
      const on = age > 0 && y > 0.22 ? Math.min(1, age * 3) * (1 - T.down) : 0;
      const p = L(0.27 + ((i * 0.7549) % 1) * 1.1 + 0.035 * Math.sin(age * 2.2 + i), y, -0.1 + ((i * 0.5698) % 1) * 0.3);
      gold.set(i, p.x, p.y, p.z, on, age * 1.7 + i, age * 2.3 + i, 0.5 * Math.sin(age * 2 + i));
    }
    gold.commit();
  } };
}
export const SCENES = { 'q-night-concert': make };
