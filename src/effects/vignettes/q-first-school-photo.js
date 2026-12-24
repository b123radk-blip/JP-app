// 入学 admission (w1465850): a spring morning at a school gate. A tiny girl with a brand-new red satchel nearly as big as she is
// stands hand in hand with her parents in their best clothes (held 0..3 and 9.6..10). A petal lands on her nose (3), the satchel
// pulls her backwards on her heels, arms rowing, and her mother's hand catches it as the camera clicks (4.3); they laugh, her father runs to the camera and back
// (4.9..6.3), a second, perfect click (6.6); she walks through the gate alone (7..8.4) and comes back to them (8.6..9.7).
import * as THREE from 'three';
import { acts, inOut, bump, lerp, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { still, pillow, ball } from './toy-people-kit.js';
import { toy } from './toy-people.js';
import { gy, ground, school, gate, cherry, petal, tripodCamera, satchel, schoolHat } from './q-first-school-photo-parts.js';
const LOOP = 10, GX = 0.79, FX = 0.47, MX = 1.11;
const ease = (v, a, b) => { const x = between(v, a, b); return x * x * (3 - 2 * x); };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(ground(u), 0.79, gy(0), 0);
  put(school(u), 0.86, gy(-0.42), -0.42);
  put(gate(u, 0.25, 1.36), 0, gy(-0.27), -0.27);
  put(cherry(u), 1.33, gy(-0.34), -0.34);
  const cam = tripodCamera(u); put(cam.group, 0.25, gy(0.24), 0.24); cam.group.scale.setScalar(0.92); cam.head.rotation.y = 0.55;

  const dad = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0x2b3148, bottom: 0x2b3148, glasses: true });
  const mum = toy(u, { age: 'adult', hair: 'bun', hairColor: 'brown', outfit: 'suit', skirt: true, top: 0xead9c4, bottom: 0xead9c4, shoes: 0x8a5a48, tie: 0xead9c4 });
  const girl = toy(u, { age: 'child', hair: 'bob', hairColor: 'black', outfit: 'dress', top: 0x253a78, bottom: 0x253a78, shoes: 0x3a2420 });
  group.add(dad.group, mum.group);
  const torsoOf = (t) => t.group.getObjectByName('torso');
  const chest = (t) => (t.dims.neck - t.dims.hip) / u;             // neck height above the hips, u
  const corsage = still(u, [...Array.from({ length: 7 }, (_, i) => [ball(0.016, i ? 0.018 * Math.cos(i) : 0, i ? 0.018 * Math.sin(i) : 0, i ? 0 : 0.01), i ? 0xff7a9c : 0xffe070]), [pillow(0.016, 0.05, 0.006, 0.7).translate(-0.012, -0.03, -0.004), 0x4f9a4a]], 'corsage', { glow: 0.45 });
  corsage.position.set(0.052 * u, (chest(mum) - 0.085) * u, 0.082 * u); torsoOf(mum).add(corsage);
  const tie = new THREE.Group(); tie.position.set(0, (chest(dad) - 0.03) * u, 0.082 * u); torsoOf(dad).add(tie);
  tie.add(still(u, [[pillow(0.04, 0.15, 0.012, 0.6).translate(0, -0.075, 0.004), 0xd8303e], [ball(0.018, 0, -0.004, 0.006), 0xb82030]], 'dad-tie', { glow: 0.35 }));

  // the girl tips about the back of her satchel: tip (the pivot) holds her, set back along her own -z
  const tip = new THREE.Group(); tip.name = 'girl-tip'; group.add(tip);
  const turn = new THREE.Group(); turn.name = 'girl-turn'; tip.add(turn); turn.add(girl.group);
  const bag = satchel(u), gc = chest(girl);
  bag.position.set(0, (gc - 0.1) * u, -0.135 * u); torsoOf(girl).add(bag);
  const front = [];
  for (const s of [-1, 1]) front.push([pillow(0.027, 0.15, 0.016, 0.5).rotateZ(s * 0.06).translate(s * 0.062, gc - 0.08, 0.072), 0xd81828],
    [pillow(0.062, 0.036, 0.016, 0.8).rotateZ(s * -0.35).translate(s * 0.032, gc - 0.012, 0.07), 0xffffff]);
  torsoOf(girl).add(still(u, front, 'straps-and-collar', { glow: 0.4 }));
  const hat = schoolHat(u, girl.dims.headR / u); hat.position.y = girl.dims.headY + girl.dims.headR * 0.42; hat.rotation.x = -0.16; girl.head.add(hat);

  const nose = new THREE.Mesh(petal(0.026 * u), new THREE.MeshBasicMaterial({ color: 0xff8fb6, side: THREE.DoubleSide })); nose.name = 'nose-petal'; group.add(nose);
  const N = 34, fall = many([[petal(0.015 * u), 0xffa8c8]], N, 0.7); fall.userData.flies = true; fall.name = 'petals'; group.add(fall);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    for (const p of [dad, mum, girl]) { p.reset(); p.idle(t, LOOP); }
    // petals: each falls a whole number of times per loop
    for (let i = 0; i < N; i++) {
      const f = (v / LOOP * (1 + (i % 2)) + rand(i, 1)) % 1, p = L(0.3 + 1.05 * rand(i, 2) - 0.1 * f + 0.04 * Math.sin(f * 12 + i), lerp(1.12, 0.07, f), -0.2 + 0.45 * rand(i, 3));
      fall.set(i, p.x, p.y, p.z, Math.min(1, 6 * f, 6 * (1 - f)), f * 9 + i);
    }
    fall.commit();

    // ---- the girl ----
    const over = ease(v, 3.75, 4.3) - ease(v, 5.5, 6.15), away = ease(v, 7.0, 8.0) - ease(v, 8.75, 9.6);
    const side = ease(v, 3.35, 3.8) - ease(v, 6.0, 6.4);           // turns to profile before she goes over
    const back = ease(v, 6.75, 7.1) - ease(v, 8.25, 8.65);
    const gz = lerp(0.02, -0.45, away) + 0.14 * side;
    const yaw = -1.3 * side + Math.PI * back;
    const P = 0.04 * side;                                         // pivot at her heels
    tip.position.copy(L(GX + P * Math.sin(-yaw) * 1 - 0.05 * over, gy(gz), gz));
    tip.rotation.z = (-0.4 + 0.05 * Math.sin(v * 9)) * over + 0.05 * bump(v, 3.55, 0.3);
    turn.position.set(-P * Math.sin(-yaw) * u, 0, 0); turn.rotation.y = yaw;
    const walking = bump(v, 7.0, 1.1) > 0.02 || bump(v, 8.75, 0.95) > 0.02;
    if (walking) girl.legs(v * 2.6, Math.min(1, 1.6 * (bump(v, 7.0, 1.1) + bump(v, 8.75, 0.95))));
    const sq = inOut(v, 3.05, 0.25, 3.8, 0.2), laugh = inOut(v, 4.55, 0.3, 5.7, 0.4);
    girl.face('thinking', sq); if (sq < 0.01) girl.face(laugh > 0 ? 'happy' : 'smile', 1);
    girl.blink(Math.max(0.7 * sq, bump(v, 1.6, 0.18), bump(v, 9.9, 0.1)));
    girl.look(0, -0.22 * sq, 0);
    // hands: in her parents' hands for the picture, out and waving while she sways
    const hold = 1 - inOut(v, 3.6, 0.3, 6.1, 0.4) - inOut(v, 6.75, 0.25, 9.6, 0.35);
    for (const [s, sx] of [['R', -1], ['L', 1]]) {
      girl.arm(s, [sx * 0.225 * u, 0.245 * u, 0.02 * u], Math.max(0, hold));
      if (over > 0.05) girl.arm(s, [sx * 0.21 * u, (0.34 + 0.04 * Math.sin(v * 11 + sx)) * u, 0.11 * u], over);
    }
    // ---- the petal on her nose ----
    const land = ease(v, 2.2, 3.05), off = ease(v, 3.85, 4.9);
    const nx = GX, ny = gy(gz) + (girl.dims.neck + girl.dims.headY) / u - 0.012, nz = gz + girl.dims.headR / u + 0.035;
    nose.position.copy(L(nx + 0.22 * (1 - land) + 0.04 * Math.sin((1 - land) * 9) + 0.1 * off, lerp(1.12, ny, land) + 0.22 * off - 0.1 * off * off, nz));
    nose.rotation.set(0.3, 0, (1 - land) * 7 + off * 5);
    nose.scale.setScalar(Math.min(between(v, 2.2, 2.45), 1 - between(v, 4.6, 4.9)) + 1e-4);

    // ---- the parents ----
    const watch = inOut(v, 3.8, 0.4, 6.2, 0.4), go = inOut(v, 7.1, 0.4, 9.2, 0.5);
    const run = ease(v, 4.95, 5.45) - ease(v, 5.75, 6.3), running = Math.min(1, 1.5 * (bump(v, 4.95, 0.5) + bump(v, 5.75, 0.55)));
    const dx = lerp(FX, 0.37, run), dz = lerp(0, 0.17, run);
    dad.group.position.copy(L(dx - 0.05 * go * (1 - run), gy(dz), dz));
    dad.group.rotation.y = -0.75 * bump(v, 4.95, 0.55) + 2.4 * bump(v, 5.75, 0.6) * 0 + 0.7 * bump(v, 5.7, 0.65) + 0.25 * go;
    if (running > 0.01) { dad.legs(v * 2.4, running); dad.lean(0.14 * running, 0); }
    tie.rotation.set(-1.0 * running, 0, running * (0.7 + 0.25 * Math.sin(v * 17)));
    mum.group.position.copy(L(MX + 0.07 * go, gy(0), 0)); mum.group.rotation.y = -0.35 * watch - 0.25 * go;
    mum.face(laugh > 0 || go > 0.3 ? 'happy' : 'smile', 1); dad.face(laugh > 0 ? 'happy' : 'smile', 1);
    dad.blink(bump(v, 2.4, 0.18)); mum.blink(bump(v, 1.1, 0.18));
    dad.look(0.5 * watch + 0.3 * go, -0.35 * watch - 0.15 * go); mum.look(-0.5 * watch - 0.3 * go, -0.35 * watch - 0.15 * go);
    dad.arm('L', [0.13 * u, 0.29 * u, 0.04 * u], Math.max(0, hold));
    mum.arm('R', [-0.12 * u, 0.29 * u, 0.04 * u], Math.max(0, hold));
    mum.arm('R', [-0.13 * u, 0.3 * u, 0.13 * u], watch);                 // steadies the satchel
    dad.arm('R', [-0.04 * u, 0.4 * u, 0.22 * u], bump(v, 5.3, 0.55));     // presses the shutter
    mum.arm('L', [0.04 * u, 0.6 * u, 0.2 * u], 0.8 * inOut(v, 4.5, 0.3, 5.4, 0.4));

    // ---- the camera: its little lamp blinks softly, turns green as the lens clicks ----
    const click = Math.max(bump(v, 4.2, 0.5), bump(v, 6.45, 0.5));
    cam.lamp.material.color.setHex(0x701818).lerp(new THREE.Color(0xff3a2a), 0.5 - 0.5 * Math.cos((v / LOOP) * 2 * Math.PI * 10)).lerp(new THREE.Color(0x6bff7a), Math.min(1, click * 1.5));
    cam.lamp.scale.setScalar(1 + 0.6 * click);
  } };
}
export const SCENES = { 'q-first-school-photo': make };
