// しかし (w1505990): "I ran. HOWEVER, the train left." A station in the long evening light. A man runs from the left with
// all his might (0-2.8), reaches for the open door (2.6). HOWEVER the doors slide shut before his fingers (3.0-3.4), the
// train draws out, window after window past his face (3.8-5.6), and shrinks to a red light far off. His hat is blown off
// (4.2) and sails down crooked onto his head (6.4). Held to 9.5, arm still stretched; 9.5-10 the next train fades in.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { V3 } from './toy-people-kit.js';
import { glow, shadow, fader } from './scene-kit.js';
import { train, station, hat, briefcase, flap, FLOOR, DOOR, TRAINZ } from './q-however-train-parts.js';
const LOOP = 10, S = EASE.smooth, TILT = 0.17;
const own = (obj) => obj.traverse((o) => { if (o.material && !o.material.onBeforeCompile.toString().includes('amp')) o.material = o.material.clone(); });
const VP = { x: 1.26, y: 0.43, z: -0.34 };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0, 0)); group.add(set);
  const P = (x, y, z) => V3(x * u, y * u, z * u);
  set.add(station(u, VP));
  const tr = train(u); set.add(tr.group); const clones = new Map();
  tr.group.traverse((o) => { if (o.material) { if (!clones.has(o.material)) clones.set(o.material, o.material.clone()); o.material = clones.get(o.material); } });
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0xb89a6c, bottom: 0x4a3c34, tie: 0xd0342c, shoes: 0x2a1c18 });
  set.add(man.group); own(man.group);
  const tails = [-1, 1].map((s) => { const f = flap(u, 0xb89a6c, 0.25, 0.09, 0.14, 'coat' + s); f.mesh.position.set(s * 0.045 * u, 0.04 * u, -0.06 * u); man.torso ??= man.group.getObjectByName('torso'); man.torso.add(f.mesh); return f; });
  const tie = flap(u, 0xe03a2c, 0.27, 0.045, 0.085, 'tie'); man.group.add(tie.mesh);
  const kase = briefcase(u); man.group.add(kase);
  const lid = hat(u); set.add(lid);
  const shade = shadow(u, { w: 0.55, d: 0.11 }); shade.rotation.x = TILT; set.add(shade);
  const sun = glow(u, { color: 0xff9a40, w: 0.9, h: 0.55, power: 1.7 }); sun.position.copy(P(0.95, VP.y + 0.05, VP.z - 0.015)); set.add(sun);
  const far = glow(u, { color: 0xff2a18, w: 0.24, h: 0.24, power: 2.2 }); set.add(far);
  const dot = glow(u, { color: 0xff6050, w: 0.075, h: 0.075, power: 1.2 }); set.add(dot);
  const fadeT = fader(tr.group), fadeM = fader(man.group), fadeH = (own(lid), fader(lid));
  const head = V3(), rest = V3(), up = V3(), tmp = V3(), inv = new THREE.Quaternion();
  const gy = (z) => FLOOR - z * TILT;
  const mine = (x, y, z) => { tmp.set(x * u, y * u, z * u).sub(man.group.position).applyQuaternion(inv.copy(man.group.quaternion).invert()); return [tmp.x, tmp.y, tmp.z]; };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const back = v >= 9.75, w = back ? 0 : v;
    const fresh = between(v, 0, 0.3) * (1 - between(v, 9.45, 9.72));
    // the run: fast, then braking with the last big step
    const run = between(w, 0.05, 2.85), go = run < 0.75 ? run * 1.08 : lerp(0.81, 1, EASE.out((run - 0.75) / 0.25));
    const k = 1 - S(between(w, 2.45, 2.9)), z = lerp(0.08, 0.03, run), x = lerp(0.24, 0.72, go), phase = go * 3.25;
    const reach = S(between(w, 2.35, 2.85)), after = S(between(w, 5.4, 6.2));
    const hop = 0.035 * Math.abs(Math.sin(phase * Math.PI * 2)) * k;
    man.reset(); man.idle(t, LOOP);
    man.group.position.set(x * u, gy(z) * u, z * u); man.group.rotation.y = lerp(1.25, 1.1, reach); man.group.updateMatrix();
    man.legs(phase, k); man.hop(hop * u);
    const jolt = wobble(w, 3.4, 0.5, 4);
    man.lean(0.26 * k + 0.12 * reach * (1 - S(between(w, 3.4, 3.8))) + 0.09 + 0.04 * jolt, 0);
    const watch = S(between(w, 4.3, 5.2));
    man.look(-0.25 * (1 - reach) * k + 0.1 * watch - 0.45 * after, -0.02, 0.04 * after);
    man.face(w > 3.5 ? 'neutral' : 'angry-effort', w > 3.5 ? 1 : k * 0.55); man.blink(Math.max(bump(w, 3.55, 0.3), bump(w, 6.55, 0.35), bump(w, 8.1, 0.25)));
    const sw = Math.sin(phase * Math.PI * 2);
    // right hand keeps the briefcase; left hand stretches for the door and stays there
    man.arm('R', [-0.2 * u, (0.42 + 0.13 * sw * k - 0.08 * (1 - k)) * u, (0.02 + 0.2 * sw * k) * u], 1);
    if (reach < 0.99) man.arm('L', [0.14 * u, (0.55 - 0.14 * sw) * u, (0.06 - 0.21 * sw) * u], k);
    if (reach > 0.01) man.arm('L', mine(1.02, 0.66 - 0.015 * after, -0.045), reach);
    kase.position.copy(man.handPos('R')); kase.rotation.set(0.5 * sw * k, -Math.PI / 2 + 0.25, 0); kase.scale.setScalar(1.05);
    // coat tails and tie stream behind while he runs, and lift again in the train's wind
    const wind = Math.max(k, 0.8 * inOut(w, 3.9, 0.3, 5.5, 0.8));
    tails.forEach((f, i) => { f.mesh.rotation.x = lerp(-1.35, -0.05 + 0.1 * i, wind); f.U.ph.value = v * 14 + i * 1.7; f.U.amp.value = wind; });
    tie.mesh.position.set(0.05 * u, (0.55 + hop) * u, 0.05 * u); tie.mesh.rotation.set(lerp(-1.4, 0.45, wind), 0.35 * wind, 0); tie.U.ph.value = v * 17; tie.U.amp.value = wind;
    fadeM(fresh);
    shade.position.copy(P(x - 0.17, gy(z) + 0.004, z + 0.005)); shade.set(fresh);
    // the doors close before his fingers
    const shut = S(between(w, 2.95, 3.4));
    tr.doors.forEach(({ d, s }) => { d.position.x = (DOOR + s * lerp(0.205, 0.067, shut)) * u; d.scale.x = 1; });
    // the train draws out: first along the platform, then away into the distance
    const off = between(w, 3.8, 6.6), shift = 0.62 * Math.pow(Math.min(1, off / 0.6), 2) + 0.2 * Math.max(0, off - 0.6), s = 1 - 0.91 * S(between(w, 4.25, 6.5));
    const X = (px) => VP.x + (px + shift - VP.x) * s, Y = (py) => VP.y + (py - VP.y) * s, Z = VP.z + (TRAINZ - VP.z) * s;
    tr.group.position.copy(P(X(0), Y(0), Z)); tr.group.scale.setScalar(s);
    const returning = S(between(v, 9.45, 9.95));
    if (v > 9.45) { tr.group.position.copy(P(0, 0, TRAINZ)); tr.group.scale.setScalar(1); tr.doors.forEach(({ d, s: k2 }) => { d.position.x = (DOOR + k2 * 0.205) * u; }); fadeT(returning); }
    else fadeT(1);
    const lit = v > 9.45 ? 0 : S(between(w, 4.0, 4.6));
    far.position.copy(P(X(0.19), Y(0.32), Z + 0.03)); far.set(lit * (0.8 + 0.2 * Math.sin(v * 5)));
    dot.position.copy(far.position); dot.position.z += 0.002 * u; dot.set(lit);
    sun.set(0.55 + 0.25 * between(w, 5, 6.5) * (v > 9.45 ? 1 - returning : 1));
    // the hat: on his head, torn off, sailing, landing crooked
    set.updateWorldMatrix(true, false); man.group.updateWorldMatrix(true, true);
    const H = man.group.getObjectByName('head');
    head.set(0, (man.dims.headY + man.dims.headR * 0.62) * 1, 0); H.localToWorld(head); set.worldToLocal(head);
    const off2 = between(w, 4.15, 6.45), flying = off2 > 0 && off2 < 1, land = w >= 6.45 ? 1 : 0;
    lid.position.copy(head);
    let rz = -0.08 - 0.12 * k, rx = 0;
    if (flying) {
      const f = off2, air = Math.sin(Math.PI * Math.min(1, f * 1.0));
      lid.position.x += (0.24 * Math.sin(Math.PI * f) - 0.07 * Math.sin(Math.PI * 3 * f) * f) * u;
      lid.position.y += (0.27 * Math.sin(Math.PI * Math.min(1, Math.pow(f, 0.62))) + 0.015 * Math.sin(f * 17) * air) * u;
      rz = lerp(-0.08, 0.42, f) + 0.6 * Math.sin(f * 11) * air; rx = 0.14 + 0.2 * Math.sin(f * 8) * air;
    }
    if (land) { rz = 0.42 + 0.22 * wobble(w, 6.45, 0.6, 3); rx = -0.08; lid.position.x -= 0.025 * u; lid.position.y -= 0.014 * u + 0.015 * u * bump(w, 6.45, 0.2); }
    lid.rotation.set(rx, 0, rz); lid.scale.setScalar(0.95);
    fadeH(fresh);
  } };
}
export const SCENES = { 'q-however-train': make };
