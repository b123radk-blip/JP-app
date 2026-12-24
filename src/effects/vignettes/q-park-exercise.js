// 運動 exercise (w1172910): morning gymnastics in a small park. A tiny old lady in a red tracksuit leads four neighbours to a
// radio on a stump; all move as one except the businessman, who is a beat late. 10 s loop: arms up 0.75, bend one side 1.6,
// the other 2.55, arms out and crossed 3.4..4.4, knees 4.9, jump 5.55, land 5.95, arms high and out 6.5..9.0 (the held
// picture), arms down 9.75. He looks round and catches up at 3.3, then falls behind again. The pigeon stretches its wings.
import * as THREE from 'three';
import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { still } from './toy-people-kit.js';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places } from './helpers.js';
import { toy } from './toy-people.js';
import { AGES } from './toy-people-body.js';
import { glow, shadow } from './scene-kit.js';
import { ground, lawn, ginkgo, hedge, stumpRadio, pigeon, briefcase, sunHat, put } from './q-park-exercise-parts.js';

const LOOP = 10;
// a pose: arm directions [out, up, forward] for the left and right arm (out = away from the body), lean to its left, hop
const two = (a) => ({ L: a, R: a, side: 0, hop: 0 });
const P = {
  rest: two([0.34, -1, 0.06]),
  up: { ...two([0.66, 0.8, 0.14]), hop: 0.012 },
  bendL: { L: [0.55, -0.9, 0.2], R: [0.5, 0.85, 0.1], side: 0.42, hop: -0.008 },
  bendR: { L: [0.5, 0.85, 0.1], R: [0.55, -0.9, 0.2], side: -0.42, hop: -0.008 },
  out: two([1, 0.08, 0.1]),
  cross: two([-0.3, -0.62, 0.72]),
  knee: { ...two([0.75, 0.05, 0.65]), hop: -0.085 },
  air: { ...two([0.95, 0.4, 0.1]), hop: 0.15 },
  land: { ...two([0.8, -0.35, 0.35]), hop: -0.07 },
};
const KEYS = [[0, 'rest'], [0.2, 'rest'], [0.75, 'up'], [1.05, 'up'], [1.6, 'bendL'], [2.0, 'bendL'], [2.55, 'bendR'], [2.95, 'bendR'],
  [3.4, 'out'], [3.9, 'cross'], [4.4, 'out'], [4.9, 'knee'], [5.15, 'knee'], [5.55, 'air'], [5.95, 'land'], [6.5, 'up'], [9.05, 'up'], [9.75, 'rest'], [LOOP, 'rest']];
const ease = (k) => k * k * (3 - 2 * k);
function pose(w) {
  w = ((w % LOOP) + LOOP) % LOOP;
  let i = 0; while (i < KEYS.length - 2 && w >= KEYS[i + 1][0]) i++;
  const [a, an] = KEYS[i], [b, bn] = KEYS[i + 1], k = ease(Math.min(1, Math.max(0, (w - a) / (b - a)))), A = P[an], B = P[bn];
  const mix = (x, y) => x.map((n, j) => lerp(n, y[j], k));
  return { L: mix(A.L, B.L), R: mix(A.R, B.R), side: lerp(A.side, B.side, k), hop: lerp(A.hop, B.hop, k) };
}

const E = new THREE.Euler(), V = new THREE.Vector3(), H = new THREE.Vector3();
// move one person into a pose (arms follow the lean of the upper body)
function move(t, age, p, u) {
  const A = AGES[age], stoop = age === 'elder' ? 0.1 : 0, hop = p.hop * (age === 'child' ? 0.75 : 1), hipY = A.hip + hop;
  t.lean(0, p.side); t.hop(hop * u);
  E.set(stoop, 0, -p.side);
  const len = A.arm[0] + A.arm[1] + A.hand * 1.6;
  for (const [name, s] of [['L', 1], ['R', -1]]) {
    const d = p[name];
    V.set(s * d[0], d[1], d[2]).normalize().multiplyScalar(len);
    V.x += s * A.sh * 1.03; V.y += A.neck - A.hip - 0.047;
    V.applyEuler(E).add(H.set(0, hipY, 0));
    t.arm(name, V.multiplyScalar(u), 1);
  }
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (obj, x, z, y = 0) => { obj.position.copy(L(x, ground(z) + y, z)); group.add(obj); return obj; };
  const root = (obj) => { obj.position.copy(L(0, 0, 0)); group.add(obj); return obj; };
  const grass = lawn(u); root(grass.group);
  const tree = ginkgo(u); root(tree.group);
  const sun = glow(u, { color: 0xffe3a0, w: 0.9, h: 0.9 }); sun.position.copy(L(0.45, 0.95, -0.5)); group.add(sun);

  const PEOPLE = [
    { age: 'elder', x: 0.37, z: -0.24, turn: 0.1, o: { hair: 'bald-with-sides', hairColor: 'white', mustache: 0xf0ece4, skin: 'tan', outfit: 'tee', top: 0xfbf8f0, bottom: 0x6d6a62, shoes: 0x3a3a40 } },
    { age: 'elder', x: 0.86, z: -0.3, turn: -0.04, o: { hair: 'curly', hairColor: 'grey', outfit: 'sweater', top: 0x9b6fb8, bottom: 0x51485e, shoes: 0xf0ece4 }, hat: [0xf4e3b4, 0x6f4a8c] },
    { age: 'child', x: 0.65, z: 0.08, turn: 0.1, s: 1.04, o: { hair: 'short', hairColor: 'black', outfit: 'tee', top: 0xf2c43a, bottom: 0x33477e, shorts: true, shoes: 0x2f70c8 }, boy: true },
    { age: 'adult', x: 1.3, z: -0.04, turn: -0.14, o: { hair: 'sidepart', hairColor: 'black', glasses: true, outfit: 'suit', top: 0xf4f6fa, bottom: 0x2e3a58, tie: 0xc2283a, shoes: 0x201a1c }, late: true },
    { age: 'elder', x: 0.95, z: 0.31, turn: 0, s: 0.74, o: { hair: 'bun', hairColor: 'white', glasses: 0x8a2a30, outfit: 'sweater', top: 0xe02c2c, bottom: 0xd42626, trim: 0xffffff, shoes: 0xffffff } },
  ];
  const people = PEOPLE.map((d) => {
    const t = toy(u, { age: d.age, ...d.o }); t.group.scale.setScalar(d.s ?? 1); at(t.group, d.x, d.z); t.group.rotation.y = d.turn;
    if (d.hat) sunHat(t, u, ...d.hat);
    return { t, d };
  });

  // long morning shadows: one sheet for everybody
  const sh = shadow(u, { w: 0.46, d: 0.11 });
  const one = sh.geometry, many1 = PEOPLE.map((d) => one.clone().rotateY(0.5).rotateX(0.27).translate((d.x - 0.12) * u, (ground(d.z - 0.06) + 0.008) * u, (d.z - 0.06) * u));
  sh.geometry = mergeGeometries(many1); one.dispose(); root(sh);

  const stump = stumpRadio(u); at(stump.group, 0.3, 0.24, -0.004); stump.group.scale.setScalar(1.2);
  const bird = pigeon(u); at(bird.group, 0.45, 0.33, 0.162); bird.group.rotation.y = 0.35; bird.group.scale.setScalar(1.15);
  // everything that never moves: one mesh
  root(still(u, [...grass.list, ...tree.list, ...hedge(u), ...put(stump.list, 0.3, ground(0.24) - 0.004, 0.24, 0, 1.2),
    ...put(bird.list, 0.45, ground(0.33) + 0.162, 0.33, 0.35, 1.15), ...put(briefcase(), 1.43, ground(0.1), 0.1, -0.25)], 'park', { glow: 0.24 }));
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const notice = inOut(v, 2.75, 0.45, 3.9, 1.3);
    people.forEach(({ t: p, d }, i) => {
      p.reset(); p.idle(t + i * 0.01, LOOP);
      const q = pose(v - (d.late ? 0.75 * (1 - notice) : 0));
      move(p, d.age, q, u);
      p.face('smile', 0.7); p.blink(bump(v, 1.3 + i * 1.1, 0.18));
      if (d.boy) { p.face('sleepy', 1); p.look(0, -0.08, 0.14); }
      if (d.late) {
        const peek = inOut(v, 2.4, 0.35, 3.25, 0.35);
        p.face(peek > 0.4 ? 'thinking' : 'neutral', 1); p.look(-0.6 * peek, 0.05 * peek);
      }
    });
    tree.sway(ph); stump.sound(ph);
    sun.set(0.55, ph); sh.set(1.3, ph);
    bird.wing(0, inOut(v, 1.4, 0.5, 2.7, 0.5)); bird.wing(1, inOut(v, 3.5, 0.5, 4.8, 0.5) + inOut(v, 7.2, 0.5, 8.4, 0.6));
  } };
}
export const SCENES = { 'q-park-exercise': make };
