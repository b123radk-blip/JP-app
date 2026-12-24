// いただく to receive (w1587290): a quiet tea room. 0-1.5 the tea master whisks; 1.5-2.1 the whisk rises and is set aside;
// 2.1-2.8 she turns the bowl and sets it between them; 2.8-4.0 the guest bows low, both hands on the mat; 4.0-4.6 he takes
// the bowl onto his palm; 4.6-5.2 lifts it to his forehead; 5.2-7.4 HELD: bowl raised, head bent, she bows slightly;
// 7.4-8.0 lowers and turns it twice; 8.0-8.8 drinks; 8.8-9.7 the bowl goes back to her. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { steam, glow, shadow } from './scene-kit.js';
import { paperWindow, wall, tatami, camellia, kettle, teaBowl, whisk, sash, kneel } from './q-tea-ceremony-parts.js';
const LOOP = 10, TILT = 0.17;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), U = 1.3 * u;
  const floor = (z) => 0.065 - z * Math.tan(TILT);                        // height (u) of the mat at depth z
  const mats = tatami(u); mats.position.copy(L(0.79, floor(0), 0)); mats.rotation.x = TILT; group.add(mats);
  const back = wall(u, 1.2, 1.2); back.position.copy(L(0.87, 0.62, -0.37)); group.add(back);
  const win = paperWindow(u, 0.27); win.group.position.copy(L(0.8, 0.7, -0.34)); group.add(win.group);
  const cam = camellia(u); cam.position.copy(L(0.4, 0.93, -0.3)); group.add(cam);
  const warm = glow(u, { color: 0xffb860, w: 0.9, h: 0.9 }); warm.position.copy(L(0.8, 0.7, -0.355)); group.add(warm);
  const ket = kettle(u); ket.position.copy(L(0.27, floor(0.17), 0.17)); group.add(ket);
  const st = steam(u, { w: 0.14, h: 0.36 }); st.position.copy(L(0.4, floor(0.17) + 0.15, 0.18)); group.add(st);

  const master = toy(U, { age: 'elder', hair: 'bun', hairColor: 'grey', outfit: 'dress', top: 0x8b7a9c, bottom: 0x7b6a8c, trim: 0xc9bcd4 });
  const guest = toy(U, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0x2d3550, bottom: 0x262c42, shoes: 0xd9d4c8, tie: 0x6a2f34 });
  const people = [
    { t: master, x: 0.42, z: 0.0, ry: 0.95, cloth: 0x7b6a8c, sock: 0xf2eee4 },
    { t: guest, x: 1.2, z: 0.02, ry: -1.12, cloth: 0x262c42, sock: 0x6a6e7c },
  ];
  for (const p of people) {
    p.drop = p.t.dims.hip - 0.115 * u;
    kneel(p.t, U, p.drop, p.cloth, p.sock);
    p.t.group.position.copy(L(p.x, floor(p.z), p.z)); p.t.group.position.y -= p.drop; p.t.group.rotation.y = p.ry; group.add(p.t.group);
    const sh = shadow(u, { w: 0.42, d: 0.26 }); sh.position.copy(L(p.x, floor(p.z) + 0.008, p.z + 0.03)); sh.rotation.x = TILT; sh.set(1); group.add(sh);
  }
  const obi = sash(U, 0xcdb27a, 0xe9e2d2); master.group.getObjectByName('torso').add(obi);
  const bowl = teaBowl(u); bowl.scale.setScalar(1.25); bowl.rotation.order = 'XZY'; group.add(bowl);
  const wh = whisk(u); group.add(wh);

  // a point of the scene -> the person's own frame
  const own = (p, v) => v.clone().sub(p.t.group.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -p.ry);
  const at = (x, y, z) => L(x, y, z), V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const P0 = at(0.67, floor(0.1) + 0.008, 0.1), P1 = at(0.82, floor(0.13) + 0.008, 0.13), PC = at(0.9, 0.3, 0.19), PR = at(0.75, 0.47, 0.2), PM = at(0.985, 0.545, 0.19);
  const tmp = new THREE.Vector3(), side = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const k = (a, b, e = EASE.smooth) => e(between(v, a, b));
    win.set(v / LOOP); st.set(0.95, (v / LOOP * 3) % 1); warm.set(0.28 + 0.03 * Math.sin(v / LOOP * Math.PI * 2));

    // the bowl's path
    const slide = k(2.15, 2.8), take = k(4.05, 4.6), up = k(4.6, 5.25), down = k(7.3, 7.65), sip = k(7.9, 8.2), unsip = k(8.7, 8.95), ret = k(8.9, 9.65);
    bowl.position.copy(P0).lerp(P1, slide).lerp(PC, take).lerp(PR, up).lerp(PC, down).lerp(PM, sip).lerp(PC, unsip).lerp(P0, ret);
    bowl.position.y += 0.05 * u * Math.sin(Math.PI * ret);
    const spin = Math.PI * (1 - k(2.1, 2.7)) + Math.PI * 4 * k(7.35, 7.9);                // turned so the finest side faces him
    bowl.rotation.set(0.42 + 0.14 * up * (1 - down), spin + 0.9 * k(2.1, 2.7) * (1 - ret) - 0.9 * ret * 0, 0);
    if (ret > 0) bowl.rotation.y = lerp(0.9 + 0, Math.PI, ret) + Math.PI * 4;
    bowl.rotation.z = -0.55 * sip * (1 - unsip);

    // whisk: stirring, then up and aside; back at the end
    const whisking = 1 - k(1.35, 1.6) + k(9.65, 9.95), lift = k(1.5, 1.85) - k(9.3, 9.65), aside = k(1.85, 2.2) - k(9.0, 9.4);
    const a = v * Math.PI * 2 * 2.4;
    tmp.copy(P0).add(V(0.022 * Math.cos(a) * whisking, 0.052, 0.016 * Math.sin(a) * whisking));
    tmp.lerp(at(0.66, 0.34, 0.14), lift).lerp(at(0.64, floor(0.22) + 0.005, 0.22), aside);
    wh.position.copy(tmp); wh.rotation.z = -0.3 * (1 - aside) + 0.05;

    // the master
    const M = people[0], m = M.t;
    m.reset(); m.idle(t, LOOP); m.face('smile', 0.6);
    const slight = inOut(v, 5.0, 0.6, 7.3, 0.6), work = 1 - k(2.8, 3.3) + k(8.9, 9.5);
    m.lean(0.16 * work + 0.08 * slight, 0); m.look(0.1, -0.25 * work - 0.32 * slight);
    m.blink(inOut(v, 5.6, 0.15, 6.9, 0.2) * 0.75 + inOut(v, 0.9, 0.08, 0.98, 0.1));
    const lap = (p, s) => new THREE.Vector3(s * 0.06 * U, p.drop + 0.135 * U, 0.09 * U);
    const onBowl = 1 - k(2.85, 3.25) + k(9.0, 9.4);
    m.arm('L', lap(M, 1), 1); m.arm('R', lap(M, -1), 1);
    const hold = own(M, side.copy(bowl.position).add(V(-0.055, 0.035, 0.05)));
    m.arm('L', lap(M, 1).lerp(hold, Math.min(1, onBowl)), 1);
    const grip = 1 - k(2.0, 2.3) + k(9.4, 9.65);
    const onWhisk = own(M, side.copy(wh.position).add(V(-0.01, 0.1, 0.0)));
    const rBowl = own(M, side.copy(bowl.position).add(V(-0.02, 0.04, -0.05)));
    const pushing = inOut(v, 2.2, 0.15, 2.85, 0.3);
    m.arm('R', lap(M, -1).lerp(onWhisk, Math.min(1, grip)).lerp(rBowl, pushing), 1);

    // the guest
    const Gp = people[1], g = Gp.t;
    g.reset(); g.idle(t, LOOP);
    const bow = inOut(v, 2.7, 0.5, 3.7, 0.35), reachOut = inOut(v, 3.95, 0.3, 4.3, 0.4);
    const rais = up * (1 - down), drink = sip * (1 - unsip);
    g.lean(0.95 * bow + 0.36 * reachOut + 0.14 * rais - 0.06 * drink + 0.2 * inOut(v, 8.9, 0.3, 9.2, 0.4), 0);
    g.look(0.05, -0.12 * (1 - bow) - 0.15 * bow - 0.4 * rais + 0.16 * drink, 0);
    g.face(bow + rais > 0.5 ? 'smile' : 'neutral', 1);
    g.blink(Math.min(1, inOut(v, 3.1, 0.2, 3.7, 0.2) + rais * 0.95 + drink * 0.9 + inOut(v, 1.2, 0.08, 1.28, 0.1)));
    const has = k(3.95, 4.35) * (1 - k(9.2, 9.6));
    const onMat = (s) => own(Gp, at(0.96 + 0.0 * s, floor(0.14) + 0.035, 0.08 + s * 0.085));
    const under = own(Gp, side.copy(bowl.position).add(V(0.02, -0.01, 0.045)));
    const beside = own(Gp, side.copy(bowl.position).add(V(0.085, 0.045, 0.02)));
    g.arm('L', lap(Gp, 1).lerp(onMat(1), Math.min(1, bow * 1.2)).lerp(under, has), 1);
    g.arm('R', lap(Gp, -1).lerp(onMat(-1), Math.min(1, bow * 1.2)).lerp(beside, has), 1);
    // the bowl rests on his left palm: where the arm cannot quite reach, the bowl goes to the hand, never the reverse
    const inHand = k(4.3, 4.6) * (1 - k(8.9, 9.15));
    if (inHand > 0) {
      g.handPos('L', tmp).applyAxisAngle(new THREE.Vector3(0, 1, 0), Gp.ry).add(g.group.position).sub(V(0.02, -0.012, 0.045));
      bowl.position.lerp(tmp, inHand);
      g.arm('R', own(Gp, side.copy(bowl.position).add(V(0.085, 0.045, 0.02))), 1);
    }
  } };
}
export const SCENES = { 'q-tea-ceremony': make };
