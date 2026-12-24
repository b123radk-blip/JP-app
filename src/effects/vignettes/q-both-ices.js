// 両方 both (w1554010): an ice-cream cart on a sunny sea-front. A serious man in a suit cannot choose between two equal
// giant cones: he bends to the pink one (it glows), to the brown one (that glows), ever faster; the seller waits, chin on
// hand, a gull on the parasol turns its head with him. Then he puts his briefcase down and takes BOTH. Loop 10 s:
// 0.2-3.5 left, right, left, right; 3.5-3.9 straightens; 3.9-4.7 briefcase down; 4.7-5.2 one hand on each cone;
// 5.2-5.8 lifts them; 5.9-6.8 licks left, right; HOLD 6.8-9.0 both up side by side; 9.0-10 everything goes back.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { still, pillow, sheet } from './toy-people-kit.js';
import { AGES, DEPTH, profile, radiusAt } from './toy-people-body.js';
import { glow, shadow } from './scene-kit.js';
import { cone, shelf, cart, parasol, gull, briefcase, promenade, railing, sea, PINK, CHOC } from './q-both-ices-parts.js';

const LOOP = 10, V = (x, y, z) => new THREE.Vector3(x, y, z);
const MX = 0.62, SY = 0.29, SZ = 0.095, XA = 0.40, XB = 0.84, BIG = 1.16, GRIP = 0.095;

// a little waist apron for the seller
function waistApron(u) {
  const A = AGES.elder, P = profile(A);
  const at = (phi, y, lift) => { const r = (y > 0 ? radiusAt(P, y) : A.rh * 1.05) + lift; return [r * Math.sin(phi), y, r * Math.cos(phi) * DEPTH + 0.004]; };
  const m = still(u, [[sheet(14, 10, (s, t) => at((s - 0.5) * 2.2, lerp(-0.11, 0.11, t), 0.02)), 0xfff6ea], [sheet(14, 2, (s, t) => at((s - 0.5) * 2.9, 0.1 + t * 0.022, 0.022)), 0x3f9f90], [pillow(0.05, 0.035, 0.008, 0.4).translate(0, 0.02, A.rh * DEPTH + 0.028), 0xf6b7c6]], 'apron');
  m.material.side = THREE.DoubleSide; return m;
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const ground = promenade(u); add(ground, 0, 0, 0); ground.rotation.x = 0.16;
  const water = sea(u, 1.2, 0.4); add(water, 0.85, 0.2, -0.33);
  add(railing(u, 0.3, 1.4), 0, 0, -0.27);
  add(shelf(u, 0.3, 0.95, SY, SZ, XA, XB), 0, 0, 0);
  add(cart(u), 1.14, 0, 0.01);
  add(parasol(u, 0.33, 0.93, 0.12, 0.27), 1.13, 0, -0.04);
  const bird = gull(u); add(bird.group, 1.13, 1.066, -0.04);
  const seller = toy(u, { age: 'elder', hair: 'bun', outfit: 'sweater', top: 0xf6b7c6, trim: 0xfff6ea, bottom: 0x4a6a78, glasses: false });
  seller.head.parent.add(waistApron(u)); group.add(seller.group);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', skin: 'light', outfit: 'suit', top: 0x2e3a5c, bottom: 0x2e3a5c, tie: 0xd8a030, glasses: 0x22222a }); group.add(man.group);
  const pink = cone(u, PINK, 0xff9ab5, 3), choc = cone(u, CHOC, 0x1e0c06, 7); group.add(pink, choc); pink.scale.setScalar(BIG); choc.scale.setScalar(BIG);
  const bag = briefcase(u); group.add(bag);
  const lights = [[XA, 0xffc8ec], [XB, 0xffdc78]].map(([x, color]) => { const g = add(glow(u, { color, w: 0.42, h: 0.5, power: 1.3 }), x, SY + 0.19, SZ - 0.09); g.material.blending = THREE.NormalBlending; return g; });
  const sh = shadow(u, { w: 0.32, d: 0.16 }); group.add(sh);
  const toLocal = (p) => p.clone().sub(man.group.position).applyAxisAngle(V(0, 1, 0), -man.group.rotation.y);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { down: [3.9, 0.45], reach: [4.65, 0.55], lift: [5.25, 0.6], back: [9.0, 0.6], pickBag: [9.45, 0.45] });
    // which cone: -1 the pink (our left), +1 the brown, 0 neither
    const keys = [[0, 0], [0.2, 0], [0.65, -1], [0.95, -1], [1.45, 1], [1.75, 1], [2.1, -1], [2.3, -1], [2.6, 1], [2.75, 1], [3.0, -1], [3.1, -1], [3.35, 1], [3.45, 1], [3.9, 0], [10, 0]];
    let side = 0;
    for (let i = 1; i < keys.length; i++) if (v <= keys[i][0]) { const [a, x] = keys[i - 1], [b, y] = keys[i], k = (v - a) / (b - a); side = lerp(x, y, k * k * (3 - 2 * k)); break; }
    const holding = v >= 5.2 && v < 9.6, up = Math.min(T.lift, 1 - T.back);

    // ---- the man ----
    man.reset(); man.idle(t, LOOP); man.blink(bump(v, 1.2, 0.18) + bump(v, 4.3, 0.2) + bump(v, 7.9, 0.2));
    const stoop = inOut(v, 3.9, 0.45, 4.4, 0.4), reStoop = inOut(v, 9.35, 0.3, 9.65, 0.3);
    man.group.position.copy(L(MX + 0.02 * side, 0, -0.065 + 0.01 * up));
    man.hop(-0.075 * u * Math.max(stoop, reStoop));
    man.lean(0.07 * Math.abs(side) + 0.55 * stoop + 0.55 * reStoop, 0.22 * side - 0.12 * (stoop + reStoop));
    const lickL = inOut(v, 5.9, 0.25, 6.2, 0.2), lickR = inOut(v, 6.35, 0.25, 6.65, 0.2), peek = inOut(v, 5.55, 0.15, 5.7, 0.15), peek2 = inOut(v, 5.75, 0.1, 5.85, 0.15);
    man.face(v > 5.2 && v < 9.3 ? 'happy' : v < 4.0 ? 'thinking' : 'neutral', v > 5.2 ? 0.75 : 1);
    man.look(0.5 * side - 0.4 * peek + 0.4 * peek2 - 0.42 * lickL + 0.42 * lickR, -0.3 * Math.abs(side) - 0.2 * (stoop + reStoop) - 0.1 * (lickL + lickR), -0.1 * side - 0.08 * lickL + 0.08 * lickR);

    // ---- hands: cones ----
    for (const [s, hand, obj, x, lick] of [[-1, 'R', pink, XA, lickL], [1, 'L', choc, XB, lickR]]) {
      const home = L(x, SY + 0.004, SZ), grab = L(x, SY + 0.004 + GRIP, SZ);
      const high = L(MX + s * 0.215, 0.54, 0.09), mouth = L(MX + s * 0.11, 0.51, 0.1);
      const goal = grab.clone().lerp(high, up); goal.y += 0.05 * u * Math.sin(Math.PI * up);
      goal.lerp(mouth, lick);
      const k = Math.min(T.reach, 1 - between(v, 9.6, 9.95));
      if (k > 0) man.arm(hand, toLocal(goal), k);
      if (holding) { obj.position.copy(goal); obj.position.y -= GRIP * u; } else obj.position.copy(home);
      obj.position.z += 0.012 * u * (holding ? up : 0);
      obj.rotation.set(0.12 * lick, 0, -s * 0.06 * up + s * 0.2 * lick);
    }
    // ---- briefcase: carried low on his right, put down on the ground, picked up again ----
    const carried = man.handPos('R').applyAxisAngle(V(0, 1, 0), man.group.rotation.y).add(man.group.position); carried.z += 0.02 * u;
    const floor = L(0.5, 0.113, 0.02);
    const gone = v < 9.45 ? T.down : 1 - T.pickBag;
    bag.position.copy(carried).lerp(floor, gone); bag.rotation.y = 0.15;
    sh.position.copy(L(MX + 0.02 * side, 0.006, -0.06)); sh.set(1);

    // ---- glows ----
    const gA = Math.max(0, -side), gB = Math.max(0, side), both = Math.min(inOut(v, 6.7, 0.5, 8.9, 0.4), up);
    lights[0].position.copy(both > 0 ? V(pink.position.x, pink.position.y + 0.23 * u, pink.position.z - 0.09 * u) : L(XA, SY + 0.21, SZ - 0.09));
    lights[1].position.copy(both > 0 ? V(choc.position.x, choc.position.y + 0.23 * u, choc.position.z - 0.09 * u) : L(XB, SY + 0.21, SZ - 0.09));
    lights[0].set(Math.max(gA, 0.55 * both)); lights[1].set(Math.max(gB, 0.55 * both));

    // ---- the seller waits, chin on hand; then smiles ----
    seller.reset(); seller.idle(t + 1.3, LOOP); seller.blink(bump(v, 2.45, 0.2) + bump(v, 7.3, 0.2));
    seller.group.position.copy(L(1.12, 0, -0.13)); seller.group.rotation.y = -0.45;
    const chin = 1 - inOut(v, 5.3, 0.5, 8.9, 0.7);
    seller.lean(0.2 * chin, 0);
    if (chin > 0) seller.arm('L', [0.035 * u, 0.5 * u, 0.16 * u], chin);
    seller.face(v > 5.4 && v < 9.2 ? 'smile' : 'neutral', 1);
    seller.look(-0.3 + 0.18 * side, -0.05, 0.16 * chin);

    // the gull follows him
    bird.head.rotation.y = -0.2 + 0.95 * side - 0.7 * up;
    bird.head.rotation.z = 0.25 * inOut(v, 6.9, 0.3, 8.4, 0.4);
    water.userData.set(v / LOOP);
  } };
}
export const SCENES = { 'q-both-ices': make };
