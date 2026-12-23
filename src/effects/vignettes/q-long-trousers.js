// ズボン trousers (w1074260): in a tailor's workshop a short man stands on a box in new green trousers that are far too
// long: thick folds over his feet, the empty ends down the box onto the floor. He lifts a leg, the end swings
// (0.6-1.9), takes a step, the end slaps (2.0-3.0). The tailor looks up at him, then at the ends (3.0-4.1), folds one
// leg up to the shoe (4.2-5.4) and pins it twice (5.4, 5.7). The man looks from the short leg to the endless one and
// stays looking (6.0-8.8). The pins come out and the leg unrolls (8.8-9.7). Loop 9.8 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { reach } from './toy-people-kit.js';
import { shadow, glow, mat, solid, rbox } from './scene-kit.js';
import { GREEN, trouserLeg, braces, tape, pin, workBox, mirror, furnish, stool } from './q-long-trousers-parts.js';
const LOOP = 9.8, MS = 1.2, BH = 0.17, BZ = 0.115;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const A = { hip: 0.32, hx: 0.049, leg: 0.147, stride: 0.085, ankle: 0.033 };   // the toy adult's legs
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', mustache: true, outfit: 'sweater', top: 0xf4f2ec, bottom: GREEN, shoes: 0xb4531f });
  man.group.scale.setScalar(MS); man.group.position.copy(L(0.64, BH, -0.05)); group.add(man.group);
  man.group.getObjectByName('torso').add(braces(u));
  const legs = [-1, 1].map((s) => { const l = trouserLeg(u); man.group.add(l.group); return { s, l }; });
  const box = workBox(u, 0.33, BH, 0.24); box.position.copy(L(0.64, 0, -0.06)); group.add(box);

  const tailor = toy(u, { age: 'adult', hair: 'bald-with-sides', hairColor: 'grey', glasses: true, outfit: 'sweater', top: 0xb0653a, bottom: 0x3d3a4a, shoes: 0x2a2024 });
  tailor.group.position.copy(L(1.1, 0, 0.1)); tailor.group.rotation.y = -1.0; group.add(tailor.group);
  tailor.group.getObjectByName('torso').add(tape(u));
  const st = stool(u, 0.095); st.position.copy(tailor.group.position); group.add(st);
  const mir = mirror(u); mir.position.copy(L(0.62, 0, -0.33)); group.add(mir);
  const floor = solid(u, mat.wood(u, 0x6a4128, { along: 'x' }), 'floor', rbox(1.38, 0.034, 0.66, 0.008)); floor.position.copy(L(0.86, -0.019, -0.09)); group.add(floor);
  const fur = furnish(u); fur.position.copy(L(0, 0, 0)); group.add(fur);
  const lamp = glow(u, { color: 0xffc870, w: 0.5, h: 0.5 }); lamp.position.copy(L(1.32, 0.92, -0.36)); group.add(lamp);
  for (const [x, w, d] of [[0.64, 0.66, 0.4], [1.09, 0.4, 0.3]]) { const s = shadow(u, { w, d }); s.position.copy(L(x, 0.004, 0)); group.add(s); s.set(0.55, 0); }
  const pins = [pin(u), pin(u)]; pins.forEach((p) => group.add(p));
  const inv = new THREE.Matrix4(), tmp = V(0, 0, 0);
  const bh = BH / MS, front = (BZ + 0.004) / MS;

  return { group, step(t) {
    const a = acts(ctx, t, LOOP), v = a.u < 0 ? 0 : a.v;
    const T = timeline(v, { fold: [4.25, 1.15], un: [8.85, 0.85], lift: [0.6, 0.35], drop: [1.55, 0.3] });
    const fold = T.fold - T.un, lift = T.lift - T.drop, step = inOut(v, 2.05, 0.4, 2.65, 0.4);
    man.reset(); man.idle(t, LOOP);
    const walk = Math.max(lift, step), phase = step > 0 ? 0.5 + between(v, 2.1, 3.0) : 0.5;
    man.legs(phase, walk);
    // the man's eyes: the lifted end, the tailor, the short leg, the long one
    const yaw = -0.35 * inOut(v, 0.6, 0.4, 2.8, 0.4) + 0.45 * inOut(v, 3.1, 0.5, 4.3, 0.4) + 0.4 * inOut(v, 5.0, 0.5, 6.3, 0.6) - 0.34 * inOut(v, 6.4, 0.6, 8.7, 0.6);
    const down = inOut(v, 0.6, 0.4, 2.9, 0.4) * 0.3 + inOut(v, 3.1, 0.5, 4.3, 0.4) * 0.2 + inOut(v, 4.5, 0.5, 8.8, 0.6) * 0.42 + inOut(v, 6.4, 0.6, 8.7, 0.6) * 0.2;
    man.lean(0.2 * inOut(v, 6.4, 0.6, 8.7, 0.6), 0);
    man.look(yaw, -down, -0.1 * inOut(v, 7.0, 0.5, 8.5, 0.5)); man.face(v > 6.2 && v < 8.9 ? 'thinking' : 'neutral', 1); man.blink(bump(v, 2.9, 0.2) + bump(v, 6.3, 0.2) + bump(v, 8.0, 0.2));
    man.arm('L', [0.2 * u, 0.38 * u, 0.04 * u], 0.6 * lift); man.arm('R', [-0.2 * u, 0.38 * u, 0.04 * u], 0.6 * lift);

    // the trouser legs follow the toy's own legs, then run on far past the foot
    let hemEnd = null, grab = null;
    for (const { s, l } of legs) {
      const f = 2 * Math.PI * (phase + (s > 0 ? 0 : 0.5));
      const hy = A.hip + walk * (0.006 * Math.cos(4 * Math.PI * phase) - 0.007);
      const H = V(s * A.hx, hy, 0), F = V(s * A.hx * 1.08, A.ankle + walk * A.stride * 0.55 * Math.max(0, Math.cos(f)), walk * A.stride * Math.sin(f));
      const { mid, end } = reach(H.clone(), F, A.leg, A.leg, V(s * 0.05, 0, 1));
      const up = end.y - A.ankle, sw = Math.sin(v * 8.5) * (s < 0 ? lift : lift * 0.15), slap = s < 0 ? bump(v, 2.3, 0.6) : bump(v, 2.7, 0.5) * 0.5;
      // long: [point, how much it rides the foot, how much it swings, how much the slap throws it]
      const tail = [
        [V(end.x, 0.052, 0.07), 1, 0, 0], [V(s * 0.068, 0.02, 0.082), 0.9, 0.1, 0.1], [V(s * 0.08, 0.02, front + 0.012), 0.8, 0.2, 0.2],
        [V(s * 0.1, -bh * 0.5, front + 0.028), 0.9, 0.6, 0.5], [V(s * 0.125, -bh + 0.03, front + 0.042), 1.2, 1, 1], [V(s * (s < 0 ? 0.22 : 0.15), -bh + 0.018, front + 0.09), 1.4, 1.2, 1.3],
        [V(s * (s < 0 ? 0.31 : 0.13), -bh + 0.017, front + 0.07), 1.5, 1.3, 1.6], [V(s * (s < 0 ? 0.35 : 0.07), -bh + 0.017, front + (s < 0 ? -0.01 : 0.13)), 1.5, 1.3, 1.7],
      ];
      const f1 = s > 0 ? fold : 0, hem = V(end.x, end.y + 0.008, end.z + 0.006);
      const pts = [H.clone().add(V(0, 0.025, 0)), mid.clone(), V(end.x, end.y + 0.05, end.z + 0.004)];
      tail.forEach(([p, ride, swing, thrown], i) => {
        p.y += up * ride * 1.3 + slap * thrown * 0.07; p.x += sw * swing * 0.04; p.z += sw * swing * 0.015 + slap * thrown * 0.02;
        if (s < 0) p.x -= lift * swing * 0.02;
        const k = THREE.MathUtils.smoothstep(f1, (7 - i) * 0.03, 0.78 + (7 - i) * 0.03);
        p.lerp(tmp.copy(hem).add(V(0, -0.004 * (i + 1) / 8, 0.001 * i)), k);
        if (k < 0.985) pts.push(p);
      });
      if (pts.length === 3) pts.push(hem);
      else if (f1 > 0) pts.push(V(end.x, end.y - 0.004, end.z + 0.012).lerp(pts[pts.length - 1], 1 - THREE.MathUtils.smoothstep(f1, 0.85, 1)));
      l.set(pts, 1 - f1);
      if (s > 0) { hemEnd = end; grab = pts[Math.min(pts.length - 1, 5)]; }
    }
    // where the tailor's hands go (scene group): on the loose end, then at the turned-up hem
    man.group.updateMatrix();
    const held = grab.clone().multiplyScalar(u).applyMatrix4(man.group.matrix);
    const cuffAt = V(hemEnd.x, hemEnd.y + 0.02, hemEnd.z + 0.05).multiplyScalar(u).applyMatrix4(man.group.matrix);
    tailor.reset(); tailor.idle(t + 1.3, LOOP);
    tailor.sit(1, 0.095 * u);
    const work = inOut(v, 3.85, 0.45, 5.95, 0.55);
    tailor.lean(0.12 + 0.4 * work, 0);
    const lookUp = inOut(v, 2.9, 0.4, 3.6, 0.4), ends = inOut(v, 3.5, 0.45, 6.0, 0.5), atHim = inOut(v, 6.2, 0.5, 8.6, 0.6);
    tailor.look(0.12 * atHim, -0.1 + 0.55 * lookUp - 0.3 * ends + 0.45 * atHim, 0); tailor.face(v > 6.3 && v < 8.6 ? 'smile' : 'neutral', 1); tailor.blink(bump(v, 1.7, 0.2) + bump(v, 6.9, 0.2));
    tailor.group.updateMatrix(); inv.copy(tailor.group.matrix).invert();
    const atHem = held.clone().lerp(cuffAt, THREE.MathUtils.smoothstep(v, 5.0, 5.3));
    for (const [side, dx] of [['L', 0.022], ['R', -0.022]]) {
      const p = atHem.clone().add(V(dx * u, 0, (0.02 + Math.abs(dx) * 0.4) * u));
      if (side === 'R') p.y += bump(v, 5.3, 0.3) * 0.03 * u + bump(v, 5.6, 0.3) * 0.03 * u;
      tailor.arm(side, p.applyMatrix4(inv), work);
    }
    pins.forEach((p, i) => {
      const k = EASE.back(between(v, 5.35 + i * 0.32, 5.6 + i * 0.32)) * (1 - between(v, 8.7, 8.95));
      const at = V(hemEnd.x + (i ? 0.028 : -0.028), hemEnd.y + 0.055, hemEnd.z + 0.058).multiplyScalar(u).applyMatrix4(man.group.matrix);
      p.position.copy(at); p.rotation.set(0, 0, i ? Math.PI - 0.25 : 0.25); p.scale.setScalar(Math.max(0.001, k * 0.85)); p.visible = k > 0.01;
    });
    lamp.set(0.6, v / LOOP);
  } };
}
export const SCENES = { 'q-long-trousers': make };
