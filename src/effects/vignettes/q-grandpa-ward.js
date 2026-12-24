// 入院 hospitalisation (w1465720): grandfather is staying in hospital, leg in plaster hung in a sling, drip and monitor
// beside him. 10 s: 0-2 the nurse brings a tray; 2-3.5 shakes up his pillow and checks the drip; 1.6-3.8 the
// granddaughter comes with a fruit basket, sets it on the bed; 3.8-4.9 sits; 5.2-6.8 draws a cat on his plaster while he
// bends to see; 6.8-8.2 he laughs, the leg swings, the nurse stops it with one finger; 8.2-9.4 he takes an apple as if
// nothing had been (held); 9.4-10 the visitors fade and come again.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { profile, radiusAt, AGES, DEPTH } from './toy-people-body.js';
import { still, tube, ball } from './toy-people-kit.js';
import { shadow, fader } from './scene-kit.js';
import { ward, hospitalBed, pillowPart, LEG, plasterLeg, catDrawing, dripStand, monitorCabinet, chair, basket, apple, tray, pen } from './q-grandpa-ward-parts.js';

const LOOP = 10, SEAT = 0.27, CAT = 0.23, HIP = [0.55, 0.44, 0.07], UP = 0.3;
const V = (x, y, z) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.position.copy(L(0, 0, 0)); world.rotation.x = 0.05; group.add(world);
  const at = (o, x, y, z, ry = 0) => { o.position.set(x * u, y * u, z * u); o.rotation.y = ry; world.add(o); return o; };
  at(ward(u), 0, 0, 0); at(hospitalBed(u), 0, 0, 0);
  const pil = at(pillowPart(u), 0.35, 0.67, -0.09, 0.15);
  // --- grandfather, propped up; his own legs are inside the bed ---
  const gp = toy(u, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', outfit: 'pyjamas', top: 0xa9d6f4, trim: 0xa9d6f4, mustache: true, shoes: 0xe4e8ea });
  at(gp.group, 0.43, 0.11, 0.02, 0.22);
  const P = profile(AGES.elder), H = AGES.elder.neck - AGES.elder.hip;
  const stripes = [-1.25, -0.82, -0.4, 0.4, 0.82, 1.25].map((a) => [tube([0.03, 0.35, 0.65, 0.92].map((k) => { const y = H * k, r = radiusAt(P, y) + 0.001; return [r * Math.sin(a), y, r * Math.cos(a) * DEPTH]; }), 0.006, 20), 0x3f74c0]);
  gp.group.getObjectByName('torso').add(still(u, stripes, 'stripes'));
  gp.head.add(still(u, [-1, 1].flatMap((s) => [-1, 0, 1].map((i) => [ball(0.017, s * 0.047 + i * 0.015, 0.178 - 0.004 * s * i, 0.116, 1.2, 0.65, 0.7, 12), 0xf6f4f0])), 'bushy-brows'));
  // --- the leg in plaster, the sling and its ropes ---
  const leg = plasterLeg(u); at(leg, ...HIP); leg.rotation.order = 'YZX';
  const drawing = catDrawing(u, CAT); leg.add(drawing);
  const sling = new THREE.Group(); at(sling, 0, 0, 0);
  sling.add(still(u, [[new THREE.TorusGeometry(0.063, 0.014, 8, 28).rotateY(Math.PI / 2), 0x4a8ab0]], 'sling-band'));
  const ropes = [0, 1].map(() => { const r = still(u, [[new THREE.CylinderGeometry(0.0045, 0.0045, 1, 8).translate(0, 0.5, 0), 0x8a7a5a]], 'rope'); r.geometry.scale(1, 1 / u, 1); world.add(r); return r; });
  at(dripStand(u), 0.66, 0, -0.27);
  world.add(still(u, [[tube([[0.592, 0.86, -0.27], [0.63, 0.65, -0.2], [0.6, 0.5, -0.02], [0.53, 0.45, 0.14]], 0.004, 30), 0xd8eef8]], 'drip-line'));
  const cab = at(monitorCabinet(u), 1.19, 0, -0.27, -0.12);
  at(chair(u, SEAT), 1.03, 0, 0.19, -1.0);
  // --- visitors ---
  const nurse = toy(u, { age: 'adult', hair: 'bun', hairColor: 'black', outfit: 'dress', top: 0x8fd4cc, bottom: 0x8fd4cc, shoes: 0xf8f8f4 });
  nurse.head.add(still(u, [[new THREE.CylinderGeometry(0.075, 0.092, 0.05, 28).translate(0, 0.27, 0.01), 0xfdfdfb], [new THREE.TorusGeometry(0.088, 0.008, 8, 28).rotateX(Math.PI / 2).translate(0, 0.252, 0.01), 0x3f8f80]], 'nurse-cap'));
  const girl = toy(u, { age: 'child', hair: 'ponytail', hairColor: 'chestnut', outfit: 'sweater', top: 0xf08a3c, bottom: 0xc84a5c, skirt: true, shoes: 0x7a4a30 });
  world.add(nurse.group, girl.group);
  const trayO = tray(u), bask = basket(u), app = apple(u), felt = pen(u); world.add(trayO, bask, app, felt);
  const finger = still(u, [[new THREE.CapsuleGeometry(0.01, 0.05, 4, 10).translate(0, 0.025, 0), 0xf9d2b0]], 'finger'); world.add(finger);
    at(shadow(u, { w: 1.0, d: 0.45 }), 0.62, 0.004, 0.02);
  const fades = [nurse.group, girl.group, trayO, bask, felt, drawing].map(fader);
  // plan point (u) -> arm target in a person's own frame
  const local = (p, who) => p.clone().sub(who.group.position.clone().divideScalar(u)).applyAxisAngle(Y, -who.group.rotation.y).multiplyScalar(u);
  const handAt = (who, side) => who.handPos(side).clone().applyAxisAngle(Y, who.group.rotation.y).add(who.group.position).divideScalar(u);

  return { group, step(t) {
    const C = acts(ctx, t, LOOP), v = C.u < 0 ? 0 : C.v;
    const T = timeline(v, { in: [0.1, 1.1, 'linear'], set: [1.2, 0.4], over: [1.65, 0.55, 'linear'], shift: [3.9, 0.45, 'linear'],
      come: [1.5, 1.7, 'linear'], basket: [3.25, 0.5], back: [3.95, 0.75, 'linear'], sit: [4.6, 0.45], draw: [5.3, 1.6, 'linear'], out: [9.45, 0.3], again: [9.7, 0.3] });
    const fresh = v > 9.72, show = fresh ? T.again : 1 - T.out;
    const laugh = inOut(v, 6.95, 0.25, 7.9, 0.35), ha = Math.sin(v * Math.PI * 6) * laugh;
    // --- the leg: swings when he laughs, held still by one finger ---
    const stop = fresh ? 0 : timeline(v, { a: [7.6, 0.12] }).a;
    const swing = fresh ? 0 : (v > 6.95 ? Math.sin((v - 6.95) * Math.PI * 3.6) * 0.16 * between(v, 6.95, 7.2) * (1 - stop) : 0);
    const angle = UP + swing;
    leg.rotation.set(0, -0.2, angle); leg.updateMatrix();
    const onLeg = (x, y, z) => V(x * u, y * u, z * u).applyMatrix4(leg.matrix).divideScalar(u);
    const ankle = onLeg(LEG.len - 0.055, 0, 0);
    sling.position.copy(ankle).multiplyScalar(u); sling.rotation.z = angle;
    ropes.forEach((r, i) => {
      const a = ankle.clone().add(V(0, 0.062, i ? -0.028 : 0.028)), d = V(0.93, 0.92, 0.04).sub(a);
      r.position.copy(a).multiplyScalar(u); r.scale.y = d.length() * u; r.quaternion.setFromUnitVectors(Y, d.normalize());
    });
    // --- the nurse ---
    nurse.reset(); nurse.idle(t, LOOP); nurse.face('smile', 1);
    const start = V(1.33, 0, -0.14), atCab = V(1.0, 0, -0.14), atPil = V(0.64, 0, -0.22), atLeg = V(0.74, 0, -0.17);
    const n = fresh ? start.clone() : start.clone().lerp(atCab, T.in).lerp(atPil, T.over).lerp(atLeg, T.shift);
    const walking = fresh ? 0 : Math.max(inOut(v, 0.1, 0.15, 1.05, 0.15), inOut(v, 1.65, 0.12, 2.08, 0.12), inOut(v, 3.9, 0.12, 4.23, 0.12));
    const goRight = between(v, 3.8, 3.95) - between(v, 4.3, 4.5), goLeft = 1 - between(v, 1.2, 1.4) + between(v, 1.6, 1.75) - between(v, 2.05, 2.25);
    const toPil = between(v, 2.05, 2.25) - between(v, 3.0, 3.2), toDrip = between(v, 3.0, 3.2) - between(v, 3.7, 3.85);
    nurse.group.position.copy(n).multiplyScalar(u); nurse.group.rotation.y = fresh ? -1.2 : -1.2 * goLeft + 1.2 * goRight - 0.7 * toPil - 0.4 * toDrip - 0.15 * between(v, 4.3, 4.6);
    nurse.legs(v * 1.9, walking);
    const carrying = fresh ? 1 : 1 - timeline(v, { a: [1.5, 0.3] }).a;
    const front = V(0, 0.42, 0.19).applyAxisAngle(Y, nurse.group.rotation.y).add(n), onCab = V(1.13, 0.43, -0.22);
    const tr = fresh ? front : front.clone().lerp(onCab, T.set);
    trayO.position.copy(tr).multiplyScalar(u); trayO.rotation.y = nurse.group.rotation.y * (1 - (fresh ? 0 : T.set));
    for (const [side, s] of [['L', 1], ['R', -1]]) nurse.arm(side, local(tr.clone().add(V(s * 0.085, 0, 0).applyAxisAngle(Y, trayO.rotation.y)), nurse), carrying);
    const shake = fresh ? 0 : inOut(v, 2.1, 0.25, 2.8, 0.25), sw = Math.sin(v * Math.PI * 7) * shake;
    pil.position.set((0.35 + 0.008 * sw) * u, (0.67 + 0.022 * Math.abs(sw)) * u, -0.09 * u); pil.scale.set(1 - 0.06 * sw, 1 + 0.1 * sw, 1 + 0.25 * shake);
    if (shake > 0) for (const [side, dy] of [['R', 0.07], ['L', -0.03]]) nurse.arm(side, local(V(0.46, 0.66 + dy + 0.03 * sw, -0.14), nurse), shake);
    const check = fresh ? 0 : inOut(v, 3.05, 0.25, 3.55, 0.25);
    if (check > 0) nurse.arm('L', local(V(0.62, 0.9, -0.26), nurse), check);
    const hold = fresh ? 0 : inOut(v, 7.3, 0.3, 8.3, 0.4);
    const touch = onLeg(LEG.len - 0.1, LEG.r + 0.006, -0.01);
    if (hold > 0) nurse.arm('R', local(touch.clone().add(V(0.02, 0.07, -0.05)), nurse), hold);
    finger.visible = hold > 0.85;
    if (finger.visible) { finger.position.copy(handAt(nurse, 'R')).multiplyScalar(u); finger.quaternion.setFromUnitVectors(Y, V(-0.02, -0.07, 0.05).normalize()); finger.scale.set(1, 1.3, 1); }
    const brow = fresh ? 0 : inOut(v, 7.6, 0.2, 8.5, 0.3);
    if (brow > 0.05) nurse.face('thinking', brow);
    nurse.look(toPil * 0.1 - 0.3 * between(v, 4.4, 4.8) * (fresh ? 0 : 1), -0.15 * shake + 0.2 * check - 0.25 * bump(v, 3.55, 0.35) - 0.12 * between(v, 4.6, 5) * (fresh ? 0 : 1), 0.1 * brow);
    nurse.blink(bump(v, 1.4, 0.2) + bump(v, 4.6, 0.2) + bump(v, 8.9, 0.2));
    // --- the granddaughter ---
    girl.reset(); girl.idle(t, LOOP); girl.face('smile', 1);
    const door = V(1.44, 0, 0.34), bedside = V(0.63, 0, 0.33), seat = V(1.01, 0, 0.2);
    const g = fresh ? door.clone() : door.clone().lerp(bedside, EASE.smooth(T.come)).lerp(seat, EASE.smooth(T.back));
    const gWalk = fresh ? 0 : Math.max(inOut(v, 1.5, 0.2, 3.0, 0.2), inOut(v, 3.95, 0.15, 4.5, 0.2));
    const face = fresh ? -1.3 : -1.3 - 0.9 * inOut(v, 3.1, 0.3, 3.8, 0.2) + 2.3 * inOut(v, 3.9, 0.15, 4.45, 0.3) + 0.35 * between(v, 4.6, 5);
    girl.group.position.copy(g).multiplyScalar(u); girl.group.rotation.y = face;
    girl.legs(v * 2.6, gWalk); if (!fresh) girl.sit(T.sit, SEAT * u);
    const set = fresh ? 0 : T.basket, holdB = fresh ? 1 : 1 - timeline(v, { a: [3.75, 0.3] }).a;
    const carried = V(-0.13, 0.27, 0.07).applyAxisAngle(Y, face).add(g), onBed = V(0.4, 0.4, 0.2);
    const b = carried.clone().lerp(onBed, set); b.y += 0.05 * Math.sin(set * Math.PI);
    bask.position.copy(b).multiplyScalar(u);
    girl.arm('R', local(b.clone().add(V(0.01, 0.15, 0)), girl), holdB);
    // drawing
    const draw = fresh ? 0 : T.draw, busy = fresh ? 0 : inOut(v, 4.95, 0.35, 6.95, 0.35);
    const tip = V(0, 0, 0);                                           // the hand moves smoothly, not stroke by stroke
    for (let i = -3; i <= 3; i++) tip.add(drawing.userData.draw(Math.min(1, Math.max(0, draw + i * 0.035))));
    drawing.userData.draw(draw); tip.divideScalar(7).applyMatrix4(leg.matrix).divideScalar(u);
    const shoulder = V(-0.072, 0.4, 0).applyAxisAngle(Y, face).add(g);
    const grip = tip.clone().add(shoulder.clone().sub(tip).normalize().multiplyScalar(0.092)).add(V(0, 0.005, 0.02));
    if (busy > 0) girl.arm('R', local(grip, girl), busy);
    felt.visible = busy > 0.4;
    { const h = handAt(girl, 'R'), d = tip.clone().sub(h).normalize(); felt.quaternion.setFromUnitVectors(Y, d.clone().negate()); felt.position.copy(h.addScaledVector(d, 0.092)).multiplyScalar(u); }
    girl.look(-0.25 * busy + 0.35 * between(v, 6.9, 7.2) * (fresh ? 0 : 1), -0.15 * busy + 0.1 * between(v, 7, 7.3) * (fresh ? 0 : 1), 0);
    girl.blink(bump(v, 2.4, 0.2) + bump(v, 8.6, 0.2));
    // --- grandfather ---
    gp.reset(); gp.idle(t, LOOP);
    const peer = fresh ? 0 : inOut(v, 5.5, 0.6, 6.75, 0.35), take = fresh ? 0 : inOut(v, 8.05, 0.4, 9.4, 0.45);
    gp.face(laugh > 0.3 ? 'happy' : 'smile', laugh > 0.3 ? Math.min(1, 0.4 + laugh) : 1);
    gp.lean(-0.24 + 0.22 * peer - 0.08 * laugh + 0.05 * ha, 0.3 * peer); gp.hop(0.008 * Math.abs(ha));
    const watch = fresh ? 0 : inOut(v, 2.9, 0.4, 4.6, 0.4);
    gp.look(0.15 * watch + 0.45 * peer - 0.2 * bump(v, 2.2, 0.9) + 0.25 * take, -0.1 - 0.2 * peer + 0.18 * laugh, 0.1 * ha);
    gp.blink(bump(v, 0.7, 0.2) + bump(v, 4.3, 0.2) + bump(v, 8.0, 0.2));
    for (const [side, s] of [['R', -1], ['L', 1]]) gp.arm(side, [(s > 0 ? 0.03 : -0.11) * u, (0.34 + 0.02 * laugh) * u, 0.13 * u], 1);
    const reachB = fresh ? 0 : inOut(v, 8.05, 0.4, 8.55, 0.4), lift = fresh ? 0 : inOut(v, 8.5, 0.45, 9.45, 0.4);
    const pick = onBed.clone().add(V(-0.01, 0.09, 0));
    if (reachB > 0) gp.arm('R', local(pick, gp), reachB);
    if (lift > 0) gp.arm('R', local(V(0.27, 0.57, 0.22), gp), lift);
    const got = !fresh && v > 8.45 && v < 9.6;
    const ap = b.clone().add(V(-0.01, 0.08, 0.015)); if (got) ap.lerp(handAt(gp, 'R').add(V(0, 0.022, 0.035)), EASE.smooth(between(v, 8.45, 8.9)));
    app.position.copy(ap).multiplyScalar(u);
    // --- the monitor's calm wave, the fade ---
    cab.userData.beat(0.5 - 0.5 * Math.cos(t * Math.PI * 2 * 3 / LOOP));
    fades.forEach((f) => f(show));
    app.visible = got || show > 0.5; if (show < 0.5) finger.visible = false;
  } };
}
export const SCENES = { 'q-grandpa-ward': make };
