// 決める to decide (w1254180): "We decide it with rock-paper-scissors." A round restaurant table under a warm lamp, one last
// golden dumpling. Three hands (denim, white shirt with a cufflink, green knit) bob three times and throw: stone, stone, stone
// (1.7), again: scissors x3 (3.1), lean in and tremble (3.6-4.3), again: stone, PAPER, stone (5.1), held to 7.4. The fists sink,
// the white sleeve takes its chopsticks and lifts the dumpling (7.6-9.3); it fades back to the plate. Loop 10 s.
import * as THREE from 'three';
import { acts, bump, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow, steam } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { table, plate, dumpling, chopsticks, lamp, cufflink } from './q-rock-paper-parts.js';

const LOOP = 10, SIZE = 0.33, TILT = 0.45, C = [0.82, 0.35, 0];
const curl = [1.5, 1.77, 0.95], straight = [0.02, 0.05, 0.02];
const SCISSORS = [...straight, ...straight, ...curl, ...curl, -4.5, 0.75, 0.35, 0.75, 0.85];
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), V = (a = [0, 0, 0]) => new THREE.Vector3(...a);
  const top = table(u); top.position.copy(L(...C)); top.rotation.x = TILT; group.add(top); top.updateMatrix();
  const onTop = (x, y, z) => V([x * u, y * u, z * u]).applyMatrix4(top.matrix);
  const dish = plate(u); dish.position.set(0, 0, 0.03 * u); top.add(dish);
  const food = dumpling(u); group.add(food);
  const home = onTop(0, 0.014, 0.03);
  const pool = glow(u, { color: 0xffa640, w: 0.75, h: 0.4, power: 1.6 }); pool.position.copy(home).add(V([0, 0.05 * u, -0.1 * u])); group.add(pool);
  const jewel = glow(u, { color: 0xffd070, w: 0.34, h: 0.24 }); group.add(jewel);
  const smoke = steam(u, { w: 0.16, h: 0.28, n: 2 }); group.add(smoke);
  const lm = lamp(u); lm.position.copy(L(0.4, 0.93, -0.3)); group.add(lm);
  const floor = shadow(u, { w: 0.9, d: 0.45 }); floor.position.copy(L(C[0], 0.004, 0)); group.add(floor);
  const lies = [[[0.4, 0.016, 0.17], [0.215, 0.016, -0.15]], [[-0.4, 0.016, 0.17], [-0.215, 0.016, -0.15]], [[0.19, 0.016, -0.27], [-0.18, 0.016, -0.27]]].map(([a, b]) => {
    const c = chopsticks(u); const lines = [0, 1].map((i) => ({ from: onTop(a[0] + i * 0.022, a[1], a[2] - i * 0.008), to: onTop(b[0] + i * 0.012, b[1], b[2] - i * 0.004) }));
    lines.forEach((l, i) => c.set(i, l.from, l.to)); group.add(...c.sticks); return { c, lines };
  });
  const win = lies[0];
  const hand = (o) => { const h = realHand(u, { size: SIZE, arm: 0.42, ...o }); group.add(h.group); return h; };
  const link = cufflink(u); group.add(link);
  // each player: palm places (rest on the table, up for the throw), how the fingers point there, and where the arm comes from
  const players = [
    { h: hand({ side: 'R', skin: 'tan', sleeve: 0x3f6390, cuff: 0x6c8db5, arm: 0.35 }), rest: [0.45, 0.41, 0.2], up: [0.5, 0.6, 0.1], rf: [0.9, 0.1, -0.4], f: [0.93, 0.33, -0.1], p: [0.1, -0.15, -1], el: [-0.7, -0.45, 0.25], shape: ['fist', SCISSORS, 'fist'] },
    { h: hand({ side: 'R', skin: 'light', sleeve: 0xe9e8e4, cuff: 0xffffff }), rest: [1.2, 0.41, 0.2], up: [1.14, 0.6, 0.1], rf: [-0.9, 0.1, -0.4], f: [-0.93, 0.33, -0.1], p: [-0.1, 0.1, 1], el: [0.7, -0.45, 0.25], shape: ['fist', SCISSORS, 'open'] },
    { h: hand({ side: 'R', skin: 'brown', sleeve: 0x3d7a45, cuff: 0x2c5a33 }), rest: [0.78, 0.5, -0.3], up: [0.82, 0.79, -0.08], rf: [0, -0.45, 0.9], f: [0.05, -0.85, 0.5], p: [0, 0.5, 0.85], el: [0.08, 0.6, -0.55], shape: ['fist', SCISSORS, 'fist'] },
  ];
  const keyOf = (h, place, el) => { place(); return { w: h.point('wrist').clone(), q: h.group.quaternion.clone(), el: V(el).multiplyScalar(u) }; };
  for (const P of players) {
    P.h.pose('rest'); P.kRest = keyOf(P.h, () => P.h.place({ at: L(...P.rest), fingers: P.rf, palm: [0, -1, 0] }), P.el);
    P.h.pose('fist'); P.kUp = keyOf(P.h, () => P.h.place({ at: L(...P.up), fingers: P.f, palm: P.p }), P.el);
  }
  // the winner's chopsticks: at the plate's side, over the dumpling, and lifted
  const R = players[1].h, sticksKey = (tip, along) => { R.pose(R.sticks(0.04 * u)); return keyOf(R, () => R.placeSticks({ at: tip, along, up: [0.35, 0.93, 0] }), [0.55, 0.05, 0.4]); };
  const at = (dx, dy, dz) => home.clone().add(V([dx * u, dy * u, dz * u]));
  const kTake = sticksKey(at(0.19, 0.07, 0.04), [-0.85, -0.5, -0.15]), kGrab = sticksKey(at(0, 0.05, 0), [-0.85, -0.52, -0.1]), kLift = sticksKey(at(-0.02, 0.27, 0.02), [-0.9, -0.3, -0.1]);
  const mix = (a, b, k) => ({ w: a.w.clone().lerp(b.w, k), q: a.q.clone().slerp(b.q, k), el: a.el.clone().lerp(b.el, k) });
  const set = (h, k) => h.place({ at: k.w, by: 'wrist', fingers: V([0, 1, 0]).applyQuaternion(k.q), palm: V([0, 0, 1]).applyQuaternion(k.q), elbow: k.w.clone().add(k.el) });
  const S = (v, a, b) => EASE.smooth(between(v, a, b));
  const ROUNDS = [[0.75, 1.75], [2.15, 3.15], [4.3, 5.2]];        // [bobbing from, the throw]
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const upK = S(v, 0.35, 0.8) - S(v, 7.4, 8.0), lean = inOut(v, 3.6, 0.35, 4.15, 0.35), shiver = inOut(v, 3.7, 0.15, 4.05, 0.2);
    let bob = 0, round = -1, open = 0;
    ROUNDS.forEach(([a, b], i) => {
      if (v >= a && v < b) bob = -Math.abs(Math.sin(Math.PI * 3 * (v - a) / (b - a))) * 0.07;
      const k = inOut(v, b - 0.12, 0.17, i === 0 ? b + 0.3 : i === 1 ? b + 0.55 : 7.4, 0.2); if (k > 0) { round = i; open = k; }
    });
    players.forEach((P, i) => {
      let k = mix(P.kRest, P.kUp, upK);
      const toward = home.clone().sub(k.w).setY(0).multiplyScalar(0.12 * lean);
      k.w.add(toward); k.w.y += bob * u * upK + Math.sin(v * 38 + i * 2) * 0.004 * u * shiver;
      let shape = upK > 0.01 ? null : 'rest';
      if (i !== 1 && v > 7.4) P.h.pose('rest', 'fist', 1 - S(v, 9.55, 9.95)); else if (shape) P.h.pose(shape); else if (round >= 0) P.h.pose('fist', P.shape[round], open); else P.h.pose('rest', 'fist', upK);
      if (i !== 1) set(P.h, k);
      else {
        const turn = S(v, 7.45, 8.05), grab = S(v, 8.1, 8.55), lift = S(v, 8.65, 9.2), back = S(v, 9.55, 9.95);
        if (turn > 0) {
          k = mix(mix(mix(mix(k, kTake, turn), kGrab, grab), kLift, lift), P.kRest, back);
          if (back > 0) P.h.pose(P.h.sticks(0.04 * u), 'rest', back); else P.h.pose(v < 7.75 ? P.h.sticks(0.09 * u) : P.h.sticks(lerp(0.09, 0.035, grab) * u), 'relaxed', bump(v, 7.45, 0.4));
          if (v < 7.75) P.h.pose('open', P.h.sticks(0.09 * u), S(v, 7.45, 7.75));
        }
        set(P.h, k);
      }
    });
    // the winner's chopsticks: from the table into the hand, then faded out and laid down again
    const held = S(v, 7.7, 8.15) * (v < 9.6 ? 1 : 0), fade = 1 - S(v, 9.3, 9.6) + S(v, 9.6, 9.9);
    const tip = V(), line = [0, 1].map((i) => {
      const s = held > 0 ? R.stick(i) : null, home_ = win.lines[i];
      const from = home_.from.clone(), to = home_.to.clone(); if (s) { from.lerp(s.from, held); to.lerp(s.to, held); }
      win.c.set(i, from, to); tip.addScaledVector(to, 0.5); return to;
    });
    win.c.material.transparent = fade < 0.999; win.c.material.opacity = fade; win.c.material.emissiveIntensity = 0.5 * fade;
    const carried = v >= 8.55 && v < 9.6;
    food.position.copy(home);
    if (carried) food.position.copy(home).add(tip.clone().sub(at(0, 0.05, 0))).addScaledVector(V([0, 0.004 * u, 0]), S(v, 8.55, 8.7));
    food.rotation.set(TILT * (carried ? 1 - S(v, 8.65, 9.2) * 0.5 : 1), -0.25, carried ? 0.18 * S(v, 8.65, 9.2) : 0);
    const m = food.userData.mat; m.transparent = fade < 0.999; m.opacity = fade; food.visible = fade > 0.02;
    jewel.position.copy(food.position).add(V([0, 0.05 * u, -0.07 * u])); jewel.set((0.55 + 0.12 * Math.sin(ph * Math.PI * 8)) * fade);
    smoke.position.copy(food.position).add(V([0, 0.1 * u, 0])); smoke.set(0.8 * fade, ph * 3 % 1); pool.set(0.34);
    link.scale.setScalar(1.4); link.position.copy(players[1].h.point('wrist')).add(V([0.085 * u, -0.025 * u, 0.072 * u]));
  } };
}
export const SCENES = { 'q-rock-paper': make };
