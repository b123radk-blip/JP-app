// 遊び play (w1542070): hide-and-seek in an old summer garden. 10 s: 0-1.8 a girl counts against a stone pillar while the
// boy ducks into a barrel (only his cap shows), mother slips behind the washing and the big grandfather steps behind a
// very thin birch; 2.2 she turns round; 3-7.4 (the key picture) she searches behind the smallest flower pot right beside
// him and shakes her head; 7.6-8.4 she pokes his belly; 8.4-9 laughter; 9-10 all step out again and she goes back.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { gy, lawn, hedge, birch, barrel, cap, washline, linen, pillar, pot, dungarees, pigtails, grandpaDress, finger } from './q-hide-and-seek-parts.js';

const LOOP = 10, H = 0.34;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (o, x, z, y = 0) => { o.position.copy(L(x, gy(z) + y, z)); group.add(o); return o; };
  at(lawn(u), 0, 0).position.copy(L(0, 0, 0));
  at(hedge(u), 0, -0.42);
  const tree = birch(u); at(tree.g, 0.8, 0.17);
  at(barrel(u, H), 0.32, 0.1);
  at(washline(u), 0, -0.17);
  const sheetG = at(linen(u), 0.565, -0.17, 0.922);
  at(pillar(u), 1.385, 0);
  at(pot(u), 1.02, 0.2);

  const girl = toy(u, { age: 'child', hair: 'short', hairColor: 'chestnut', outfit: 'tee', top: 0xf4c33e, bottom: 0x3f66a8, shoes: 0xd8434a, trim: 0xfff6e0 });
  girl.head.parent.add(dungarees(u)); girl.head.add(pigtails(u, 0x8a4a28));
  const boy = toy(u, { age: 'child', hair: 'short', hairColor: 'brown', outfit: 'tee', top: 0x3d7fd0, cap: 0xd8343a });
  const mum = toy(u, { age: 'adult', hair: 'bun', hairColor: 'brown', outfit: 'dress', top: 0x2f8f8a, shoes: 0x8a2c34 });
  const gramp = toy(u, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', outfit: 'tee', top: 0xf1e7d2, bottom: 0x6a5238, shoes: 0x4a2e22, mustache: true, trim: 0xf1e7d2 });
  const gd = grandpaDress(u); gramp.head.parent.add(gd.belly, gd.braces);
  group.add(girl.group, boy.group, mum.group, gramp.group);
  const lone = cap(u, 0xd8343a); group.add(lone);
  const count = finger(u, 0xffd2b0); girl.group.add(count);

  const V = new THREE.Vector3(), D = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const point = (who, side, m, dir) => { who.handPos(side, V); D.set(...dir).normalize(); m.quaternion.setFromUnitVectors(UP, D); m.position.copy(V).addScaledVector(D, 0.016 * u); };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { turn: [2.2, 0.55], search: [2.8, 1.0], toBelly: [7.2, 0.7], back: [8.85, 0.95], duck: [0.45, 0.6], popup: [8.8, 0.55], hideM: [0.3, 1.0], outM: [8.9, 0.9], hideG: [0.35, 1.3], outG: [9.05, 0.95] });
    for (const p of [girl, boy, mum, gramp]) { p.reset(); p.idle(t, LOOP); }
    sheetG.rotation.x = 0.035 * Math.sin((2 * Math.PI * 2 * t) / LOOP);

    // the girl: pillar -> turn -> the pot -> grandfather's belly -> pillar
    const s = T.search, p = T.toBelly, b = T.back;
    const gx = lerp(lerp(lerp(1.215, 1.17, s), 1.07, p), 1.215, b), gz = lerp(lerp(lerp(0, 0.12, s), 0.03, p), 0, b);
    girl.group.position.copy(L(gx, gy(gz), gz));
    let rot = lerp(Math.PI / 2, -0.15, T.turn);
    rot = lerp(lerp(lerp(rot, -0.82, s), -1.25, p), Math.PI / 2, b);
    girl.group.rotation.y = rot;
    const walking = inOut(v, 2.8, 0.2, 3.6, 0.2) + inOut(v, 7.2, 0.2, 7.7, 0.2) + inOut(v, 8.85, 0.2, 9.6, 0.2);
    if (walking > 0) girl.legs(v * 1.5, Math.min(1, walking));
    const atWall = 1 - T.turn + between(v, 9.45, 9.95);
    const bend = inOut(v, 3.6, 0.6, 5.3, 0.5) + 0.8 * inOut(v, 6.5, 0.4, 7.0, 0.35);
    girl.lean(0.27 * atWall + 0.46 * bend, 0);
    const shake = inOut(v, 5.5, 0.25, 6.3, 0.25) * Math.sin((v - 5.5) * Math.PI * 4);
    girl.look(shake * 0.55 + 0.25 * inOut(v, 2.75, 0.2, 3.0, 0.25), -0.34 * bend - 0.22 * atWall, 0);
    girl.face(v > 8.15 && v < 9.2 ? 'happy' : v > 3.6 && v < 7.2 ? 'thinking' : 'smile', 1);
    girl.blink(Math.max(atWall, bump(v, 2.7, 0.25), bump(v, 6.6, 0.2)));
    if (atWall > 0.01) girl.arm('L', [0.035 * u, 0.43 * u, 0.15 * u], Math.min(1, atWall));
    const counting = Math.min(1, atWall), beat = Math.max(bump(v, 0.25, 0.45), bump(v, 0.9, 0.45), bump(v, 1.55, 0.45));
    const poke = inOut(v, 7.75, 0.35, 8.35, 0.35), jab = bump(v, 8.05, 0.3);
    if (counting > 0.01) girl.arm('R', [-0.12 * u, (0.22 + 0.04 * beat) * u, -0.125 * u], counting);
    if (poke > 0) girl.arm('L', [0.035 * u, 0.3 * u, (0.15 + 0.03 * jab) * u], poke);
    count.visible = counting > 0.5 || poke > 0.5;
    if (poke > 0.5) point(girl, 'L', count, [0, 0.05, 1]); else if (count.visible) point(girl, 'R', count, [-0.3, 0.6 + beat, -0.7]);

    // the boy: half out of the barrel, then in; only the cap stays, peeping
    const hid = T.duck - T.popup, hop = bump(v, 0.45, 0.45);
    boy.group.visible = hid < 0.98;
    boy.group.position.copy(L(0.32, gy(0.1) + lerp(0.1, 0.01, hid) + 0.07 * hop, 0.1));
    boy.group.scale.set(lerp(1, 0.75, hid), lerp(1, 0.42, hid), lerp(1, 0.75, hid));
    boy.group.rotation.y = 0.35; boy.face('happy', 1);
    for (const [side, x] of [['L', 0.17], ['R', -0.17]]) boy.arm(side, [x * u, 0.34 * u, 0.04 * u], 1 - hid);
    const peep = 0.035 * (bump(v, 3.0, 0.9) + bump(v, 6.2, 0.9));
    lone.visible = !boy.group.visible;
    lone.position.copy(L(0.32, gy(0.1) + H - 0.025 + peep, 0.1)); lone.rotation.set(-0.06, 0.75 + 0.3 * wobble(v, 3.2, 1.2, 1.5), 0.16);

    // mother: peeps out, then slips behind the sheet; only her feet stay
    const hm = T.hideM - T.outM, mx = lerp(0.29, 0.59, hm);
    mum.group.position.copy(L(mx, gy(-0.34), -0.34));
    if ((v > 0.3 && v < 1.3) || (v > 8.9 && v < 9.8)) mum.legs(v * 1.6, 0.7);
    mum.face('smile', 1); mum.look(0.2, 0, 0);
    mum.group.rotation.y = 0.15;

    // grandfather: steps behind the birch, arms pressed to his sides, holding his breath, quite sure of himself
    const hg = T.hideG - T.outG, x = lerp(0.95, 0.785, hg);
    gramp.group.position.copy(L(x, gy(0), 0));
    if ((v > 0.35 && v < 1.65) || v > 9.05) gramp.legs(v * 1.4, 0.6);
    const still_ = hg * (1 - between(v, 8.05, 8.3)), laugh = inOut(v, 8.1, 0.25, 9.0, 0.4);
    for (const [side, ax] of [['L', 0.128], ['R', -0.128]]) gramp.arm(side, [ax * u, 0.265 * u, 0.005 * u], still_);
    const beam = inOut(v, 6.55, 0.35, 7.8, 0.3);
    gramp.lean(-0.05 * still_ - 0.04 * laugh, 0.02 * laugh * Math.sin(v * 28));
    gramp.look(0.34 * inOut(v, 3.5, 0.5, 7.9, 0.5), 0.1 * still_ + 0.08 * beam - 0.2 * bump(v, 8.1, 0.6), 0);
    gramp.face(beam > 0.5 || laugh > 0.3 ? 'happy' : 'smile', 1);
    gramp.blink(bump(v, 4.6, 0.2));
    const puff = 1 + 0.06 * still_ + 0.09 * wobble(v, 8.15, 0.9, 4);
    gd.belly.scale.setScalar(puff);
  } };
}
export const SCENES = { 'q-hide-and-seek': make };
