// 美しい beautiful (w1486360): a peacock in profile, his long train lying behind him like dull cloth, while a plain hen picks
// at grain. 0.9 he shivers, 1.7 the train rises and he turns to face us, 2.6-4.1 it opens feather by feather from the middle
// to both sides, each eye lighting as it arrives. 4.3 the hen lifts her head and a grain drops from her beak (5.3). The full
// fan is held 4.1-7.9 with rings of light running through it; 7.9 it folds like a paper fan, drops, and she pecks again. 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { still } from './toy-people-kit.js';
import { peacock, hen, featherFan, fanBack, screen, terrace } from './q-peacock-fan-parts.js';

const LOOP = 10, DEG = Math.PI / 180, SPAN = 116;
const ROWS = [{ n: 23, len: 0.62 }, { n: 22, len: 0.485, span: SPAN - 5.3 }, { n: 17, len: 0.355 }, { n: 12, len: 0.24, span: SPAN - 8 }];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const sc = screen(u); sc.group.position.copy(L(0, 0, 0)); group.add(sc.group);
  const floor = terrace(u); floor.position.copy(L(0, 0, 0)); floor.rotation.x = 0.16; group.add(floor);
  const onFloor = (x, z, y = 0) => L(x, y - z * 0.161, z);

  const feathers = [];                                              // outer row first; in a row from the sides to the middle
  ROWS.forEach((row, r) => {
    const span = row.span ?? SPAN, list = [];
    for (let i = 0; i < row.n; i++) list.push({ a: -span + (2 * span * i) / (row.n - 1), len: row.len, r, i });
    list.sort((p, q) => Math.abs(q.a) - Math.abs(p.a)); feathers.push(...list);
  });
  const fan = featherFan(u, feathers.length), back = fanBack(u); group.add(back.mesh, fan.mesh);
  const cock = peacock(u); group.add(cock.group);
  const h = hen(u); h.group.scale.setScalar(1.08); group.add(h.group);
  const grain = [];
  for (let i = 0; i < 26; i++) grain.push([new THREE.SphereGeometry(0.0095, 8, 6).scale(1.3, 0.8, 1).translate(0.33 + rand(i, 4) * 0.16, -(0.26 + rand(i, 5) * 0.09) * 0.161 + 0.004, 0.26 + rand(i, 5) * 0.09), 0xf0c860]);
  const grains = still(u, grain, 'grains', { glow: 0.4 }); grains.position.copy(L(0, 0, 0)); group.add(grains);
  const fall = still(u, [[new THREE.SphereGeometry(0.014, 12, 10).scale(1, 1.25, 1), 0xffd870]], 'falling', { glow: 0.7 }); group.add(fall);

  const d = new THREE.Object3D(), pivot = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const ph = v / LOOP, TAU = Math.PI * 2;
    const rise = EASE.smooth(between(v, 1.7, 2.7)) - EASE.smooth(between(v, 8.6, 9.6));
    const turn = EASE.smooth(between(v, 1.75, 2.9)) - EASE.smooth(between(v, 8.55, 9.55));
    const shake = inOut(v, 0.9, 0.25, 1.75, 0.3), still7 = inOut(v, 4.2, 0.5, 7.4, 0.5);
    sc.uni.uPh.value = ph;

    cock.group.position.copy(onFloor(0.78, 0.02));
    cock.group.rotation.set(0, lerp(-Math.PI / 2, 0, turn), shake * Math.sin(v * 38) * 0.035);
    cock.head.rotation.set(0.08 * Math.sin(ph * TAU * 3) - 0.1 * still7, 0.12 * Math.sin(ph * TAU * 2), 0);

    pivot.copy(L(lerp(0.86, 0.78, rise), lerp(0.33, 0.43, rise), lerp(-0.05, -0.055, rise)));
    let spreadMax = 0;
    feathers.forEach((f, k) => {
      const side = Math.abs(f.a) / SPAN;
      const open = EASE.smooth(between(v, 2.65 + side * 0.85, 3.3 + side * 0.85));
      const shut = EASE.smooth(between(v, 7.9 + (1 - side) * 0.25, 8.6 + (1 - side) * 0.25));
      const s = open * (1 - shut);
      const lie = -30 + (rand(k, 1) - 0.5) * 17 + f.r * 3;         // lying: a heap trailing to the ground
      const up = lerp(lie, 90, rise);
      let ang = up - f.a * s;
      ang += shake * Math.sin(v * 31 - f.len * 14 + rand(k, 2) * 2) * 2.6 + still7 * Math.sin(v * 33 + Math.abs(f.a) * 0.11) * 0.55;
      const len = f.len * lerp(f.r ? 0.95 : 1.02, 1, rise) * u;
      d.position.copy(pivot); d.position.z += f.r * 0.002 * u;
      d.rotation.set(0, 0, (ang - 90) * DEG);
      d.scale.set(len * lerp(0.62, 1, s), len, len); d.updateMatrix(); fan.mesh.setMatrixAt(k, d.matrix);
      const lit = EASE.smooth(between(v, 2.6 + side * 1.0, 3.15 + side * 1.0)) * (1 - between(v, 7.9, 8.7));
      fan.lit.array[k] = lit;
      spreadMax = Math.max(spreadMax, s);
    });
    fan.mesh.instanceMatrix.needsUpdate = true; fan.lit.needsUpdate = true;
    const wave = (at) => (v > at && v < at + 1.5 ? ((v - at) / 1.5) * 0.72 : -1);
    fan.uni.uW1.value = wave(4.35); fan.uni.uW2.value = wave(5.95);
    back.mesh.position.copy(pivot); back.mesh.position.z -= 0.004 * u;
    const openAll = EASE.smooth(between(v, 2.65, 4.1)) * (1 - EASE.smooth(between(v, 7.9, 8.75)));
    back.uni.uSpread.value = openAll * (SPAN + 4) * DEG;
    back.mesh.visible = openAll > 0.01;

    // the hen: pecks, then at last looks up
    const up = EASE.smooth(between(v, 4.3, 4.85)) - EASE.smooth(between(v, 8.7, 9.35));
    const peck = bump(v, 0.2, 0.4) + bump(v, 1.0, 0.4) + bump(v, 1.9, 0.4) + bump(v, 2.7, 0.4) + bump(v, 3.5, 0.4) + bump(v, 9.45, 0.4);
    h.group.position.copy(onFloor(0.28, 0.3));
    h.group.rotation.set(0.12 * (1 - up), Math.PI / 2 - 0.18, 0);
    h.neck.rotation.x = lerp(1.5 + 0.55 * peck, -0.22, up);
    h.neck.rotation.y = 0.15 * up;
    const chew = between(v, 4.3, 4.5) * (1 - between(v, 5.0, 5.15)), gape = EASE.out(between(v, 5.1, 5.35)) * (1 - between(v, 7.6, 8.0));
    h.jaw.rotation.x = chew * 0.4 * Math.abs(Math.sin(v * 16)) + gape * 0.55;

    const f = between(v, 5.25, 5.75), gone = between(v, 8.4, 8.9);
    fall.visible = v > 4.4 && gone < 1;
    fall.scale.setScalar(1 - gone);
    fall.position.copy(onFloor(lerp(0.41, 0.46, f), 0.29, lerp(0.255, 0.012, f * f) + 0.03 * bump(v, 5.75, 0.3)));
  } };
}
export const SCENES = { 'q-peacock-fan': make };
