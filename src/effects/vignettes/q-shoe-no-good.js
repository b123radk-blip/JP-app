// だめ no good (w1409110): この靴はもうだめです. A cobbler's bench under a warm lamp and a much loved old boot with a hole in
// its toe and its sole gaping like a mouth. 0.4-2.3 a nail is knocked in: the mouth shuts, the heel end springs open instead;
// 2.4-4.3 glue, pressed, let go: it yawns open again; 4.4-5.2 thread: it bursts and a button flies; 5.3-6.4 grey tape round
// everything, a hopeful pause; 6.5 the heel falls off, the shaft flops over, dust puffs from the hole. 7.0 the hands stop in
// the air; 7.7-9.4 HOLD: the forearms make a big X, no good. 9.4-10 all comes back. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { glow, mat, rbox, solid } from './scene-kit.js';
import { soleParts, heel, vamp, shaft, thread, tape, hammer, nail, brush, tapeRoll, spool, button, bench, clutter, workLamp, rolledSleeve } from './q-shoe-no-good-parts.js';

const LOOP = 10, BX = 0.77, BY = 0.23;
const F = [0, 0.15, -1], DOWN = [0, -1, -0.15], SL = [0.6, 0.15, -0.8], PL = [0.75, -0.35, 0.55], SR = [-0.6, 0.15, -0.8], PR = [-0.75, -0.35, 0.55];
// [second, place (plan), fingers, palm]
const HOME_L = [[0.37, 0.27, 0.24], SL, DOWN], HOME_R = [[1.19, 0.27, 0.24], SR, DOWN];
const PRL = [0.45, 0.25, -0.85], PRR = [-0.45, 0.25, -0.85], XL = [[1.0, 0.86, 0.2], [0.68, 0.73, 0], [0, 0, -1]], XR = [[0.58, 0.86, 0.27], [-0.68, 0.73, 0], [0, 0, -1]];
const UPL = [[0.37, 0.66, 0.2], [0.15, 1, -0.2], [0, 0, -1]], UPR = [[1.17, 0.66, 0.2], [-0.15, 1, -0.2], [0, 0, -1]];
const LEFT = [[0, ...HOME_L], [0.45, ...HOME_L], [1.0, [0.5, 0.45, 0.14], SL, DOWN], [1.65, [0.5, 0.45, 0.14], SL, DOWN], [2.05, [0.44, 0.38, 0.2], SL, DOWN],
  [2.45, [0.39, 0.42, 0.06], SL, PL], [2.75, [0.52, 0.4, 0.15], SL, PL], [2.95, [0.57, 0.38, 0.15], SL, PL], [3.2, [0.55, 0.47, 0.11], PRL, DOWN], [3.75, [0.55, 0.45, 0.11], PRL, DOWN],
  [4.05, [0.43, 0.48, 0.2], SL, DOWN], [4.4, [0.53, 0.44, 0.17], SL, PL], [4.6, [0.58, 0.3, 0.2], SL, PL], [4.8, [0.67, 0.4, 0.17], SL, PL], [5.0, [0.52, 0.44, 0.17], SL, PL], [5.3, [0.38, 0.55, 0.2], [0.55, 0.4, -0.73], PL],
  [5.6, [0.44, 0.34, 0.2], SL, PL], [6.1, [0.4, 0.4, 0.2], SL, DOWN], [6.5, [0.4, 0.4, 0.2], SL, DOWN], [7.05, ...UPL], [7.35, ...UPL], [7.95, ...XL], [9.35, ...XL], [9.95, ...HOME_L]];
const RIGHT = [[0, ...HOME_R], [0.15, ...HOME_R], [0.45, [1.2, 0.27, -0.06], F, DOWN], [0.95, [0.79, 0.49, 0.11], F, DOWN], [2.0, [0.79, 0.49, 0.11], F, DOWN], [2.4, [1.2, 0.27, -0.06], F, DOWN], [2.75, ...HOME_R],
  [3.2, [0.92, 0.66, 0.1], PRR, DOWN], [3.75, [0.92, 0.65, 0.1], PRR, DOWN], [4.1, [1.1, 0.55, 0.2], SR, DOWN], [5.0, [1.06, 0.45, 0.2], SR, DOWN], [5.25, [0.92, 0.42, 0.18], SR, PR],
  [5.45, [0.64, 0.46, 0.18], SR, PR], [5.65, [0.68, 0.28, 0.2], SR, PR], [5.85, [0.94, 0.3, 0.2], SR, PR], [6.1, [1.14, 0.42, 0.2], SR, DOWN], [6.5, [1.14, 0.42, 0.2], SR, DOWN], [7.05, ...UPR], [7.35, ...UPR],
  [7.95, ...XR], [9.35, ...XR], [9.95, ...HOME_R]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z, parent = group) => { o.position.copy(L(x, y, z)); parent.add(o); return o; };
  const U = (x, y, z) => new THREE.Vector3(x, y, z).multiplyScalar(u);
  add(solid(u, mat.plaster(u, 0x6a4a34), 'wall', rbox(0.96, 1.16, 0.02, 0.008)), 0.84, 0.56, -0.26);
  const top = add(bench(u), BX + 0.01, BY, -0.01); top.rotation.x = 0.1;
  add(clutter(u, [0.01, -0.147, 0.29]), BX, BY + 0.002, -0.02);
  add(workLamp(u), 0.45, 1.08, -0.1);
  const pool = glow(u, { color: 0xffca78, w: 1.0, h: 0.95 }); add(pool, 0.72, 0.62, -0.23);

  // the boot: outer turns about the toe (heel springs up), inner about the arch (the mouth opens), the shaft about the ankle
  const boot = new THREE.Group(); boot.name = 'boot'; add(boot, BX, BY, 0); boot.add(soleParts(u));
  const outer = new THREE.Group(), inner = new THREE.Group(), leg = new THREE.Group(); outer.name = 'upper'; inner.name = 'upper-mouth'; leg.name = 'leg';
  const P1 = U(-0.2, 0.062, 0), P2 = U(0.11, 0.062, 0); outer.position.copy(P1); inner.position.copy(P2).sub(P1); boot.add(outer); outer.add(inner);
  const foot = vamp(u); foot.position.copy(P2).negate(); inner.add(foot);
  leg.position.copy(U(0.12, 0.262, 0)).sub(P2); inner.add(leg); leg.add(shaft(u));
  const heelBit = heel(u), heelPivot = new THREE.Group(); heelPivot.name = 'heel-pivot'; heelPivot.add(heelBit); boot.add(heelPivot); heelBit.position.copy(U(-0.25, 0, 0));
  const rings = thread(u); rings.forEach((r, i) => { r.position.copy(U(-0.15 + i * 0.06, 0.098, 0)); boot.add(r); });
  const bands = tape(u); [[-0.1, 0.13, 0.3], [0.09, 0.158, -0.28]].forEach(([x, y, a], i) => { bands[i].position.copy(U(x, y, 0)); bands[i].rotation.z = a; boot.add(bands[i]); });
  bands[2].position.copy(U(0.008, 0.1, 0)); bands[2].rotation.z = Math.PI / 2 + 0.12; leg.add(bands[2]);

  const ham = hammer(u), pin = nail(u), br = brush(u), roll = tapeRoll(u), thr = spool(u), btn = button(u); group.add(ham, pin, br, roll, thr, btn);
  const dust = [0, 1].map(() => { const d = glow(u, { color: 0x9a8a74, w: 0.21, power: 1.1 }); group.add(d); return d; });

  const look = { size: 0.28, skin: 0xd29670, sleeve: 0x9a3a34, cuff: 0xc78a68, arm: 0.46, glow: 0.14 };
  const right = realHand(u, { side: 'R', ...look }), left = realHand(u, { side: 'L', ...look }); group.add(right.group, left.group);
  rolledSleeve(right, 'R', 0x9a3a34); rolledSleeve(left, 'L', 0x9a3a34);

  const at = new THREE.Vector3(), fi = new THREE.Vector3(), pa = new THREE.Vector3(), b = new THREE.Vector3();
  function track(keys, v) {
    let i = 0; while (i < keys.length - 2 && v >= keys[i + 1][0]) i++;
    const a = keys[i], c = keys[i + 1], k = EASE.smooth(between(v, a[0], c[0]));
    at.copy(L(...a[1])).lerp(L(...c[1]), k); fi.set(...a[2]).normalize().lerp(b.set(...c[2]).normalize(), k).normalize(); pa.set(...a[3]).normalize().lerp(b.set(...c[3]).normalize(), k).normalize();
  }
  const hand = (h, keys, v, side, pose) => {
    track(keys, v);
    const x = inOut(v, 7.4, 0.55, 9.35, 0.6), up = inOut(v, 6.6, 0.45, 7.4, 0.55);
    const elbow = at.clone().add(U(side * lerp(lerp(side < 0 ? 0.21 : 0.16, 0.14, up), 0.36, x), lerp(lerp(side < 0 ? -0.22 : -0.18, -0.4, up), -0.38, x), lerp(lerp(side < 0 ? 0.29 : 0.36, 0.18, up), 0.01, x)));
    h.pose(...pose); h.group.getObjectByName(side < 0 ? 'sleeve-L' : 'sleeve-R').scale.y = 1 + 0.85 * x; h.place({ at, by: 'grip', fingers: fi.toArray(), palm: pa.toArray(), elbow });
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const back = EASE.smooth(between(v, 9.4, 9.95));
    // the mouth: 1 = gaping
    let m = 1 - EASE.in(between(v, 1.12, 1.25)) + EASE.smooth(between(v, 2.2, 2.6));
    m -= EASE.smooth(between(v, 3.05, 3.3));
    m += EASE.smooth(between(v, 3.75, 4.4)) * 1.12 - 0.12 * EASE.smooth(between(v, 4.4, 4.7));
    m -= EASE.in(between(v, 4.55, 4.95)); m += EASE.out(between(v, 5.08, 5.2)); m -= EASE.smooth(between(v, 5.4, 5.6));
    m += back;
    const gone = EASE.in(between(v, 6.5, 6.9)) * (1 - back), sag = EASE.bounce(between(v, 6.55, 7.3)) * (1 - back);
    const heelUp = EASE.out(between(v, 1.65, 1.8)) * (1 - EASE.smooth(between(v, 2.15, 2.45)));
    inner.rotation.z = -0.4 * m - 0.02 * wobble(v, 5.2, 0.5, 6);
    outer.rotation.z = 0.19 * heelUp + 0.03 * wobble(v, 1.8, 0.45, 5) - 0.055 * sag;
    leg.rotation.z = -1.5 * sag + 0.04 * wobble(v, 1.3, 0.4, 7); leg.rotation.x = 0.25 * sag;
    // the heel tips off to the right
    heelPivot.position.copy(U(0.25 + 0.14 * gone, 0.14 * bump(v, 6.5, 0.45) + 0.035 * gone, 0.11 * gone)); heelPivot.rotation.set(0.5 * gone, 0, -1.05 * gone); heelPivot.scale.setScalar(1 + 0.25 * gone);

    rings.forEach((r, i) => {
      const on = EASE.out(between(v, 4.45 + i * 0.22, 4.7 + i * 0.22)), pop = between(v, 5.08, 5.55);
      r.visible = on > 0.02 && pop < 0.999;
      r.scale.setScalar(Math.max(0.01, on) * (1 + 0.9 * EASE.out(pop)) * (1 - between(pop, 0.6, 1)));
      r.position.copy(U(-0.15 + i * 0.06 + (i - 0.5) * 0.24 * pop, 0.098 + pop * (0.2 - pop * 0.3), 0.08 * pop)); r.rotation.z = (i - 0.5) * 2.4 * pop;
    });
    bands.forEach((g, i) => { const on = EASE.smooth(between(v, 5.45 + i * 0.2, 5.75 + i * 0.2)) * (1 - back); g.visible = on > 0.02; g.scale.set(Math.max(0.01, on), 1, 1); });
    bands[1].rotation.z = -0.28 + 0.3 * sag; bands[1].position.copy(U(0.11 + 0.02 * sag, 0.16 - 0.015 * sag, 0));

    // the button flies off and lies on the bench
    const fly = between(v, 5.08, 5.9);
    btn.visible = v > 5.08 && v < 9.7;
    btn.position.copy(L(lerp(0.66, 1.2, fly), lerp(0.48, BY + 0.03, fly * fly) + 0.36 * bump(v, 5.08, 0.82), lerp(0.1, 0.17, fly)));
    btn.rotation.set(0, 0, -fly * 12.566); btn.scale.setScalar(1 - back);

    // the hands
    const press = inOut(v, 3.1, 0.2, 3.7, 0.1), cross = inOut(v, 7.4, 0.55, 9.35, 0.6), show = inOut(v, 6.9, 0.3, 7.45, 0.4);
    const L1 = inOut(v, 0.6, 0.35, 1.65, 0.3), R1 = inOut(v, 0.15, 0.3, 2.45, 0.3), L2 = inOut(v, 2.1, 0.35, 3.0, 0.2);
    const flat = Math.max(press, cross, show);
    hand(left, LEFT, v, -1, flat > 0.001 ? [left.grip(0.03 * u), cross > 0.3 ? 'flat' : 'open', flat] : [left.grip(0.02 * u), left.pinch(0.012 * u), L1]);
    hand(right, RIGHT, v, 1, flat > 0.001 ? [right.grip(0.03 * u), cross > 0.3 ? 'flat' : 'open', flat] : [right.grip(0.022 * u)]);

    // the hammer: lies on the bench, taken up, two blows
    const swing = R1 * (inOut(v, 0.95, 0.2, 1.12, 0.13) + inOut(v, 1.3, 0.2, 1.52, 0.13) + 0.35 * inOut(v, 1.75, 0.15, 1.95, 0.2));
    track(RIGHT, Math.min(2.4, Math.max(0.45, v)));
    ham.position.copy(L(1.2, BY + 0.04, -0.06)); if (v > 0.45 && v < 2.4) ham.position.copy(at);
    ham.position.y += 0.05 * u * swing; ham.rotation.set(0, 0, -0.95 * swing);
    pin.visible = L1 > 0.5 && v < 1.55;
    const nailK = EASE.in(between(v, 1.1, 1.25)) * 0.02 + EASE.in(between(v, 1.45, 1.55)) * 0.03;
    pin.position.copy(left.point('pinch')); pin.position.x += 0.012 * u; pin.position.y -= nailK * u;
    // the glue brush out of its pot, the spool, the tape roll
    br.position.copy(L(0.37, BY + 0.16, -0.06)); br.rotation.set(0, 0, -0.3);
    if (L2 > 0) { br.position.lerp(left.point('grip'), L2); br.rotation.z = lerp(-0.3, 0.75, L2) + 0.18 * Math.sin(v * 16) * inOut(v, 2.7, 0.1, 3.0, 0.1); }
    const L3 = inOut(v, 4.1, 0.3, 5.0, 0.15), R4 = inOut(v, 5.0, 0.25, 5.95, 0.25);
    thr.visible = L3 > 0.05; thr.position.copy(left.point('grip')); thr.scale.setScalar(Math.max(0.01, L3));
    roll.visible = R4 > 0.05; roll.position.copy(right.point('grip')); roll.scale.setScalar(Math.max(0.01, R4)); roll.rotation.y = 0.5;

    dust.forEach((d, i) => {
      const k = between(v, 6.75 + i * 0.2, 8.0 + i * 0.25);
      d.position.copy(L(0.58 - (0.07 + 0.12 * rand(i, 1)) * EASE.out(k), 0.33 + (0.02 + 0.09 * rand(i, 2)) * k, 0.14));
      d.scale.setScalar(0.35 + 1.1 * EASE.out(k)); d.set(k > 0 && k < 1 ? 0.4 * Math.sin(Math.PI * k) : 0);
    });
    pool.set(0.34);
  } };
}
export const SCENES = { 'q-shoe-no-good': make };
