// 生きる to live (w1378520): one garden, a hundred years. A giant tortoise takes a leaf from a little girl with a red ribbon
// (bite 1.1). A year-light sweeps over (leaves, snow, blossom) and she is grown, the tree taller (bite 3.3); again, and she is
// old on the bench under a thick tree (bite 5.2). She ties the ribbon on her granddaughter (5.9-6.7), who feeds the tortoise
// (bite 7.4) while it breathes, blinks and chews as on the first day; held to 9.2, then the years run back. 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow } from './scene-kit.js';
import { toy } from './toy-people.js';
import { tortoise, tree, falling, garden, bench, ribbon, leaf } from './q-tortoise-century-parts.js';

const LOOP = 10, YAW = -1.0, TC = [0.99, 0.0], BIG = 1.1;
const BITES = [1.1, 3.3, 5.2, 7.45];
const SWEEPS = [[1.7, 2.55], [3.85, 4.65], [5.45, 6.05], [9.2, 10]];
// head at full stretch: the leaf's place, in plan coordinates
const FOOD = [TC[0] + Math.sin(YAW) * 0.56 * BIG, 0.235, TC[1] + Math.cos(YAW) * 0.56 * BIG];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const floor = (z) => -z * 0.161;
  const yard = garden(u); yard.position.copy(L(0, 0, 0)); group.add(yard);
  const tr = tree(u); tr.group.position.copy(L(1.1, 0.04, -0.24)); group.add(tr.group);
  const bn = bench(u); bn.position.copy(L(0.26, floor(-0.02), -0.02)); bn.rotation.y = 0.85; bn.scale.y = 1.23; group.add(bn);
  const tt = tortoise(u); tt.group.position.copy(L(TC[0], 0, TC[1])); tt.group.rotation.y = YAW; tt.group.scale.setScalar(BIG); group.add(tt.group); tt.head.scale.setScalar(1.3);

  const dress = (top, o) => ({ outfit: 'dress', skirt: true, top, bottom: top, trim: 0xf4ecd8, shoes: 0x4a2c20, hairColor: 'chestnut', ...o });
  const who = [
    { t: toy(u, dress(0x3a78c0, { age: 'child', hair: 'bob' })), at: [0.29, 0.21], yaw: 1.2 },
    { t: toy(u, dress(0x5a9078, { age: 'adult', hair: 'ponytail' })), at: [0.27, 0.13], yaw: 1.15 },
    { t: toy(u, dress(0x8868a0, { age: 'elder', hair: 'bun', hairColor: 'white', glasses: true })), at: [0.23, -0.01], yaw: 0.75 },
    { t: toy(u, dress(0xe8a830, { age: 'child', hair: 'short', hairColor: 'brown' })), at: [0.27, 0.25], yaw: 1.05 },
  ];
  for (const p of who) {
    group.add(p.t.group);
    const own = new Map(), mats = [];
    p.t.group.traverse((o) => { if (o.material && !Array.isArray(o.material)) { if (!own.has(o.material)) { own.set(o.material, o.material.clone()); mats.push([own.get(o.material), o.material.opacity, o.material.transparent]); } o.material = own.get(o.material); } });
    p.fade = (k) => { p.t.group.visible = k > 0.02; for (const [m, op, tr0] of mats) { const clear = tr0 || k < 0.995; m.opacity = op * k; if (m.transparent !== clear) { m.transparent = clear; m.needsUpdate = true; } } };
    const D = p.t.dims; p.spot = new THREE.Vector3(D.headR * 0.45, D.headY + D.headR * 0.95, D.headR * 0.45);
  }
  const bow = ribbon(u); bow.scale.setScalar(1.15); group.add(bow);
  const lf = leaf(u); group.add(lf.group);
  const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.35, 0.2, -0.25)), turn = new THREE.Quaternion();
  const bit = leaf(u); bit.group.name = 'mouthful'; bit.group.scale.setScalar(0.55); tt.head.add(bit.group);
  const fall = falling(u, 90); group.add(fall);
  const light = glow(u, { color: 0xffe8a0, w: 0.34, h: 1.25 }), lm = light.isObject3D ? light : light.mesh; group.add(lm);

  const local = (p, x, y, z) => { const dx = x - p.at[0], dz = z - p.at[1], c = Math.cos(p.yaw), s = Math.sin(p.yaw); return [(c * dx - s * dz) * u, (y - floor(p.at[1])) * u, (s * dx + c * dz) * u]; };
  const d = new THREE.Object3D(), c = new THREE.Color(), cc = new THREE.Color(), head = new THREE.Vector3(), base = new THREE.Vector3(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const GREEN = new THREE.Color(0x5a9a30), SEASON = [GREEN, new THREE.Color(0xd8701c), new THREE.Color(0xdce8f0), new THREE.Color(0xf49ac0), GREEN];
  const headAt = (p, out) => { p.t.group.updateMatrixWorld(true); out.copy(p.spot); p.t.head.localToWorld(out); return group.worldToLocal(out); };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, TAU = Math.PI * 2;
    const S = SWEEPS.map(([a, b]) => between(v, a, b));
    // the tree grows with each sweep and shrinks back with the last
    const g = EASE.smooth(S[0]) + EASE.smooth(S[1]) + EASE.smooth(S[2]) - 3 * EASE.smooth(S[3]);
    const k = Math.min(2.999, Math.max(0, g)), i0 = Math.floor(k), f = k - i0;
    const sx = [0.55, 0.78, 1.08, 1.2], sy = [0.72, 0.87, 1.0, 1.08];
    tr.group.scale.set(lerp(sx[i0], sx[i0 + 1], f), lerp(sy[i0], sy[i0 + 1], f), lerp(sx[i0], sx[i0 + 1], f));
    const si = S.findIndex((x) => x > 0 && x < 1), s = si < 0 ? 0 : S[si];
    const q = s * 4, qi = Math.min(3, Math.floor(q));
    tr.leaves.material.color.copy(SEASON[qi]).lerp(SEASON[qi + 1], q - qi);
    tr.leaves.material.emissive.copy(tr.leaves.material.color).multiplyScalar(0.14);
    for (let i = 0; i < 90; i++) {
      const born = (i % 3) * 0.25 + rand(i, 1) * 0.22, age = (s - born) / 0.34;
      const on = si >= 0 && age > 0 && age < 1;
      d.position.copy(L(0.2 + rand(i, 2) * 1.25 + 0.05 * Math.sin(age * 7 + i), 1.08 - rand(i, 3) * 0.35 - age * 0.55, -0.18 + rand(i, 4) * 0.45));
      d.rotation.set(age * 5 + i, age * 3, i); d.scale.setScalar(on ? Math.sin(Math.PI * age) * (i % 3 === 1 ? 0.8 : 1.15) : 0); d.updateMatrix();
      fall.setMatrixAt(i, d.matrix); fall.setColorAt(i, c.set([0xe8902c, 0xffffff, 0xffb0d0][i % 3]));
    }
    fall.instanceMatrix.needsUpdate = true; fall.instanceColor.needsUpdate = true;
    lm.position.copy(L(lerp(0.3, 1.35, s), 0.55, 0.0));
    light.set(si < 0 ? 0 : 0.4 * Math.sin(Math.PI * s), s);

    // the tortoise: breathes, stretches for the leaf, bites, chews, blinks: the same every time
    const breath = Math.sin(v / LOOP * TAU * 4);
    tt.shell.scale.set(1 + 0.012 * breath, 1 + 0.035 * breath, 1); tt.shell.position.y = (0.17 + 0.006 * breath) * u;
    let N = 0, chew = 0, open = 0, has = 0;
    for (const b of BITES) {
      N = Math.max(N, inOut(v, b - 0.75, 0.6, b + 0.2, 0.55));
      open = Math.max(open, inOut(v, b - 0.35, 0.25, b - 0.04, 0.12));
      chew = Math.max(chew, inOut(v, b + 0.2, 0.2, b + 1.45, 0.25));
      has = Math.max(has, inOut(v, b - 0.02, 0.25, b + 0.7, 0.6));
    }
    chew = Math.max(chew, inOut(v, 8.6, 0.2, 9.5, 0.25));
    head.set(0, lerp(0.33, 0.232, N) * u, lerp(0.39, 0.45, N) * u);
    base.set(0, 0.215 * u, 0.22 * u);
    tt.head.position.copy(head); tt.head.rotation.set(lerp(-0.08, 0.06, N) + 0.03 * chew * Math.sin(v * 11), 0.06 * Math.sin(v / LOOP * TAU), 0);
    tt.neck.position.copy(base); tmp.copy(head); tmp.y -= 0.004 * u; tmp.z -= 0.01 * u;
    tmp2.copy(tmp).sub(base); tt.neck.rotation.set(-Math.atan2(tmp2.y, tmp2.z), 0, 0); tt.neck.scale.set(1, 1, tmp2.length() / u);
    tt.jaw.rotation.x = 0.42 * open + 0.2 * chew * Math.abs(Math.sin(v * 8.5));
    const blink = bump(v, 2.0, 0.5) + bump(v, 4.4, 0.5) + bump(v, 6.3, 0.5) + bump(v, 8.4, 0.7);
    tt.eyes.scale.y = 1 - 0.9 * Math.min(1, blink);
    bit.group.visible = has > 0.05; bit.group.position.set(0.012 * u, -0.012 * u, 0.078 * u); bit.group.rotation.y = 0.9 + 0.2 * chew * Math.sin(v * 8.5);
    bit.group.scale.setScalar(0.55 * has);

    // the people
    const back = EASE.smooth(between(v, 9.3, 9.9));
    const seen = [
      Math.max(1 - between(v, 1.9, 2.3), between(v, 9.55, 9.95)),
      between(v, 2.15, 2.55) * (1 - between(v, 4.0, 4.4)),
      between(v, 4.3, 4.7) * (1 - between(v, 9.2, 9.6)),
      between(v, 5.55, 5.95) * (1 - between(v, 9.2, 9.6)),
    ];
    const tie = EASE.smooth(between(v, 6.05, 6.75));
    const holder = v < 2.15 ? 0 : v < 4.3 ? 1 : v < 6.2 ? 2 : v < 9.45 ? 3 : 0;
    who.forEach((p, i) => {
      const T = p.t; T.reset(); T.idle(t, LOOP); p.fade(seen[i]);
      T.group.position.copy(L(p.at[0], floor(p.at[1]), p.at[1])); T.group.rotation.y = p.yaw;
      T.face('smile', 1); T.blink(bump(v, 1.4 + i * 1.9, 0.2));
      if (i === 2) T.sit(1, 0.25 * u); else T.sit(1, (i === 1 ? 0.13 : i === 3 ? 0.05 : 0.075) * u);
      // when each holds the leaf out
      const hold = [1 - between(v, 1.7, 2.0) + between(v, 9.5, 9.9), 1, 1 - EASE.smooth(between(v, 5.45, 5.9)), EASE.smooth(between(v, 6.7, 7.0))][i];
      const lean = [0.22, 0.34, lerp(0.12, 0.42, hold), lerp(0.05, 0.22, hold)][i];
      T.lean(lean, 0); T.look(i === 2 ? lerp(0.1, 0.25, tie) : 0.05, -0.12 + 0.04 * Math.sin(v * 1.3 + i));
      const bitten = between(v, BITES[i], BITES[i] + 0.22) * (i === 0 ? 1 - back : 1);
      const hand = local(p, FOOD[0] - 0.062, FOOD[1], FOOD[2] + 0.012);
      T.arm('L', hand, Math.min(1, hold));
      if (i !== holder) return;
      lf.group.visible = hold * seen[i] > 0.3;
      T.group.updateMatrixWorld(true); tmp2.copy(T.handPos('L')); T.group.localToWorld(tmp2); group.worldToLocal(tmp2);
      lf.group.position.copy(tmp2);
      tmp.copy(L(FOOD[0] + 0.02, FOOD[1], FOOD[2])).sub(tmp2);
      lf.group.rotation.set(0, Math.atan2(tmp.x, tmp.z), 0); lf.group.rotateX(-Math.atan2(tmp.y, Math.hypot(tmp.x, tmp.z)));
      lf.blade.scale.setScalar((1 - 0.5 * bitten) * Math.min(1, seen[i] * 1.5));
    });
    // one red ribbon, always on whoever is the woman of the story
    const wearer = v < 2.15 || v > 9.57 ? 0 : v < 4.3 ? 1 : v < 6.4 ? 2 : 3;
    // the ribbon goes from grandmother's head to the child's, in her two hands
    const giving = v >= 6.05 && v < 6.75;
    who[giving ? 2 : wearer].t.head.getWorldQuaternion(turn); if (giving) turn.slerp(who[3].t.head.getWorldQuaternion(new THREE.Quaternion()), tie); group.getWorldQuaternion(bow.quaternion).invert().multiply(turn).multiply(tilt);
    // it is taken off and put on while the years go by
    const worn = Math.min(1, Math.abs(v - 2.15) / 0.2, Math.abs(v - 4.3) / 0.2, Math.abs(v - 9.57) / 0.2);
    bow.scale.setScalar(1.15 * worn); bow.visible = worn > 0.25;
    if (giving) {
      const a = headAt(who[2], new THREE.Vector3()), b = headAt(who[3], new THREE.Vector3());
      bow.position.copy(a).lerp(b, tie); bow.position.y += 0.07 * u * Math.sin(Math.PI * tie); bow.position.z += 0.05 * u * Math.sin(Math.PI * tie);
    } else headAt(who[wearer], bow.position);
    const reach = inOut(v, 5.95, 0.2, 6.75, 0.35);
    if (reach > 0) {
      const p = who[2], at = giving ? bow.position : headAt(who[v < 6.4 ? 2 : 3], tmp2);
      p.t.group.updateMatrix(); tmp.copy(at).applyMatrix4(p.t.group.matrix.clone().invert());
      p.t.arm('R', tmp, reach); if (v > 6.0) p.t.arm('L', tmp, reach);
    }
  } };
}
export const SCENES = { 'q-tortoise-century': make };
