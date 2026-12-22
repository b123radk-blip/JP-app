// 静か quiet (w1381820): din, then a long hush. The loop (10 s) starts and ends in the hush. 0-1 the dozing bird wakes,
// two friends fly in and the child takes up two cymbals; 1.35 and 2.15 CRASH, the birds scatter; 2.7-3.5 the cymbals go
// down on two stools; 3.6-4.2 a finger to the lips; 4.1-5.5 one bird glides back to the stump, folds its wings and by
// 6.4 dozes. From 6.4 to 10 nothing moves.
import * as THREE from 'three';
import { acts, timeline, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { cymbal, stool, stump, bird, finger, RAY } from './q-quiet-parts.js';

const LOOP = 10, CRASH = [1.35, 2.15], KX = 0.56, TOP = 0.165, PERCH = 0.27;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const kid = toy(u, { age: 'child', hair: 'bob', outfit: 'sweater', top: 0x22b59a, bottom: 0x4a5a90 }); group.add(kid.group);
  kid.group.position.copy(L(KX, 0, 0));
  const discs = [1, -1].map((s) => { const c = cymbal(u, `cymbal-${s > 0 ? 'L' : 'R'}`), st = stool(u, TOP, 'stool'); st.position.copy(L(KX + s * 0.215, 0, 0.06)); group.add(c, st); return { s, c, side: s > 0 ? 'L' : 'R' }; });
  const post = stump(u, PERCH); post.position.copy(L(1.14, 0, 0.02)); group.add(post);
  const tip = finger(u); kid.group.add(tip);
  const hero = bird(u, 0x4cb8ff, 0xfff2d8, 'bird'); group.add(hero);
  const friends = [
    { b: bird(u, 0xff7d9c, 0xffe6ea, 'pink'), home: L(0.96, 0, 0.27), away: L(0.98, 0.96, 0.05), turn: -0.55 },
    { b: bird(u, 0xffcb30, 0xfff5c8, 'gold'), home: L(1.3, 0, 0.23), away: L(1.36, 0.72, -0.05), turn: -0.8 },
  ];
  for (const f of friends) group.add(f.b);
  const rays = many(RAY(u), 12, 0.9); rays.name = 'crash-rays'; group.add(rays);
  const perch = L(1.14, PERCH, 0.03), high = L(1.28, 0.95, -0.05), v3 = new THREE.Vector3(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { unshh: [0, 0.35], reach: [0.2, 0.4], lift: [0.6, 0.45], down: [2.7, 0.65], free: [3.4, 0.4], shh: [3.65, 0.55] });
    kid.reset();
    // cymbals: 0 = held up, 1 = lying on the stools; the hands go to them (reach), carry them, and let go (free)
    const rest = 1 - T.lift + T.down, hold = T.reach - T.free;
    let hit = 0, open = 0;
    for (const c of CRASH) { hit = Math.max(hit, v < c ? EASE.in(between(v, c - 0.22, c)) : 1 - EASE.out(between(v, c + 0.08, c + 0.45))); open = Math.max(open, bump(v, c - 0.5, 0.32)); }
    const shake = bump(v, CRASH[0], 0.3) + bump(v, CRASH[1], 0.3);
    const shh = v < 1 ? 1 - T.unshh : T.shh;
    kid.lean(0.07 * shh);
    kid.face(shh > 0.5 ? 'neutral' : 'smile', 1); kid.blink(bump(v, 3.5, 0.2) + bump(v, 8.2, 0.22));
    kid.look(0.03 * shh, 0.04 * shh, 0);
    for (const { s, side } of discs) {
      const up = [s * lerp(0.2 + 0.015 * open, 0.05, hit), lerp(0.3, 0.262, hit), lerp(0.09, 0.15, hit)];
      const to = [lerp(up[0], s * 0.2, rest) * u, lerp(up[1], TOP + 0.055, rest) * u, lerp(up[2], 0.06, rest) * u];
      if (hold > 0) kid.arm(side, to, hold);
    }
    if (shh > 0) kid.arm('R', [0.008 * u, 0.368 * u, 0.152 * u], shh);
    kid.group.position.copy(L(KX, 0, 0)); kid.group.position.y += 0.006 * u * shake;
    for (const { s, c, side } of discs) {
      const a = lerp(0.98, 0.5, hit), n = v3.set(-s * Math.cos(a), 0, Math.sin(a)).lerp(new THREE.Vector3(0, -1, 0), rest).normalize();
      const held = kid.handPos(side).addScaledVector(n, 0.048 * u).add(kid.group.position);
      c.position.copy(held).lerp(L(KX + s * 0.215, TOP + 0.011, 0.06), EASE.smooth(rest));
      // hollow face inward while held, straight down on the stool (the red knob on top)
      c.quaternion.setFromEuler(new THREE.Euler(0, -s * (Math.PI / 2 - a), 0));
      c.quaternion.slerp(q.setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), rest);
      c.position.x += s * 0.008 * u * Math.sin(v * 80) * shake;
    }
    // the raised finger, from the mitten to the lips
    const hand = kid.handPos('R');
    kid.head.updateWorldMatrix(true, false); kid.group.updateWorldMatrix(true, false);
    const lips = kid.group.worldToLocal(kid.head.localToWorld(new THREE.Vector3(0, kid.dims.headY - 0.036 * u, kid.dims.headR * 1.12)));
    const way = lips.sub(hand), len = way.length();
    tip.visible = shh > 0.6; tip.position.copy(hand); tip.quaternion.setFromUnitVectors(Y, way.normalize());
    tip.scale.set(1, Math.min(1.5, len / (0.066 * u)), 1);

    // sound flying off each crash
    CRASH.forEach((c, k) => {
      const f = between(v, c, c + 0.5);
      for (let i = 0; i < 6; i++) {
        const ang = [0.3, -0.25, -0.8][i % 3], side = i < 3 ? 1 : -1, r = (0.17 + 0.16 * EASE.out(f) + 0.02 * k) * u;
        const x = side * Math.cos(ang) * r, y = Math.sin(ang) * r, p = L(KX, 0.3, 0.22);
        rays.set(k * 6 + i, p.x + x, p.y + y, p.z, f > 0 && f < 1 ? 1.25 * Math.sin(Math.PI * f) ** 0.5 : 0, Math.atan2(y, x));
      }
    });
    rays.commit();

    // the hero: startled off at the first crash, glides back, folds its wings, dozes
    const flee = EASE.smooth(between(v, CRASH[0] + 0.02, CRASH[0] + 0.85)), back = EASE.out(between(v, 4.1, 5.5));
    const away = v < 4.1 ? flee : 1 - back;
    hero.position.copy(perch).lerp(high, away); hero.position.y += 0.1 * u * Math.sin(Math.PI * between(v, 4.1, 5.5)) * (1 - back);
    hero.scale.setScalar(Math.max(0.001, 1.2 * (1 - 0.65 * away) * (1 - between(away, 0.75, 1))));
    hero.rotation.y = lerp(-0.5, 0.7, v < 4.1 ? flee : 0);
    const wing = v < 4.1 ? between(v, CRASH[0], CRASH[0] + 0.3) : 1 - between(v, 5.5, 5.95);
    const doze = v < 1 ? 1 - between(v, 0.1, 0.4) : timeline(v, { d: [5.95, 0.5] }).d;
    hero.userData.pose(wing, Math.sin(v * Math.PI * 6) * wing * (1 - between(v, 5.4, 5.7) * (v > 4 ? 1 : 0)), doze);

    // two friends: fly in at the start, pecking, then away at the crash
    friends.forEach((f, i) => {
      const come = EASE.out(between(v, 0.05 + 0.12 * i, 0.85 + 0.12 * i)), go = EASE.smooth(between(v, CRASH[0] + 0.02 + 0.05 * i, CRASH[0] + 0.9));
      const far = v < CRASH[0] ? 1 - come : go, there = come > 0 && go < 1;
      f.b.position.copy(f.home).lerp(f.away, far);
      f.b.scale.setScalar(there ? Math.max(0.001, (1 - 0.6 * far) * EASE.smooth(between(come, 0, 0.6)) * (1 - between(go, 0.7, 1))) : 0.001);
      f.b.rotation.y = lerp(f.turn, 0.6, go);
      const out = EASE.smooth(between(far, 0, 0.3));
      f.b.userData.pose(out, Math.sin(v * Math.PI * 7 + i * 2) * out, 0, 0.6 * bump(v, 0.95 + 0.1 * i, 0.25));
    });
  } };
}

export const SCENES = { 'q-quiet': make };
