// そう (w2137720) "I'll do it that way, too": a light wooden practice hall in the morning (loop 10 s). The teacher (left)
// slowly takes a pose: one arm out, one up in a curve, a knee raised (0.3-1.6). The pupil looks, tries it with the wrong
// arm (2.1-2.8), points at her and at himself: like that? (3.2-4.1) and does it exactly so (4.1-4.9). A thread of light
// runs over her arms, then over his in the same line (4.9-5.8). Second pose (5.9-6.8): he follows at once. Held 6.8-9.1,
// both the same, the light on both. 9.1-10 both come to rest.
import * as THREE from 'three';
import { acts, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy, SKINS } from './toy-people.js';
import { track, floorY, planks, contact } from './q-yes-roll-call-parts.js';
import { screens, poser, vase } from './q-do-it-so-parts.js';
const LOOP = 10;
// an arm: [elbow x, elbow y, wrist x, wrist y] in u from the hips; + x is the person's left (screen right)
const rest = (s) => [0.135 * s, 0.09, 0.15 * s, -0.01];
const out = (s) => [0.215 * s, 0.21, 0.32 * s, 0.225];
const curve = (s) => [0.24 * s, 0.31, 0.155 * s, 0.49];
const vee = (s) => [0.215 * s, 0.315, 0.27 * s, 0.45];
const REST = { L: rest(1), R: rest(-1), kl: 0, kr: 0, yaw: 0, roll: 0 };
const A = { L: out(1), R: curve(-1), kl: 0, kr: 1, yaw: 0.35, roll: -0.12 };
const WRONG = { L: curve(1), R: out(-1), kl: 1, kr: 0, yaw: -0.35, roll: 0.12 };
const B = { L: vee(1), R: vee(-1), kl: 1, kr: 0, yaw: 0, roll: 0 };
const flat = (p) => [...p.L, ...p.R, p.kl, p.kr, p.yaw, p.roll];
const keys = (list) => list.map(([t, p]) => [t, flat(p)]);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  at(planks(u, { x0: 0.12, x1: 1.54, color: 0xd9a86a, n: 6 }), 0, 0, 0);
  at(screens(u, 1.18, 0.98), 0.95, floorY(-0.32) - 0.02, -0.32);
  at(vase(u), 0.82, floorY(-0.22), -0.22);

  const person = (o, x) => {
    const t = toy(u, o); group.add(t.group);
    const skin = SKINS[o.skin];
    t.group.position.copy(L(x, floorY(0), 0));
    at(contact(u, 0.3, 0.15), x, floorY(0) + 0.004, 0);
    return { t, p: poser(t, u, o.top, skin) };
  };
  const T = person({ age: 'adult', outfit: 'sweater', top: 0x2a3448, bottom: 0x1e2430, shoes: 0x14141a, hair: 'bun', hairColor: 'grey', skin: 'warm' }, 0.5);
  const P = person({ age: 'adult', outfit: 'sweater', top: 0xf07a1e, bottom: 0x4a4a56, shoes: 0x2a2220, hair: 'sidepart', hairColor: 'black', skin: 'light' }, 1.15);

  const point = { ...REST, R: [-0.19, 0.19, -0.3, 0.25], L: rest(1), yaw: -0.5 };
  const own = { ...REST, R: rest(-1), L: curve(1), yaw: -0.5, roll: 0.14 };
  const own2 = { ...own, L: out(1) };
  const teach = keys([[0, REST], [0.3, REST], [1.6, A], [5.9, A], [6.6, B], [9.1, B], [9.95, REST], [10, REST]]);
  const learn = keys([[0, REST], [1.7, REST], [2.2, REST], [2.8, WRONG], [3.1, WRONG], [3.45, point], [3.7, own], [3.95, own2], [4.15, own2], [4.85, A], [6.1, A], [6.75, B], [9.1, B], [9.95, REST], [10, REST]]);

  function pose(who, q, v) {
    const { t, p } = who;
    p.arms(q.slice(0, 4), q.slice(4, 8));
    p.knee(1.15 * q[8], 1.15 * q[9]);
    t.lean(0, 0.04 * (q[9] - q[8]));
  }
  return { group, step(time) {
    const a = acts(ctx, time, LOOP), v = a.u < 0 ? 0 : a.v;
    const q = track(v, teach), r = track(v, learn);
    T.t.reset(); T.t.idle(time, LOOP); P.t.reset(); P.t.idle(time + 1.2, LOOP);
    pose(T, q, v); pose(P, r, v);
    T.t.face('smile', 1); T.t.blink(bump(v, 0.2, 0.2) + bump(v, 8.3, 0.2));
    // she watches him once her own pose stands
    const watch = between(v, 2.3, 2.7) - between(v, 4.9, 5.3), nod = bump(v, 4.95, 0.5) + bump(v, 8.1, 0.6);
    T.t.look(lerp(q[10], 0.55, watch), -0.28 * nod, q[11] * (1 - watch));
    const looking = track(v, [[0, 0], [1.3, 0], [1.7, -0.65], [2.15, -0.65], [2.4, -0.2], [2.8, -0.2], [3.0, -0.65], [3.55, -0.65], [3.75, 0.35], [3.95, -0.6], [4.3, -0.55], [4.9, 99], [10, 99]]);
    P.t.look(looking > 90 ? r[10] : lerp(looking, r[10], between(v, 4.3, 4.9)), -0.12 * bump(v, 3.65, 0.5) - 0.28 * bump(v, 8.15, 0.6), r[11]);
    P.t.face(v > 2.7 && v < 4.3 ? 'thinking' : 'smile', 1); P.t.blink(bump(v, 1.2, 0.2) + bump(v, 8.0, 0.2));
    const fade = 1 - between(v, 9.1, 9.4);
    const first = between(v, 4.9, 5.35) * (1 - between(v, 5.85, 6.0)), second = between(v, 5.3, 5.75) * (1 - between(v, 5.85, 6.0));
    const last = between(v, 6.95, 7.6) * fade;
    T.p.line(q.slice(0, 4), q.slice(4, 8), v < 6.3 ? first : last);
    P.p.line(r.slice(0, 4), r.slice(4, 8), v < 6.3 ? second : last);
  } };
}
export const SCENES = { 'q-do-it-so': make };
