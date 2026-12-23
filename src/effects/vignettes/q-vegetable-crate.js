// 野菜 vegetable (w1537370): a market stall before light. Into a worn crate come, one after another and with weight:
// cabbage, carrots, eggplant, cucumbers, daikon, red and yellow pepper, onion. A fine mist drifts over them, drops gather
// on the skins and run down. Loop 10 s: drops in 0.2-4.9, wet hold 5-9.1 (the longest beat), soft fade empties 9.1-9.8.
import * as THREE from 'three';
import { acts, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { glow, mist, fader } from './scene-kit.js';
import * as P from './q-vegetable-crate-parts.js';

const LOOP = 10, MID = 0.79, FALL = 0.5, WET = 150;
// [maker, x from the crate's middle, y, z, turn about z, turn about y, size, lands at]
const VEG = [
  [P.cabbage, -0.29, 0.45, -0.15, 0.1, -0.1, 1.16, 0.75],
  [P.carrots, 0.25, 0.345, 0.045, -0.78, -0.15, 1.05, 1.35],
  [P.eggplant, -0.245, 0.302, 0.095, 0.86, 0.15, 1.14, 1.95],
  [P.cucumbers, -0.01, 0.41, 0.0, 0.42, 0, 1.0, 2.5],
  [P.daikon, 0.13, 0.49, -0.1, -1.2, 0, 1.08, 3.1],
  [(u) => P.pepper(u, 0xd5140e, 'pepper-red'), -0.055, 0.297, 0.095, 0.22, 0.3, 1.08, 3.7],
  [(u) => P.pepper(u, 0xf5b800, 'pepper-yellow'), 0.125, 0.292, 0.095, -0.2, -0.5, 1.02, 4.2],
  [P.onion, 0.355, 0.29, 0.095, -0.32, 0, 1.05, 4.7],
];
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const box = P.crate(u), tilt = new THREE.Group(); tilt.name = 'tilted'; tilt.position.copy(L(MID, 0.022, 0)); tilt.rotation.x = 0.17; tilt.scale.setScalar(1.13); tilt.add(box);
  const boards = P.stall(u); boards.position.copy(L(0, 0, 0));
  const items = VEG.map(([f, x, y, z, rz, ry, s], i) => {
    const g = new THREE.Group(), turn = new THREE.Group(); g.name = `veg${i}`;
    turn.add(...f(u)); turn.rotation.y = ry; g.add(turn); g.scale.setScalar(s * 1.06);
    g.position.set(x * u, y * u, z * u); g.rotation.z = rz; tilt.add(g);
    return { g, fade: fader(g) };
  });
  // drops sit on the skins: found once by looking straight at the full crate
  group.add(boards, tilt); group.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), inv = tilt.matrixWorld.clone().invert(), targets = items.map((it) => it.g), dir = new THREE.Vector3(0, -0.12, -1).normalize().transformDirection(tilt.matrixWorld);
  const scale = new THREE.Vector3().setFromMatrixScale(tilt.matrixWorld).x;
  const hit = (x, y) => {
    ray.set(tilt.localToWorld(new THREE.Vector3(x * u, (y + 0.12) * u, u)), dir); ray.far = 3 * u * scale;
    const h = ray.intersectObjects(targets, true)[0];
    return h ? h.point.clone().applyMatrix4(inv).add(new THREE.Vector3(0, 0, 0.003 * u)) : null;
  };
  const spots = [];
  for (let i = 0; spots.length < WET && i < 320; i++) {
    const x = -0.46 + 0.92 * rand(i, 1), y = 0.21 + 0.42 * rand(i, 2), a = hit(x, y);
    if (a) { const b = hit(x, y - 0.035); spots.push({ a, b: b && Math.abs(b.z - a.z) < 0.04 * u ? b : null }); }
  }
  const drops = many([[new THREE.SphereGeometry(0.0068 * u, 10, 8), 0xffffff]], WET, 0.5);
  drops.material = new THREE.MeshPhysicalMaterial({ color: 0x9cc4e0, emissive: 0x2c4a60, roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.55, depthWrite: false });
  const glints = many([[new THREE.SphereGeometry(0.0021 * u, 6, 4), 0xffffff]], WET, 1); glints.userData.flies = true; tilt.add(glints); drops.userData.flies = true; tilt.add(drops);
  const spray = many([[new THREE.SphereGeometry(0.0035 * u, 6, 4), 0xbfd8ee]], 60, 0.8); spray.userData.flies = true; group.add(spray);
  const fog = [[0.62, 0.66, 0.16, 1], [0.95, 0.5, 0.22, 2]].map(([x, y, z, seed]) => { const m = mist(u, { w: 1.1, h: 0.34, color: 0x8fb0d0, seed }); m.position.copy(L(x, y, z)); group.add(m); return m; });
  const warm = glow(u, { w: 0.8, h: 0.9, color: 0x8a4a1c }); warm.position.copy(L(1.12, 0.45, -0.3)); warm.set(0.55); group.add(warm);
  const cool = glow(u, { w: 0.9, h: 1.0, color: 0x1c3a5c }); cool.position.copy(L(0.45, 0.5, -0.32)); cool.set(0.7); group.add(cool);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const gone = EASE.smooth(between(v, 9.1, 9.8));
    VEG.forEach(([, x, y, z, rz, , , land], i) => {
      const it = items[i], f = between(v, land - FALL, land), since = v - land;
      const h = 0.5 * (1 - f * f) + (since > 0 && since < 0.22 ? 0.022 * Math.sin(Math.PI * since / 0.22) : 0);
      const roll = since > 0 ? wobble(v, land, 0.75, 2.2) : 0, side = i % 2 ? 1 : -1;
      let nudge = 0;                                                      // the next ones shake those already there
      for (let j = i + 1; j < VEG.length; j++) if (Math.abs(VEG[j][1] - x) < 0.28) nudge += wobble(v, VEG[j][7], 0.45, 3.5);
      it.g.position.set((x + 0.014 * side * roll) * u, (y + h - 0.006 * Math.abs(nudge)) * u, z * u);
      it.g.rotation.z = rz + side * (0.14 * roll + (1 - f) * 0.3) + 0.018 * nudge;
      it.fade(between(v, land - FALL, land - FALL + 0.22) * (1 - gone));
    });
    const wet = between(v, 5.0, 6.4) * (1 - gone);
    spots.forEach((s, i) => {
      const born = rand(i, 3), k = EASE.smooth(between(v, 5.0 + born * 2.2, 5.7 + born * 2.2)) * (1 - gone);
      let size = k * (0.45 + 0.75 * rand(i, 4) ** 2), run = 0;
      if (s.b && i % 3 === 0) { const go = 6.0 + 2.4 * rand(i, 5); run = between(v, go, go + 0.8) ** 2; size *= 1 + 0.6 * between(v, go - 0.4, go) - 0.9 * between(v, go + 0.65, go + 0.8); }
      const p = s.b ? s.a.clone().lerp(s.b, run) : s.a;
      drops.set(i, p.x, p.y, p.z, size, 0);
      glints.set(i, p.x - 0.0025 * u * size, p.y + 0.0028 * u * size, p.z + 0.006 * u * size, size, 0);
    });
    for (let i = spots.length; i < WET; i++) { drops.set(i, 0, 0, 0, 0, 0); glints.set(i, 0, 0, 0, 0, 0); }
    drops.commit(); glints.commit();
    const misting = between(v, 4.8, 5.5) * (1 - between(v, 7.9, 8.8));
    for (let i = 0; i < 60; i++) {
      const f = ((v * 0.9 + rand(i, 6)) % 1), p = L(0.34 + 0.95 * rand(i, 7) + 0.05 * f, 0.88 - 0.4 * f, -0.02 + 0.24 * rand(i, 8));
      spray.set(i, p.x, p.y, p.z, misting * Math.sin(Math.PI * f), 0);
    }
    spray.commit();
    fog.forEach((m, i) => m.set(0.42 * wet * lerp(1, 0.45, between(v, 7.6, 9)), v / LOOP + i * 0.5));
  } };
}
export const SCENES = { 'q-vegetable-crate': make };
