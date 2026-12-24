// アルバイト part-time job (w1019420): a hot day before an amusement park. A giant fluffy pink rabbit waves, holds balloons,
// dances three steps while two children hug its legs (0-2.4). The clock reaches the hour, a chime (2.4): the children leave,
// the rabbit walks to a crate (2.8-3.8), sits down heavily (3.9), takes its head in both paws and lifts it off (4.6-6): inside
// is a red-faced student with glasses. The manager hands him a brown pay envelope (6.3-7), he bows, pats it, opens a thick
// text book on his knee. The times here are choreography time; the last picture holds about 7.1-9.5 s, soft fade, loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many, DROP } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { still, tube, ball } from './toy-people-kit.js';
import { fader, shadow, glow } from './scene-kit.js';
import * as P from './q-mascot-job-parts.js';
const LOOP = 10, DOWN = new THREE.Vector3(0, -1, 0);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (x, y, z) => L(x, y + P.gy(z), z);
  const add = (o, x, y, z) => { if (x !== undefined) o.position.copy(at(x, y, z)); group.add(o); return o; };
  const G0 = (x, y, z) => [x, y + P.gy(z), z], scenery = P.scenery(u, G0(0.37, 0, -0.22), G0(0.86, 0, 0), G0(1.32, 0, -0.26), G0(0.78, 0.6, -0.36));
  scenery.position.copy(L(0, 0, 0)); group.add(scenery);
  const wheel = P.bigWheel(u); add(wheel.spin, 0.78, 0.6, -0.36); add(wheel.cars, 0, 0, 0); wheel.cars.position.set(0, 0, 0);
  const clock = P.clockMoving(u); add(clock.minute, 1.32, 0.93, -0.22); add(clock.bell, 1.32, 1.045, -0.26);
  // the rabbit: hips -> torso, two arms, two legs; the head travels on its own
  const bunny = new THREE.Group(); bunny.name = 'bunny'; group.add(bunny);
  const hips = new THREE.Group(); hips.name = 'bunny-hips'; bunny.add(hips);
  hips.add(P.bunnyBody(u));
  const arms = [-1, 1].map((s) => { const a = P.bunnyArm(u); a.position.set(s * 0.13 * u, 0.215 * u, 0.02 * u); hips.add(a); return a; });
  const legs = [-1, 1].map((s) => { const t = new THREE.Group(); t.name = 'bunny-leg'; t.add(P.thigh(u)); const k = new THREE.Group(); k.name = 'bunny-knee'; k.add(P.shin(u)); k.position.y = -0.13 * u; t.add(k); hips.add(t); t.position.set(s * 0.078 * u, 0, 0); return { t, k, s }; });
  const head = new THREE.Group(); head.name = 'rabbit-head'; head.add(P.bunnyHead(u)); group.add(head);
  // the student inside: only the head of an adult toy shows
  const stu = toy(u, { age: 'adult', hair: 'short', hairColor: 'black', skin: 0xf4a890, glasses: 0x2a2630, outfit: 'tee', top: 0xf6f2ea });
  stu.group.getObjectByName('toy-limbs').visible = false; stu.group.getObjectByName('toy-torso').visible = false;
  stu.group.scale.setScalar(1.08); group.add(stu.group);
  const R = stu.dims.headR / u, hy = stu.dims.headY / u, wet = [];
  for (const [x, len, z] of [[-0.55, 0.3, 0.8], [-0.3, 0.42, 0.9], [-0.02, 0.3, 0.95], [0.27, 0.44, 0.9], [0.52, 0.28, 0.81]])
    wet.push([tube([[x * R, hy + R * 0.82, z * R * 0.78], [(x + 0.08) * R, hy + R * 0.6, z * R * 1.0], [(x - 0.03) * R, hy + R * (0.66 - len), z * R * 1.04]], 0.0055, 14), 0x18141a]);
  for (const s of [-1, 1]) wet.push([ball(R * 0.17, s * R * 0.56, hy - R * 0.22, R * 0.84, 1, 0.68, 0.3), 0xe85a50]);
  stu.head.add(still(u, wet, 'wet-hair'));
  const sweat = many(DROP(u, 0x8fd4ff), 3, 0.7); group.add(sweat);
  // children, manager and things
  const kids = [
    toy(u, { age: 'child', hair: 'ponytail', hairColor: 'chestnut', outfit: 'tee', top: 0xffc928, bottom: 0x4a6a9a }),
    toy(u, { age: 'child', hair: 'short', hairColor: 'black', outfit: 'tee', top: 0x3fb86a, bottom: 0x7a5a40, shorts: true })];
  kids.forEach((k) => { k.group.scale.setScalar(0.74); group.add(k.group); });
  const boss = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'grey', outfit: 'suit', top: 0x565a66, bottom: 0x45495a, mustache: true, tie: 0x2f7a6a });
  group.add(boss.group);
  const bunch = P.balloons(u); group.add(bunch);
  const pay = P.envelope(u); pay.scale.setScalar(1.2); group.add(pay);
  const book = P.textBook(u); group.add(book.group);
  const sh = shadow(u, { w: 0.44, d: 0.22 }), hb = shadow(u, { w: 0.4, d: 0.2 }); group.add(sh, hb);
  const fades = [bunny, head, stu.group, boss.group, ...kids.map((k) => k.group), bunch, pay, book.group].map(fader);
  const q = new THREE.Quaternion(), d = new THREE.Vector3(), tmp = new THREE.Vector3(), mix = (a, b, k) => a.clone().lerp(b, k);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), s0 = A.u < 0 ? 0 : A.v;
    const v = s0 < 7.1 ? s0 * 8.8 / 7.1 : s0 < 9.5 ? 8.8 + (s0 - 7.1) * 0.25 : 9.4 + (s0 - 9.5) * 1.2;   // beats run briskly, the last picture stays
    const T = timeline(v, { go: [2.8, 1.1], sit: [3.85, 0.45, 'in'], grab: [4.45, 0.45], lift: [4.95, 0.6], set: [5.55, 0.6], give: [6.35, 0.5], take: [6.95, 0.4], bow: [7.1, 0.3], open: [8.35, 0.45], part: [2.5, 0.5], leave: [2.9, 1.0] });
    const show = 1 - between(v, 2.3, 2.7), dance = inOut(v, 0.4, 0.3, 2.0, 0.3);
    const bow = bump(v, 7.1, 0.8), thump = wobble(v, 4.3, 0.6, 3);
    // where the rabbit stands: three dance steps, then to the crate
    const step = Math.sin((v - 0.4) * Math.PI / 0.55) * dance;
    const bx = lerp(0.68, 0.86, T.go) + step * 0.045, bz = lerp(0.07, 0.0, T.go);
    const walk = inOut(v, 2.8, 0.25, 3.65, 0.25), ph = v * 2.2;
    const hipY = lerp(0.265, P.BOXTOP + 0.06, T.sit) + Math.abs(step) * 0.035 + walk * Math.abs(Math.sin(ph * Math.PI * 2)) * 0.012 - thump * 0.018;
    bunny.position.copy(at(bx, 0, bz));
    hips.position.y = hipY * u; hips.rotation.set(bow * 0.3, 0, -step * 0.1 + walk * 0.06 * Math.sin(ph * Math.PI * 2));
    hips.scale.set(1 + thump * 0.05, 1 - thump * 0.06, 1);
    for (const g of legs) {
      const sw = walk * 0.45 * Math.sin(ph * Math.PI * 2) * g.s + (g.s > 0 ? Math.max(0, step) : Math.max(0, -step)) * -0.5;
      g.t.rotation.set(-1.45 * T.sit + sw, 0, g.s * 0.16 * T.sit);
      g.k.rotation.x = 1.45 * T.sit;
    }
    // neck, and the student's head on it
    const lean = hips.rotation.x, neck = at(bx, hipY + 0.28 * Math.cos(lean), bz + 0.28 * Math.sin(lean));
    const face = neck.clone().add(tmp.set(0, 0.09 * u, 0.02 * u + bow * 0.04 * u));
    stu.reset(); stu.idle(t, LOOP);
    stu.group.position.copy(face).y -= (stu.dims.neck + stu.dims.headY) * 1.08;
    stu.face('smile', 0.3 + 0.7 * between(v, 6.9, 7.3)); stu.blink(Math.max(bump(v, 6.1, 0.2), bump(v, 8.6, 0.2)));
    stu.look(-0.5 * inOut(v, 6.3, 0.3, 7.6, 0.3) + 0.12 * T.open, -0.3 * bow - 0.22 * T.open, 0);
    // the rabbit head: on the neck, up, then down on the ground at its side
    const on = neck.clone().add(tmp.set(-step * 0.02 * u, 0.165 * u, 0.01 * u));
    const up = on.clone().add(tmp.set(0.04 * u, 0.13 * u, 0.02 * u)), rest = at(1.2, 0.19, 0.03);
    head.position.copy(mix(mix(on, up, T.lift), rest, T.set));
    head.position.y += bump(v, 5.55, 0.6) * 0.07 * u;
    head.rotation.set(0, -0.3 * T.set, -step * 0.12 + 0.1 * T.lift * (1 - T.set) + wobble(v, 6.15, 0.6, 3) * 0.08);
    stu.group.visible = v > 4.9;
    // things in the paws
    const lap = at(bx + 0.07, P.BOXTOP + 0.125, bz + 0.18), envHome = at(bx - 0.145, 0.32, bz + 0.2);
    const pat = bump(v, 7.4, 0.4) + bump(v, 7.8, 0.4);
    // arms point from the shoulder to where the paw should be
    const aim = (i, target) => {
      const a = arms[i]; hips.updateMatrix(); bunny.updateMatrix(); tmp.copy(target).sub(bunny.position).applyMatrix4(hips.matrix.clone().invert()).sub(a.position);
      const len = tmp.length(); a.quaternion.copy(q.setFromUnitVectors(DOWN, d.copy(tmp).normalize())); a.scale.y = Math.min(1.3, Math.max(0.75, len / (0.225 * u)));
    };
    const wave = Math.sin(v * Math.PI * 3.2);
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      let p = at(bx + s * 0.2, hipY + 0.02, bz + 0.1);
      const high = i ? at(bx + 0.3 + 0.03 * wave, hipY + 0.34 + 0.06 * wave, bz + 0.1) : at(bx - 0.31, hipY + 0.25 + 0.035 * wave, bz + 0.1);
      p = mix(p, high, show);
      const side = tmp.set(s * 0.205 * u, -0.05 * u, 0.09 * u).clone().add(head.position);
      p = mix(p, side, T.grab * (1 - between(v, 6.15, 6.55)));
      if (i === 0) { p = mix(p, envHome.clone().add(tmp.set(-0.02 * u, -0.03 * u, -0.03 * u)), between(v, 6.5, 6.95)); }
      else p = mix(p, lap.clone().add(tmp.set(0.125 * u, 0, -0.015 * u)), between(v, 7.9, 8.4));
      if (i === 1 && pat) p = mix(p, envHome.clone().add(tmp.set(0.04 * u, 0, 0.04 * u)), Math.min(1, pat));
      aim(i, p);
    }
    // balloons: in the left paw, then tied to the cart
    const paw = at(bx - 0.31, hipY + 0.25 + 0.035 * wave, bz + 0.12);
    bunch.position.copy(mix(paw, at(0.33, 0.58, -0.13), EASE.smooth(T.part)));
    bunch.rotation.z = 0.06 * Math.sin((2 * Math.PI * 3 * t) / LOOP);
    // children hug his legs, then wave and go off to the left
    kids.forEach((k, i) => {
      const s = i ? 1 : -1, go = T.leave, hug = 1 - between(v, 2.45, 2.8);
      k.reset(); k.idle(t + i, LOOP);
      const x = lerp(0.68 + s * 0.2 + step * 0.03, 0.22 + i * 0.22, go);
      k.group.position.copy(at(x, 0, lerp(0.13, 0.17 - i * 0.05, go)));
      k.group.rotation.y = lerp(-s * 1.15, -1.4, between(v, 2.8, 3.1));
      k.legs(v * 2.6 + i * 0.5, inOut(v, 2.9, 0.2, 3.7, 0.2));
      k.face('smile', 1); k.look(0, 0.25 * hug, s * 0.15 * hug);
      k.arm('L', [0.09 * u, 0.29 * u, 0.15 * u], hug); k.arm('R', [-0.09 * u, 0.22 * u, 0.15 * u], hug);
      k.arm(i ? 'R' : 'L', [(i ? -0.2 : 0.2) * u, (0.44 + 0.03 * Math.sin(v * 14)) * u, 0.05 * u], inOut(v, 2.55, 0.2, 3.2, 0.2));
    });
    // the manager walks in with the envelope
    const come = between(v, 5.3, 6.35), away = between(v, 7.5, 8.5), bin = EASE.smooth(come) - EASE.smooth(away);
    boss.reset(); boss.idle(t, LOOP);
    boss.group.position.copy(at(lerp(0.24, 0.53, bin), 0, 0.1)); boss.group.rotation.y = lerp(lerp(1.35, 0.75, between(v, 6.0, 6.4)), -1.4, between(v, 7.4, 7.7));
    boss.legs(bin * 0.8, Math.max(inOut(v, 5.3, 0.2, 6.15, 0.2), inOut(v, 7.55, 0.2, 8.3, 0.2)));
    boss.face('smile', 1); boss.look(0.1, -0.15, 0); boss.lean(0.12 * T.give * (1 - T.take), 0);
    const carry = boss.group.position.clone().add(tmp.set(0.09 * u, 0.4 * u, 0.09 * u)), offer = at(bx - 0.17, 0.36, bz + 0.19);
    const hand = mix(carry, offer, T.give * (1 - between(v, 7.05, 7.55)));
    boss.arm('L', hand.clone().sub(boss.group.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -boss.group.rotation.y).add(tmp.set(-0.02 * u, -0.02 * u, 0)), between(v, 5.3, 5.6) * (1 - between(v, 7.15, 7.6)));
    const held = boss.handPos('L').applyAxisAngle(new THREE.Vector3(0, 1, 0), boss.group.rotation.y).add(boss.group.position).add(tmp.set(0.01 * u, 0.02 * u, 0.04 * u));
    pay.position.copy(mix(held, envHome, T.take)); pay.position.z += pat * 0.012 * u; pay.position.y += bow * -0.02 * u;
    pay.rotation.set(0, 0, lerp(0.35, 0.16, T.take) + wobble(v, 7.45, 0.5, 4) * 0.12);
    // the text book: beside the crate, then up onto the knee and open
    const up2 = between(v, 7.9, 8.35);
    book.group.position.copy(mix(at(bx + 0.17, 0.11, bz + 0.1), lap, EASE.smooth(up2)));
    book.group.rotation.set(lerp(1.4, 0.95, up2), 0, 0); book.open(T.open);
    book.group.visible = v > 6.6; book.group.scale.setScalar(1.15);
    // sweat, shadows, clock, wheel
    for (let i = 0; i < 3; i++) {
      const k = ((v * 0.9 + i / 3) % 1), s = i - 1 || 1;
      const on2 = v > 6.0 ? Math.min(1, (v - 6) * 3) * Math.sin(k * Math.PI) : 0;
      sweat.set(i, face.x + s * (0.115 + k * 0.01) * u, face.y + (0.04 - k * 0.09 - (i === 2 ? 0.04 : 0)) * u, face.z + 0.08 * u, on2 * 0.55, s * 0.25);
    }
    sweat.commit();
    sh.position.copy(at(bx, 0.004, bz)); sh.set(0.55);
    hb.position.copy(at(head.position.x / u - L(0, 0, 0).x / u, 0.004, 0.03)); hb.set(0.5 * T.set);
    const mt = between(v, 0, 2.4) - 1 + between(v, 9.4, 10);
    clock.minute.rotation.z = -mt * Math.PI;
    clock.bell.rotation.z = wobble(v, 2.4, 1.4, 4) * 0.55 * between(v, 2.4, 2.55);
    const w = (2 * Math.PI / 10) * (t / LOOP) * 1;
    wheel.spin.rotation.z = w;
    for (let i = 0; i < 10; i++) { const a = w + (i * Math.PI) / 5, c = at(0.78, 0.6, -0.36); wheel.cars.set(i, c.x + Math.cos(a) * 0.33 * u, c.y + Math.sin(a) * 0.33 * u, c.z, 1); }
    wheel.cars.commit();
    const f = Math.min(between(v, 0, 0.4), 1 - between(v, 9.55, 10));
    fades.forEach((fd, i) => fd(i === 3 ? f * between(v, 5.3, 5.6) * (1 - between(v, 8.15, 8.5)) : i === 2 ? (v > 4.9 ? f : 0) : (i === 4 || i === 5) ? f * (1 - between(v, 3.6, 3.95)) : i === 7 ? f * between(v, 5.3, 5.6) : i === 8 ? f * between(v, 6.6, 6.9) : f));
  } };
}
export const SCENES = { 'q-mascot-job': make };
