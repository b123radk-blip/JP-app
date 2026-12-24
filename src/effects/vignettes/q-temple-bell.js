// 鳴る (w1532910): dusk on a hill. A great bronze bell in an open wooden tower, a striking log on two ropes, a monk.
// 10 s: he draws the log back a little (0.7-1.9), further (2.0-3.3), then with his whole body (3.5-4.5) and lets it swing:
// it strikes at 4.95. The bell trembles, rings of golden light widen from it (to 9.5), maple leaves fall, the mist opens,
// crows rise from the pine, the pond ripples; the monk stands with bowed head. All has settled again at 10.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { mist, glow } from './scene-kit.js';
import { toy } from './toy-people.js';
import { still, tube } from './toy-people-kit.js';
import * as P from './q-temple-bell-parts.js';
const LOOP = 10, HIT = 4.95, ROPE = 0.37, TOUCH = 0.05;
const { BX, R, STRIKE, TOP, BEAM, LOG, LR } = P;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'temple'; root.position.copy(L(0, 0, 0)); group.add(root);
  const at = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); root.add(o); return o; };
  root.add(P.hills(u), P.pine(u), P.ground(u), P.tower(u));
  const bell = at(P.bell(u), BX, TOP, -0.02);
  at(still(u, [[new THREE.CylinderGeometry(0.012, 0.012, 0.05, 10), 0x2a2420]], 'bell-pin'), BX, BEAM - 0.015, -0.02);
  const log = at(P.log(u), 0.6, STRIKE, -0.02);
  const ropes = [-0.09, 0.09].map(() => { const r = P.cord(u, 'log-rope'); root.add(r); return r; });
  const pull = P.cord(u, 'pull-rope', 0xe0502c, 0.011); root.add(pull);
  const monk = toy(u, { age: 'adult', hair: 'none', outfit: 'sweater', skin: 'warm', top: 0x45404e, bottom: 0x35323e, shoes: 0xd8d0c0, skirt: true }); root.add(monk.group); const MS = 0.87; monk.group.scale.setScalar(MS);
  const sash = still(u, [[tube([[0.07, 0.59, 0.02], [0.035, 0.535, 0.07], [-0.025, 0.46, 0.078], [-0.075, 0.39, 0.052]], 0.016), 0xc87a24]], 'sash'); monk.group.add(sash);
  const tree = P.maple(u); root.add(tree.mesh, tree.trunk);
  const pond = P.pond(u, LOOP); at(pond.mesh, 1.2, 0.055, 0.27);
  const crows = [0, 1, 2].map((i) => { const c = P.crow(u); root.add(c.group); return c; });
  const rings = P.rings(u); at(rings.mesh, 0, 0, -0.07);
  const haze = at(glow(u, { color: 0xff8a50, w: 1.5, h: 1.05 }), 1.0, 0.55, -0.48);
  const mists = [[0.68, 0.17, -0.36, 1], [1.22, 0.19, -0.36, 2], [0.7, 0.06, 0.22, 3]].map(([x, y, z, s]) => ({ m: at(mist(u, { color: 0xb8a8d0, w: 0.78, h: 0.19, seed: s }), x, y, z), x, y, z }));
  const span = (cord, a, b) => { const d = b.clone().sub(a); cord.position.copy(a); cord.scale.set(1, d.length() / u, 1); cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  const V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const rest = BX - R * 0.9 - LOG / 2 - TOUCH * 1;          // log centre at rest: its end a finger short of the bell

  // the log's swing: angle of its ropes, + toward the bell
  const touch = Math.asin(TOUCH / ROPE);
  const swing = (v) => {
    const s = EASE.smooth;
    let a = -0.2 * (s(between(v, 0.7, 1.35)) - s(between(v, 1.35, 1.95))) - 0.34 * (s(between(v, 2.0, 2.75)) - s(between(v, 2.75, 3.35)));
    a += -0.58 * s(between(v, 3.5, 4.45));
    if (v > 4.58) a = lerp(-0.58, touch, Math.pow(between(v, 4.58, HIT), 1.8));
    if (v > HIT) { const k = v - HIT; a = touch * Math.cos(k * 3.4) * Math.exp(-k * 0.2) - 0.22 * Math.sin(Math.min(Math.PI, k * 2.2)) * Math.exp(-k * 0.3); a *= 1 - s(between(v, 8.6, 9.7)); }
    return a;
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, live = A.u < 0 ? 0 : 1;
    const a = swing(v), lx = rest + ROPE * Math.sin(a), ly = STRIKE + ROPE * (1 - Math.cos(a));
    log.position.set(lx * u, ly * u, -0.02 * u);
    [-0.09, 0.09].forEach((dx, i) => span(ropes[i], V(rest + dx, STRIKE + ROPE + 0.02, -0.02), V(lx + dx, ly + LR, -0.02)));
    // the bell: struck, it swings a hair and trembles
    const k = v - HIT, ring = k > 0 ? Math.exp(-k * 0.55) * (1 - between(v, 9.0, 9.8)) * live : 0;
    bell.rotation.z = ring * (0.055 * Math.sin(k * 5.2) + 0.018 * Math.sin(k * 41));
    bell.position.set((BX + 0.006 * ring * Math.sin(k * 57)) * u, TOP * u, -0.02 * u);
    bell.scale.set(1 + 0.022 * ring * Math.sin(k * 33), 1, 1 - 0.022 * ring * Math.sin(k * 33));
    rings.set(k * live, 1 - between(v, 9.1, 9.8));
    haze.set(0.34 + 0.16 * ring, t / LOOP);
    const open = inOut(v, 5.5, 1.2, 8.4, 1.4);
    mists.forEach((m, i) => { const side = i === 1 ? 1 : -1; m.m.position.set((m.x + side * (i === 2 ? 0.05 : 0.16) * open) * u, (m.y - 0.02 * open) * u, m.z * u); m.m.set((i === 2 ? 0.45 : 0.75) * (1 - 0.6 * open), (t / LOOP + i * 0.33) % 1); });
    tree.set(v * live, t, LOOP);
    pond.set(live && v > 5.5 ? v - 5.5 : -1, t);
    crows.forEach((c, i) => {
      const home = [[1.41, 0.9, -0.26], [1.5, 0.99, -0.26], [1.34, 0.71, -0.26], [1.52, 0.84, -0.26]][i], out = EASE.smooth(between(v, 5.7 + i * 0.16, 8.3 + i * 0.16)), go = v > 8.9 ? 0 : out, fly = go > 0 && go < 1;   // gone by 8.9, then back in the pine
      const to = [[0.56, 1.16], [0.92, 1.23], [0.32, 1.02], [1.3, 1.21]][i];
      const x = lerp(home[0], to[0], go), y = lerp(home[1], to[1], Math.sin(go * Math.PI * 0.5));
      c.group.position.set(x * u, y * u, lerp(home[2], 0.26, Math.min(1, go * 2)) * u); c.group.rotation.y = to[0] < home[0] ? Math.PI : 0;
      const s = 1.55 * (v > 8.9 ? between(v, 9.1, 9.7) : 1 - between(go, 0.8, 1)); c.group.scale.setScalar(Math.max(1e-3, s));
      c.flap(fly ? 0.75 * Math.sin(v * 17 + i * 2) : -1.35);
    });
    // the monk: holds the rope, steps back with the big pull, bows while it sounds
    monk.reset(); monk.idle(t, LOOP);
    const step = EASE.smooth(between(v, 3.5, 4.4)) - EASE.smooth(between(v, 5.3, 6.1)), mx = 0.28 - 0.06 * step, my = 0.13, mz = 0.2, turn = 0.72;
    monk.group.position.set(mx * u, my * u, mz * u); monk.group.rotation.y = turn;
    monk.legs(v * 1.3, bump(v, 3.5, 0.9) + bump(v, 5.3, 0.8));
    const bow = EASE.smooth(between(v, 5.5, 6.4)) - EASE.smooth(between(v, 8.7, 9.6));
    const push = 1 - EASE.smooth(between(v, 4.6, 5.5)) + EASE.smooth(between(v, 9.5, 9.9));   // how much his body still follows the log
    const lean = (-0.55 * a - 0.28 * step) * push + 0.3 * bow;
    monk.lean(lean, 0);
    monk.face('neutral', 1); monk.blink(Math.max(bow, bump(v, 1.7, 0.2))); monk.look(0.1, lerp(0.03, -0.42, bow));
    // the hands: on the pull rope, which hangs from the log; let go after the strike and folded in front for the bow
    const hold = 1 - EASE.smooth(between(v, 5.15, 5.6)) + EASE.smooth(between(v, 9.3, 9.9));
    const hand = V(0.44 + 0.28 * Math.sin(Math.min(0, a)) * push, 0.42 - 0.04 * step, 0.25);
    const local = hand.clone().sub(monk.group.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -turn).divideScalar(MS);
    for (const [side, s] of [['R', -1], ['L', 1]]) {
      const grip = [local.x + s * 0.022 * u, local.y - s * 0.02 * u, local.z], fold = [s * 0.014 * u, 0.44 * u, 0.15 * u];
      monk.arm(side, grip.map((g, i) => lerp(fold[i], g, hold)), Math.max(hold, bow));
    }
    sash.rotation.x = lean * 0.8; sash.position.set(0, (0.38 - 0.38 * Math.cos(sash.rotation.x)) * u, -0.38 * Math.sin(sash.rotation.x) * u);
    const palm = monk.handPos('R').multiplyScalar(MS).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn).add(monk.group.position);
    const held = palm.lerp(V(lx - 0.155, STRIKE - 0.15, 0.03), 1 - Math.min(1, hold));
    span(pull, V(lx - 0.15, ly - LR * 0.5, 0.02), held);
  } };
}
export const SCENES = { 'q-temple-bell': make };
