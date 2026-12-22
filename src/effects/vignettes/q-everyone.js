// みんな everyone (w1202150): five very different people stand hand in hand on a lawn, but the littlest one trots off
// after a butterfly and leaves a gap. They all turn and call him; he runs back and fills it; the hands join, go up one
// after another down the whole line, and all of them hop together. Loop 9 s. It starts and ends on the full line with
// hands up: 0.2-0.9 arms down, 0.5-2.3 he wanders off, 1.5-3.6 the others look and call, 3.5-4.8 he runs back,
// 4.8-5.3 takes hands, 5.5-6.6 the hands go up, 6.5-8.95 three hops together.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { lawn, butterfly, ground, TOP } from './q-everyone-parts.js';

const LOOP = 9, LATE = 2, GAP = 0.262, X0 = 0.3, BACK = -1.05, ASIDE = 0.42;   // ASIDE keeps him straight behind the gap as seen
const smooth = (k) => k * k * (3 - 2 * k);
const ramp = (v, a, b) => smooth(between(v, a, b));
const PEOPLE = [
  { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', skin: 'light', outfit: 'sweater', top: 0xe8663c, glasses: true, mustache: true },
  { age: 'child', hair: 'ponytail', hairColor: 'black', skin: 'brown', outfit: 'dress', top: 0xf5b820, shoes: 0xc0392b },
  { age: 'child', hair: 'short', hairColor: 'chestnut', skin: 'light', outfit: 'tee', top: 0xe23b3f, shorts: true, shoes: 0x2f6fd0 },
  { age: 'adult', hair: 'curly', hairColor: 'black', skin: 'deep', outfit: 'tee', top: 0x1f9e8a, bottom: 0x3a4664, shoes: 0xf4efe6 },
  { age: 'adult', hair: 'long', hairColor: 'black', skin: 'tan', outfit: 'dress', top: 0x7a5ad0, shoes: 0x3a2460 },
];
// the line's places (u): x, z
const SPOT = PEOPLE.map((_, i) => [X0 + i * GAP, [0, 0.03, 0.045, 0.03, 0][i]]);
// where each pair of hands meets: [height held low, height raised] between person j and j + 1
const LINK = [[0.27, 0.385], [0.215, 0.36], [0.27, 0.385], [0.36, 0.66]];   // (under the children's chins)
const HOP = [0.035, 0.085, 0.095, 0.065, 0.065];             // old knees hop less
const HOPS = [6.55, 7.4, 8.3];
// the butterfly's way round the loop: [second, x, y, z]; the last is the first again
const FLIGHT = [[0, 0.86, 1.06, 0.15], [0.8, 0.92, 0.95, -0.15], [1.6, 1.08, 0.98, -0.7], [2.5, 1.5, 0.88, -1.0], [3.4, 1.12, 1.02, -0.85],
  [4.4, 0.5, 1.04, -0.4], [5.6, 0.42, 1.12, -0.1], [6.8, 0.82, 1.2, -0.05], [7.9, 1.26, 1.1, 0.08], [9, 0.86, 1.06, 0.15]];

function flight(v, c) {                                       // Catmull-Rom through FLIGHT, closed
  let i = 0; while (i < FLIGHT.length - 2 && v >= FLIGHT[i + 1][0]) i++;
  const n = FLIGHT.length - 1, P = [FLIGHT[(i + n - 1) % n], FLIGHT[i], FLIGHT[i + 1], FLIGHT[(i + 2) % n || n]];
  const k = between(v, P[1][0], P[2][0]), k2 = k * k, k3 = k2 * k;
  return 0.5 * (2 * P[1][c] + (P[2][c] - P[0][c]) * k + (2 * P[0][c] - 5 * P[1][c] + 4 * P[2][c] - P[3][c]) * k2 + (3 * P[1][c] - P[0][c] - 3 * P[2][c] + P[3][c]) * k3);
}

function everyone(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const grass = lawn(u); grass.position.copy(L(0, 0, 0)); group.add(grass);
  const people = PEOPLE.map((o, i) => { const t = toy(u, o); t.group.name = `person${i}`; group.add(t.group); return t; });
  const fly = butterfly(u); group.add(fly.group);
  const at = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v;

    // the little one: where he is, which way he faces, how much he walks
    const away = ramp(v, 0.6, 2.25) - ramp(v, 3.5, 4.8);
    const lateZ = lerp(SPOT[LATE][1], BACK, away);
    const turn = 0.88 * Math.PI * (ramp(v, 0.45, 0.85) - ramp(v, 2.15, 2.65)) + 0.35 * inOut(v, 2.3, 0.5, 2.9, 0.4);
    const walking = inOut(v, 0.6, 0.25, 2.0, 0.3) + inOut(v, 3.5, 0.25, 4.6, 0.25);
    const step = away * Math.hypot(ASIDE, BACK - SPOT[LATE][1]) / 0.28;                          // two steps every 0.2u walked

    // the others notice the gap and call him
    const notice = inOut(v, 1.35, 0.5, 4.0, 0.7);
    const call = inOut(v, 2.05, 0.4, 3.45, 0.4);
    const wave = Math.sin((v - 2.05) * Math.PI * 4);
    // everyone together
    const joy = Math.max(1 - ramp(v, 0.15, 0.8), ramp(v, 5.55, 6.1));
    const up = (n) => Math.max(1 - ramp(v, 0.2, 0.9), ramp(v, 5.4 + 0.17 * n, 5.85 + 0.17 * n));   // left to right
    const hop = HOPS.reduce((s, h) => s + bump(v, h, 0.55), 0);
    const crouch = HOPS.reduce((s, h) => s + bump(v, h - 0.16, 0.2), 0);
    const hopY = (i) => (HOP[i] * hop - 0.018 * crouch) * u;
    const held = Math.max(1 - ramp(v, 0.4, 0.8), ramp(v, 4.75, 5.3));             // the two hands he holds

    people.forEach((t, i) => {
      t.reset(); t.idle(v + i * 0.6, LOOP);
      const late = i === LATE, [x, z] = SPOT[i];
      const px = late ? x + ASIDE * away : x, pz = late ? lateZ : z;
      t.group.position.copy(L(px, ground(px, pz), pz));             // (up the little hill behind)
      t.group.rotation.y = late ? turn : 0;
      t.hop(hopY(i));
      if (late) {
        const found = inOut(v, 3.0, 0.3, 4.6, 0.4), watch = inOut(v, 0.3, 0.4, 2.9, 0.3);
        if (walking > 0) t.legs(step, Math.min(1, walking));
        t.hop(hopY(i) + 0.07 * u * bump(v, 3.1, 0.4));
        t.look(0.25 * watch * Math.sin(v * 2.2), 0.28 * watch, 0.1 * watch);
        if (v > 3.0 && v < 4.9) t.face('surprised', found * (1 - ramp(v, 3.5, 3.9)));
        if (v >= 3.6 && v < 5.6) t.face('happy', inOut(v, 3.6, 0.4, 5.2, 0.4));
        if (watch > 0 && v < 3.0) t.face('smile', watch);
      } else {
        const to = i < LATE ? 1 : -1, near = Math.abs(i - LATE) === 1;
        t.look(to * (near ? 0.75 : 0.6) * notice, -0.04 * notice, -to * 0.08 * notice);
        t.lean(0.06 * call, to * 0.07 * notice);
        if (v > 1.3 && v < 2.2) t.face('surprised', inOut(v, 1.4, 0.35, 1.8, 0.4));
        else if (v >= 2.2 && v < 4.9) t.face('smile', inOut(v, 2.2, 0.3, 4.4, 0.5));
      }
      if (joy > 0.05) { t.face('happy', joy); t.look(0.1 * Math.sin((v + i) * 3) * joy * (late ? 0 : 1), 0.08 * joy, 0); }
    });

    // hands: each pair meets at one point between the two
    const reach = (i, side, x, y, z, k) => {
      const t = people[i];
      at.set(x, y, z);                                        // u, plan
      const p = L(at.x, TOP + at.y, at.z); p.y += hopY(i);
      p.sub(t.group.position).applyAxisAngle(Y, -t.group.rotation.y);
      t.arm(side, p, k);
    };
    LINK.forEach(([low, high], j) => {
      const r = up(j + 1), x = X0 + (j + 0.5) * GAP, y = lerp(low, high, r), z = 0.09 + 0.06 * r;
      const mine = j === LATE - 1 ? 1 : j === LATE ? 0 : -1;                      // which end of the link is him
      if (mine < 0) { reach(j, 'L', x, y, z, 1); reach(j + 1, 'R', x, y, z, 1); return; }
      const lateI = j + mine, other = j + 1 - mine, sLate = mine ? 'R' : 'L', sOther = mine ? 'L' : 'R', dir = mine ? 1 : -1;
      if (held > 0) reach(lateI, sLate, x, y, z, held);
      // the neighbour's hand stays out into the gap, waiting, and beckons
      const free = 1 - held, beckon = call * (0.5 + 0.5 * wave);
      reach(other, sOther, x + free * dir * (0.09 * beckon - 0.08), y + free * (0.29 * beckon - 0.03), z + free * 0.03, 1);
    });
    // the two at the ends: the free hand hangs, waves him in, and goes up with the rest
    [[0, 'R', -1, 0], [PEOPLE.length - 1, 'L', 1, 5]].forEach(([i, side, s, n]) => {
      const r = up(n), c = call * (1 - r), [x, z] = SPOT[i], tall = i === 0 ? 0.68 : 0.78;
      const k = Math.max(r, c);
      if (k > 0) reach(i, side, x + s * (0.14 + 0.03 * c * wave), lerp(tall - 0.06 * c, tall, r), z + 0.08, k);
    });

    const bx = flight(v, 1), by = flight(v, 2), bz = flight(v, 3);
    fly.group.position.copy(L(bx, by + 0.018 * Math.sin((2 * Math.PI * v * 27) / LOOP), bz));
    fly.group.rotation.set(0.15, 0.25 * Math.sin((2 * Math.PI * v * 2) / LOOP), 0.2 * Math.sin((2 * Math.PI * v * 3) / LOOP));
    fly.flap(0.55 + 0.55 * Math.sin((2 * Math.PI * v * 45) / LOOP));
  } };
}
export const SCENES = { 'q-everyone': everyone };
