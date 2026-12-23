// 痛い painful (w1432680): a moonlit bedroom. A sleepy man in pyjamas walks barefoot along a heavy wooden bed and catches
// his little toe on the bed leg (1.7 s): he stops, one beat of nothing, then it arrives (2.35): eyes squeezed, teeth
// gritted, shoulders up, he holds the foot and hops twice (2.7-3.9), sinks onto the bed (3.9-4.6) and holds it, rocking,
// while a deep red glow throbs at the toe (the key picture, 4.6-7.5). It ebbs, he breathes out, stands (8.2-9.1), and
// a soft fade takes him back to the start. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { room, bed, man, ache, TOE } from './q-ouch-toe-parts.js';

const LOOP = 10, SIZE = 1.08, HIT = 1.7, BEAT = 1.15, ANKLE = 0.033;
const mix = (a, b, k) => {
  const o = {};
  for (const key in a) o[key] = Array.isArray(a[key]) ? a[key].map((x, i) => lerp(x, b[key][i], k)) : lerp(a[key], b[key], k);
  return o;
};
// root: x, z in plan units; the rest in the man's own unit space (his left = +x, he faces +z)
const STAND = { x: 0.56, z: 0.035, yaw: 1.2, hipY: 0.318, fwd: 0.05, side: 0, shrug: 0,
  handL: [0.145, 0.33, 0.03], handR: [-0.145, 0.33, 0.03], footL: [0.055, ANKLE, 0], footR: [-0.055, ANKLE, 0],
  kneeL: [0.05, 0, 1], kneeR: [-0.05, 0, 1], toeL: [0.14, 0, 1], toeR: [-0.14, 0, 1], upL: [0, 1, 0], upR: [0, 1, 0],
  headYaw: -0.45, headPitch: -0.12, roll: 0 };
const HOP = { ...STAND, x: 0.67, z: 0.11, yaw: 0.3, hipY: 0.292, fwd: 0.5, side: 0.06, shrug: 0.032,
  handL: [0.035, 0.205, 0.19], handR: [-0.085, 0.215, 0.165], footL: [0.05, ANKLE, -0.01], footR: [-0.04, 0.215, 0.15],
  kneeR: [-0.6, 0.4, 1], toeR: [0.45, 0.05, 0.9], upR: [0, 1, -0.15], headYaw: -0.15, headPitch: 0.02, roll: 0.12 };
const SIT = { ...STAND, x: 0.925, z: 0.08, yaw: -0.12, hipY: 0.232, fwd: 0.3, side: 0.02, shrug: 0.03,
  handL: [0.04, 0.228, 0.19], handR: [-0.058, 0.255, 0.155], footL: [0.085, ANKLE, 0.165], footR: [-0.012, 0.232, 0.165],
  kneeL: [0.2, 0.6, 1], kneeR: [-1, 0.15, 0.25], toeR: [0.93, 0.06, 0.36], upR: [0, 0.62, -0.78], headYaw: 0.08, headPitch: 0, roll: 0.1 };
const UP = { ...STAND, x: 0.925, z: 0.15, yaw: 0.15, headYaw: 0, headPitch: 0 };

function walking(v) {
  const q = EASE.smooth(between(v, 0, HIT)) * 0.4 + between(v, 0, HIT) * 0.6, k = EASE.smooth(between(v, 0, 0.35)), p = lerp(-0.25, 0.75, q);
  const o = { ...STAND, x: lerp(0.27, STAND.x, q) };
  for (const [L, s] of [['L', 1], ['R', -1]]) {
    const f = 2 * Math.PI * (p + (s > 0 ? 0 : 0.5));
    o[`foot${L}`] = [s * 0.053, ANKLE + k * 0.045 * Math.max(0, Math.cos(f)) * (1 - between(v, HIT - 0.3, HIT)), k * 0.08 * Math.sin(f)];
    o[`hand${L}`] = [s * 0.145, 0.33 + 0.01 * k, 0.02 - s * 0.075 * k * Math.sin(2 * Math.PI * p)];
  }
  o.hipY += k * (0.007 * Math.cos(4 * Math.PI * p) - 0.007);
  return o;
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0, 0)); group.add(set);
  const wall = room(u), cot = bed(u); set.add(wall, cot);
  const guy = man(u); guy.t.group.scale.setScalar(SIZE); group.add(guy.t.group);
  const glow = ache(u), spread = ache(u); spread.name = 'ache-spread'; group.add(spread, glow);
  const toe = new THREE.Vector3(), mid = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const gone = inOut(v, 9.25, 0.35, 9.65, 0.3), w = v > 9.6 ? 0 : v;       // after the fade he is back at the start
    const hop = EASE.smooth(between(w, 2.35, 2.8)), sit = EASE.smooth(between(w, 3.85, 4.6)), rise = EASE.smooth(between(w, 8.2, 9.05));
    let P = walking(Math.min(w, HIT));
    P = mix(P, HOP, hop);
    const travel = between(w, 2.7, 3.9), jump = Math.abs(Math.sin(travel * Math.PI * 2));   // two hops toward the bed
    P.x += 0.14 * travel; P.hipY += 0.05 * jump - 0.02 * inOut(w, 2.65, 0.1, 2.75, 0.1);
    P.footL = [P.footL[0], P.footL[1] + 0.05 * jump, P.footL[2]];
    for (const key of ['footR', 'handL', 'handR']) P[key] = [P[key][0], P[key][1] + 0.04 * jump * hop, P[key][2]];
    P = mix(P, SIT, sit);
    P.hipY += 0.045 * bump(w, 3.85, 0.75);
    // rocking over the foot, in time with the throb
    const hurt = inOut(w, HIT + 0.25, 0.45, 7.3, 0.9), beat = 0.5 - 0.5 * Math.cos((2 * Math.PI * (w - HIT - 0.25)) / BEAT);
    const rock = inOut(w, 4.5, 0.6, 7.2, 0.8) * Math.sin((Math.PI * (w - 4.5)) / BEAT);
    P.fwd += 0.075 * rock; P.shrug += 0.008 * rock; P.roll += 0.05 * rock;
    const sigh = bump(w, 7.6, 0.8);
    P.shrug += 0.02 * sigh - 0.03 * EASE.smooth(between(w, 7.6, 8.2)) * sit; P.fwd -= 0.12 * EASE.smooth(between(w, 7.5, 8.2)) * sit; P.headPitch += 0.1 * sigh;
    if (rise > 0) { P = mix(P, UP, rise); P.fwd += 0.25 * bump(w, 8.2, 0.9); }
    const breath = 0.5 - 0.5 * Math.cos((2 * Math.PI * 4 * v) / LOOP);
    P.shrug += 0.004 * breath;

    const c = guy.t; c.reset();
    const pain = EASE.smooth(between(w, 2.3, 2.6)) * (1 - EASE.smooth(between(w, 7.3, 8.0)));
    if (pain > 0.02) { c.face('angry-effort', pain); c.blink(EASE.smooth(between(w, 2.3, 2.5)) * (1 - between(w, 7.7, 8.0))); }
    else if (w >= HIT && w < 2.3) { c.face('neutral', 1); }
    else { c.face('sleepy', w < HIT ? 0.55 : 0.4); c.blink(bump(w, 0.8, 0.25)); }
    c.look(P.headYaw, P.headPitch, P.roll);
    c.group.position.copy(L(P.x, 0, P.z)); c.group.rotation.y = P.yaw;
    guy.set(P); guy.fade(1 - gone);

    cot.position.x = 0.012 * u * wobble(w, HIT, 0.55, 8);
    cot.position.y = 0.004 * u * Math.abs(wobble(w, HIT, 0.45, 8));

    // the little toe: where it is now, then the glow round it
    const f = guy.parts[1].foot;
    c.group.updateMatrix(); f.updateMatrix();
    toe.set(TOE[0] * u, TOE[1] * u, TOE[2] * u).applyMatrix4(f.matrix).applyMatrix4(c.group.matrix);
    mid.set(-0.012 * u, -0.01 * u, 0.04 * u).applyMatrix4(f.matrix).applyMatrix4(c.group.matrix);
    const on = hurt * (1 - gone);
    glow.visible = spread.visible = on > 0.01;
    glow.position.copy(toe); glow.position.z += 0.03 * u; glow.scale.setScalar(0.21 + 0.1 * beat);
    glow.material.uniforms.k.value = on * (0.62 + 0.38 * beat);
    spread.position.copy(mid); spread.position.z += 0.025 * u; spread.scale.setScalar(0.29 + 0.24 * beat);
    spread.material.uniforms.k.value = on * (0.16 + 0.4 * beat);
  } };
}
export const SCENES = { 'q-ouch-toe': make };
