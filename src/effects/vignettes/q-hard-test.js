// テスト test; exam (w1079760): an exam hall under a jumping clock. In front a wild-haired student in glasses, waste
// paper heaped round his feet. Loop 10 s: 0-1.3 he chews his pencil; 1.3-2.4 turns the paper upside down; 2.5-4.0 holds
// it to the light; 4.1-5.8 ticks a box, rubs it out, ticks another; while a girl skips off to hand hers in (3.3-6.4);
// 5.9-9.0 both hands in his hair, sweating, steam from his ears; 9.0-10 back to the pencil.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { glow, fader, joined } from './scene-kit.js';
import { hall, frontDesk, smallDesk, chair, examPaper, pencil, wildHair, crumpled, tray, dropShape, TILT, BOXES } from './q-hard-test-parts.js';

const LOOP = 10, S = 1.14, ME = new THREE.Vector3(0.64, 0, -0.01);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const DESK = V(0.64, 0.375, 0.2), UP = V(1.02, 0.66, 0.2);        // the paper on the desk / held to the light

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  const room = hall(); root.add(room.g);
  const desk = frontDesk(); desk.position.set(DESK.x, 0, DESK.z);
  const fixed = new THREE.Group(); fixed.name = 'furniture'; fixed.add(desk);

  const me = toy(1, { age: 'adult', hair: 'curly', hairColor: 'brown', outfit: 'sweater', top: 0x2f4f8f, bottom: 0x39373f, glasses: true });
  me.group.position.copy(ME); me.group.scale.setScalar(S); root.add(me.group);
  me.head.add(wildHair(me.dims.headR, me.dims.headY, 0x5b3a26));
  const seatMe = chair(0.19 * S); seatMe.position.copy(ME); fixed.add(seatMe);

  const { g: exam, ticks } = examPaper(); const paper = new THREE.Group(); paper.name = 'paper'; paper.add(exam); paper.scale.setScalar(1.22); root.add(paper);
  const backlight = glow(1, { color: 0xfff0b8, w: 0.55, h: 0.45 }); root.add(backlight.mesh || backlight);

  const inHand = pencil(), inMouth = pencil(); root.add(inHand); me.head.add(inMouth);

  const heap = [];                                                  // waste paper round his feet
  const spots = [[0.3, 0.045, 0.24], [0.39, 0.05, 0.3], [0.48, 0.045, 0.21], [0.35, 0.11, 0.22], [0.43, 0.12, 0.25], [0.39, 0.18, 0.22], [0.57, 0.045, 0.33], [0.77, 0.045, 0.3],
    [0.86, 0.05, 0.24], [0.93, 0.045, 0.33], [0.84, 0.12, 0.26], [0.27, 0.04, 0.36], [0.68, 0.04, 0.37], [0.53, 0.11, 0.26], [0.99, 0.04, 0.22],
    [0.31, 0.17, 0.2], [0.35, 0.24, 0.2], [0.47, 0.18, 0.2], [0.9, 0.11, 0.3], [0.95, 0.1, 0.22]];
  const waste = many([[crumpled(1), 0xfbf8ef]], spots.length, 0.12); root.add(waste);
  spots.forEach(([x, y, z], i) => waste.set(i, x, y, z, 0.85 + rand(i, 1) * 0.3, rand(i, 2) * 6)); waste.commit();

  // the others
  const writers = [[0.33, -0.27, { hair: 'bob', top: 0x8a8f66, hairColor: 'brown' }]].map(([x, z, o]) => {
    const w = toy(1, { age: 'adult', outfit: 'sweater', bottom: 0x44424c, ...o }); w.group.position.set(x, 0, z); w.group.scale.setScalar(0.82); root.add(w.group);
    const d = smallDesk(); d.position.set(x, 0, z); fixed.add(d); return w;
  });
  const girl = toy(1, { age: 'adult', hair: 'ponytail', hairColor: 'chestnut', outfit: 'sweater', top: 0xd9734e, bottom: 0x3b4a63, skirt: true });
  girl.group.scale.setScalar(0.85); root.add(girl.group); const girlFade = fader(girl.group);
  const herDesk = smallDesk(); herDesk.position.set(1.05, 0, -0.25); fixed.add(herDesk);
  const hers = examPaper(); const herPaper = new THREE.Group(); herPaper.name = 'her-paper'; herPaper.add(joined(hers.g)); herPaper.scale.setScalar(0.5); root.add(herPaper);
  const stand = tray(); stand.position.set(1.35, 0, -0.02); fixed.add(stand); root.add(joined(fixed));

  const puff = [G.sphere(0.03), G.sphere(0.022, 0.028, 0.008, 0), G.sphere(0.019, -0.026, 0.004, 0), G.sphere(0.018, 0.006, 0.027, 0)];
  const fumes = many(puff.map((g) => [g, 0xffffff]), 6, 0.75); fumes.userData.flies = true; root.add(fumes);
  const sweat = many([[dropShape(), 0x4fb4ff]], 4, 0.6); sweat.userData.flies = true; root.add(sweat);
  const crumbs = many([[crumpled(2), 0xe8798a]], 6, 0.3); crumbs.userData.flies = true; root.add(crumbs);

  const mine = (p) => p.clone().sub(ME).divideScalar(S);           // plan -> his own frame

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const ease = (a, b) => EASE.smooth(between(v, a, b));
    // ---- clock: one jump a second ----
    room.hand.rotation.z = -(Math.floor(v) + EASE.smooth(Math.min(1, (v % 1) / 0.38))) * (Math.PI / 5);

    const hair = ease(5.9, 6.4) * (1 - ease(9.0, 9.45));
    const flip = ease(1.45, 2.15), back = ease(2.55, 3.1), lift = ease(2.55, 3.1) * (1 - ease(3.7, 4.1));
    const both = inOut(v, 1.15, 0.3, 2.3, 0.3), write = ease(3.95, 4.3) * (1 - ease(5.75, 5.95));
    const rub = inOut(v, 4.6, 0.3, 5.1, 0.3);

    me.reset(); me.idle(t, LOOP); me.sit(1, 0.19);
    me.lean(0.1 + 0.08 * write + 0.05 * both, -0.08 * lift);
    me.face(hair > 0.5 ? 'worried' : 'thinking', 1); me.blink(Math.max(bump(v, 0.9, 0.18), bump(v, 4.4, 0.18), bump(v, 7.4, 0.2), bump(v, 8.5, 0.18)));
    me.look(0.55 * lift + Math.sin(v * 9) * 0.03 * hair, -0.22 + 0.45 * lift - 0.1 * write - 0.05 * hair, 0.3 * inOut(v, 1.9, 0.3, 2.4, 0.3) - 0.14 * (1 - both) * (1 - hair) * (1 - write) - 0.1 * lift);

    // ---- the paper ----
    paper.position.lerpVectors(DESK, UP, lift); paper.position.x = lerp(DESK.x, UP.x, Math.sqrt(lift)); paper.position.y += 0.022 * (1 - lift) + 0.04 * bump(v, 1.45, 0.7);
    paper.rotation.set(lerp(-(Math.PI / 2 - TILT), -0.05, lift), 0, 0); paper.position.z += 0.012 * (1 - lift);
    exam.rotation.z = Math.PI * flip + Math.PI * back + Math.sin(v * 2.5) * 0.04 * lift;
    backlight.set(0.75 * lift, 0); const bl = backlight.mesh || backlight; bl.position.set(UP.x, UP.y, UP.z - 0.04); bl.visible = lift > 0.01;
    const t0 = ease(4.35, 4.55) * (1 - ease(4.75, 5.1)), t1 = ease(5.45, 5.65) * (1 - ease(9.4, 9.9));
    [t0, t1].forEach((k, i) => { ticks[i].visible = k > 0.01; ticks[i].scale.setScalar(Math.max(0.01, k)); });

    // ---- hands ----
    paper.updateMatrix();
    const onPaper = (x, y, z = 0.015) => V(x, y, z).applyMatrix4(paper.matrix);
    const gnaw = Math.abs(Math.sin(v * 11)) * 0.008 * inOut(v, 0.2, 0.2, 0.95, 0.2);
    const mouth = V(-0.15, 0.6 + gnaw, 0.27);                        // where the right hand holds the pencil to chew it
    const rest = V(0.49, 0.37, 0.27);
    // right hand (picture left): pencil at the mouth, the paper's edge, the boxes, the hair
    const spot = ease(4.95, 5.35), bx = lerp(BOXES[0][0], BOXES[1][0], spot), by = lerp(BOXES[0][1], BOXES[1][1], spot);
    const scratch = V(Math.sin(v * 38) * 0.012 * rub, Math.sin(v * 22) * 0.008 * write, 0);
    const pen = onPaper(bx, by, 0.012).add(V(-0.048, 0.036, 0.035)).add(scratch);
    const lie = V(0.425, 0.377, 0.235);
    const headAt = V(ME.x - 0.19, 0.735, 0.08);
    let R = mine(mouth.clone().add(ME).setX(ME.x + mouth.x));
    R.lerp(mine(onPaper(-0.15, -0.02)), both);
    R.lerp(mine(rest), ease(2.3, 2.6) * (1 - ease(3.95, 4.3)));
    R.lerp(mine(pen), write);
    R.lerp(mine(headAt.clone().add(V(0, Math.sin(v * 13) * 0.008, 0))), hair);
    R.lerp(mine(lie.clone().add(V(-0.02, 0.03, 0.03))), inOut(v, 9.0, 0.4, 9.45, 0.45));
    me.arm('R', [R.x, R.y, R.z], 1);
    // left hand: rests on the desk, takes the other edge, lifts the paper, the hair
    const lq = mine(V(0.83, 0.37, 0.27));
    lq.lerp(mine(onPaper(0.15, -0.02)), Math.max(both, ease(2.3, 2.55) * (1 - ease(3.95, 4.25))));
    lq.lerp(mine(V(ME.x + 0.19, 0.735 + Math.sin(v * 13 + 2) * 0.008, 0.08)), hair);
    me.arm('L', [lq.x, lq.y, lq.z], 1);

    // ---- the pencil: in his mouth while both hands are busy, shorter with every bite ----
    const len = lerp(1 - 0.1 * ease(0.4, 0.5) - 0.1 * ease(0.8, 0.9) - 0.1 * ease(2.0, 2.15) - 0.08 * ease(3.2, 3.35), 1, ease(9.3, 9.8));
    const toMouth = v > 1.2 && v < 3.95;
    inMouth.visible = toMouth; inHand.visible = !toMouth;
    inMouth.position.set(-0.04, me.dims.headY - me.dims.headR * 0.45, me.dims.headR * 1.1); inMouth.rotation.set(0, 0, Math.sin(v * 9) * 0.08); inMouth.scale.set(len, 1, 1);
    const hp = me.handPos('R').multiplyScalar(S).add(ME);
    const inkAt = onPaper(bx, by, 0.012).add(scratch);
    const chew = V(ME.x + 0.0, 0.615 + gnaw, 0.25);
    
    let a = chew, b = hp;                                           // a: the working end, b: where the hand is
    if (write > 0) { a = chew.clone().lerp(inkAt, write); b = hp; }
    const drop = ease(5.8, 6.05) * (1 - ease(9.42, 9.7));
    const dir = a.clone().sub(b).normalize(), mid = a.clone().addScaledVector(dir, -0.085 * len);
    dir.applyAxisAngle(V(0, 0, 1), Math.PI * rub);
    mid.z += 0.012 + 0.028 * write;
    inHand.position.lerpVectors(mid, lie, drop);
    inHand.quaternion.setFromUnitVectors(V(1, 0, 0), dir).slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(TILT, 0, 1.15, 'XYZ')), drop);
    inHand.scale.set(len, 1, 1);
    for (let i = 0; i < 6; i++) {
      const k = between(v, 4.75 + i * 0.05, 5.35 + i * 0.05), p = onPaper(BOXES[0][0], BOXES[0][1]);
      crumbs.set(i, p.x + (rand(i, 3) - 0.5) * 0.12 * k, p.y - 0.09 * k * k, p.z + 0.03 * k, k > 0 && k < 1 ? 0.11 * (1 - k * 0.5) : 0, k * 5);
    }
    crumbs.commit();

    // ---- sweat and steam ----
    const hot = Math.max(hair, 0.0);
    const boil = ease(6.1, 6.6) * (1 - ease(8.8, 9.2));
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? 1 : -1, k = (v * 0.8 + Math.floor(i / 2) / 3) % 1;
      fumes.set(i, ME.x + s * (0.19 + 0.12 * k), 0.7 + 0.24 * k * k, 0.1, boil * Math.sin(Math.PI * k) * (0.5 + 0.8 * k), s * k);
    }
    fumes.commit();
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? 1 : -1, k = ((v * 0.9 + i * 0.27) % 1), on = Math.max(hot, inOut(v, 3.0, 0.3, 5.4, 0.3) * (i < 1 ? 1 : 0));
      sweat.set(i, ME.x + s * (0.125 + 0.08 * k + (i > 1 ? 0.05 : 0)), 0.77 - (i > 1 ? 0.12 : 0) + 0.04 * k - 0.17 * k * k, 0.24, 1.1 * on * Math.min(1, Math.sin(Math.PI * k) * 2), s * (0.9 - k * 1.2));
    }
    sweat.commit();

    // ---- the others ----
    writers.forEach((w, i) => {
      w.reset(); w.idle(t + i, LOOP); w.sit(1, 0.16); w.lean(0.32, 0); w.look(0, -0.35); w.face('neutral', 1);
      const q = v * Math.PI * 2 * 2.2;
      w.arm('R', [-0.04 + Math.sin(q) * 0.03, 0.34, 0.17 + Math.cos(q * 2) * 0.01], 1); w.arm('L', [0.1, 0.34, 0.15], 1);
    });
    const gone = v > 7.5;                                           // she comes back to her seat unseen
    const stood = gone ? 0 : ease(3.3, 3.75), go = gone ? 0 : ease(3.8, 5.5), leave = gone ? 0 : ease(6.1, 6.9);
    girl.reset(); girl.idle(t, LOOP); girl.sit(1 - stood, 0.17);
    girl.group.position.set(lerp(1.05, 1.23, go) + 0.13 * leave, 0, lerp(-0.25, -0.1, go));
    girl.group.rotation.y = 0.9 * inOut(v, 3.75, 0.3, 5.3, 0.4) + 1.3 * ease(6.05, 6.35) * (gone ? 0 : 1);
    const skip = between(v, 3.8, 5.5);
    girl.hop(go > 0 && go < 1 ? Math.abs(Math.sin(skip * Math.PI * 3)) * 0.09 : 0);
    girl.legs(v * 2.2, inOut(v, 3.8, 0.2, 5.3, 0.2) + inOut(v, 6.1, 0.2, 6.7, 0.2));
    girl.face(stood > 0.5 ? 'smile' : 'neutral', 1); girl.look(0, lerp(-0.3, 0.05, stood));
    const raised = stood * (1 - ease(5.45, 5.75));
    const put = inOut(v, 5.45, 0.3, 5.9, 0.3);
    if (raised > 0) girl.arm('L', [0.24, 0.7, 0.06], raised);
    else if (put > 0) girl.arm('L', [0.14, 0.4, 0.14], put);
    girl.arm('R', [-0.05, 0.34, 0.17], 1 - stood);
    girlFade(gone ? ease(9.0, 9.7) : 1 - ease(6.4, 6.9));
    // her paper: on the desk, in her raised hand, then on the tray
    const held = girl.handPos('L').multiplyScalar(0.85).applyAxisAngle(V(0, 1, 0), girl.group.rotation.y).add(girl.group.position);
    const lay = V(1.05, 0.29, -0.12), onTray = V(1.35, 0.322, -0.02);
    const flat = 1 - stood, landed = gone ? 0 : ease(5.5, 5.8);
    herPaper.position.copy(lay).lerp(held.add(V(0.02, 0.05, 0.04)), stood).lerp(onTray, landed);
    herPaper.rotation.set(-Math.PI / 2 * Math.max(flat, landed) + 0.25 * landed, 0, 0.2 * stood * (1 - landed));
    herPaper.visible = !gone || v > 9.4;
    if (gone) { herPaper.position.copy(lay); herPaper.rotation.set(-Math.PI / 2, 0, 0); }
  } };
}
export const SCENES = { 'q-hard-test': make };
