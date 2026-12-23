// りっぱ splendid (w1551790): a five-storey castle on its curved stone base above a moat, seen by a very small wanderer.
// Loop 10 s, starts and ends on the whole castle in full light. 0-1.1 the sun leaves it (blue shade); 1.3-4.6 morning light
// climbs it, base then storey by storey; 4.6 the gold flashes; 4.0 the wanderer takes off his hat, 4.6-7.4 leans back to see
// it all, nearly topples at 6.8, catches himself; 8.8-9.7 hat back on. Herons, petals and the moat's image move all the time.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { still, sheet, lathe } from './toy-people-kit.js';
import { glow, mist, fader } from './scene-kit.js';
import { castle, climbing, moat, banks, trunks, blossom, bridge, hut } from './q-splendid-castle-parts.js';

const LOOP = 10, CX = 0.83, CZ = -0.17, SMALL = 0.47;
const tube = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), (pts.length - 1) * 3, r, 5);
const ball = (r, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 10, 7).scale(sx, sy, sz).translate(x, y, z);
const STEPS = [0.14, 0.39, 0.53, 0.67, 0.8, 0.92, 1.25];

function hills(u) {
  const hill = (x0, x1, y, amp, z, color, seed) => {
    const g = sheet(60, 1, (i, j) => {
      const x = lerp(x0, x1, i), env = Math.sin(Math.PI * Math.min(1, Math.max(0, i))) ** 0.6;
      return [x, j ? 0.1 + env * (y + amp * Math.cos((i - 0.12) * 16 + seed) + amp * 0.3 * Math.sin(i * 31 + seed * 3)) : 0.1, z];
    });
    return [g, color];
  };
  const m = still(u, [hill(0.34, 1.62, 0.46, 0.16, -0.5, 0x8fabd8, 0), hill(0.34, 1.6, 0.3, 0.09, -0.44, 0x56908a, 2.2)], 'hills');
  m.material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }); return m;
}
function heron(u, i) {
  const g = new THREE.Group(); g.name = 'heron' + i;
  const body = still(u, [
    [ball(0.022, 0, 0, 0, 1.9, 0.85, 1), 0xffffff], [tube([[-0.025, 0.004, 0], [-0.055, 0.024, 0], [-0.07, 0.02, 0]], 0.0065), 0xffffff],
    [ball(0.01, -0.072, 0.022, 0, 1.3, 1, 1), 0xffffff], [tube([[-0.08, 0.021, 0], [-0.112, 0.014, 0]], 0.0032), 0xe8a83c],
    [tube([[0.03, -0.004, 0], [0.095, -0.012, 0]], 0.0028), 0x3a3430], [ball(0.012, 0.043, 0, 0, 1.8, 0.4, 1), 0xffffff],
  ], 'heron-body', { glow: 0.5 });
  g.add(body);
  const wings = [-1, 1].map((s) => {
    const w = still(u, [[sheet(10, 4, (a, b) => [(b - 0.5) * 0.045 * (1 - a * 0.75) + a * a * 0.035, a * 0.008, s * a * 0.11]), 0xffffff],
      [sheet(4, 2, (a, b) => { const t = 0.78 + a * 0.22; return [(b - 0.5) * 0.045 * (1 - t * 0.75) + t * t * 0.035, t * 0.0085, s * t * 0.11]; }), 0x56606c]], 'wing', { glow: 0.5 });
    w.material = w.material.clone(); w.material.side = THREE.DoubleSide; g.add(w); return [w, s];
  });
  return { group: g, flap(a) { for (const [w, s] of wings) w.rotation.x = -s * a; } };
}
function kasa(u) {
  const m = still(u, [[lathe([[0.001, 0.062], [0.03, 0.045], [0.07, 0.018], [0.118, 0], [0.112, -0.006], [0.06, 0.012], [0.001, 0.04]]), 0xd3ab5e],
    [G.torus(0.055, 0.005, Math.PI * 2, 0, 0.027, 0).rotateX(0), 0x8a5a30]].slice(0, 1), 'kasa');
  return m;
}
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); root.name = 'root'; group.add(root);
  const uni = { uU: { value: u }, uFront: { value: 2 }, uEdge: { value: 0 }, uFlash: { value: 0 }, uPhase: { value: 0 }, uCx: { value: CX } };
  root.add(hills(u), banks(u), trunks(u), bridge(u), hut(u), moat(u, 0.16, 1.48, uni));
  const C = castle(u), keep = new THREE.Group(); keep.name = 'keep'; keep.position.set(CX * u, 0, CZ * u);
  keep.add(climbing(C.body, uni), climbing(C.gold, uni, true)); root.add(keep);
  const haze = mist(u, { color: 0xe8eef8, w: 1.2, h: 0.16 }); haze.position.set(CX * u, 0.2 * u, -0.42 * u); root.add(haze);
  const flash = [-0.078, 0.078].map((x) => { const g = glow(u, { color: 0xffd070, w: 0.2, h: 0.2 }); g.position.set((CX + x) * u, 1.14 * u, (CZ + 0.05) * u); root.add(g); return g; });
  const sun = glow(u, { color: 0xffd9a0, w: 1.1, h: 1.1 }); sun.position.set(CX * u, 0.65 * u, -0.55 * u); root.add(sun);

  const N = 620, pink = many([[new THREE.SphereGeometry(0.014 * u, 6, 4).scale(1, 1, 0.7), 0xffc3d6]], N / 2, 0.55), pale = many([[new THREE.SphereGeometry(0.013 * u, 6, 4).scale(1, 1, 0.7), 0xffe6ee]], N / 2, 0.6);
  pink.name = 'blossom'; pale.name = 'blossom-pale'; root.add(pink, pale);
  for (let i = 0; i < N; i++) { const [x, y, z, k] = blossom(i); (i % 2 ? pale : pink).set(i >> 1, x * u, y * u, z * u, k); }
  pink.commit(); pale.commit();
  const petals = many([[new THREE.SphereGeometry(0.011 * u, 7, 5).scale(1, 0.35, 0.75), 0xffd3e0]], 46, 0.7); petals.userData.flies = true; petals.name = 'petals'; root.add(petals);

  const birds = [0, 1, 2].map((i) => { const b = heron(u, i); root.add(b.group); return { ...b, fade: fader(b.group) }; });

  // the wanderer: very small, side on, looking up
  const pivot = new THREE.Group(), small = new THREE.Group(); pivot.name = 'wanderer'; small.scale.setScalar(SMALL); pivot.add(small); root.add(pivot);
  const man = toy(u, { age: 'adult', hair: 'bun', hairColor: 'black', outfit: 'sweater', top: 0x8c3b2a, bottom: 0x2b2f42, shoes: 0x3a2a1c, bag: 0xd9c9a0 }); small.add(man.group);
  const hat = kasa(u); hat.scale.setScalar(1.2); man.group.add(hat);
  const stick = still(u, [[tube([[0, 0, 0], [0.004, 0.32, 0], [0, 0.62, 0]], 0.014), 0x6b4626]], 'stick'); man.group.add(stick);
  const V = new THREE.Vector3(), H = man.dims;

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, P = v / LOOP;
    // the light: full, gone, climbing in steps
    let front = 1.3;
    if (v < 4.6) {
      if (v < 1.2) front = lerp(1.3, STEPS[0], EASE.smooth(between(v, 0.1, 1.15)));
      else { const s = Math.max(0, v - 1.35) / 0.52, i = Math.min(5, Math.floor(s)); front = s >= 6 ? STEPS[6] : lerp(STEPS[i], STEPS[i + 1], EASE.smooth(between(s - i, 0, 0.75))); }
    }
    uni.uFront.value = front; uni.uEdge.value = inOut(v, 1.3, 0.2, 4.3, 0.4);
    const fl = inOut(v, 4.5, 0.35, 5.0, 1.2); uni.uFlash.value = fl; uni.uPhase.value = P;
    const day = between(front, 0.2, 1.2);
    flash.forEach((g, i) => g.set(0.85 * fl + 0.1 * day + 0.25 * bump(v, 7.6 + i * 0.3, 0.6), P));
    sun.set(0.12 + 0.3 * day, P); haze.set(0.5, P);

    for (let i = 0; i < 46; i++) {
      const n = 1 + (i % 2), q = (P * n + rand(i, 1)) % 1;
      const x = 0.26 + rand(i, 2) * 1.2 - 0.2 * q + 0.03 * Math.sin(q * 14 + i), y = lerp(0.3 + rand(i, 3) * 0.55, 0.02, q);
      petals.set(i, x * u, y * u, (0.0 + rand(i, 4) * 0.4) * u, Math.min(1, Math.min(q, 1 - q) * 8), q * 9 + i, 0, q * 7);
    }
    petals.commit();
    birds.forEach((b, i) => {
      const q = (P + [0.34, 0.42, 0.83][i]) % 1, x = lerp(1.52, 0.2, q), y = [1.0, 1.09, 0.91][i] + 0.025 * Math.sin(q * 9 + i);
      b.group.position.set(x * u, y * u, [-0.3, -0.34, -0.26][i] * u); b.group.scale.setScalar([1, 0.85, 0.75][i]);
      b.group.rotation.set(0.12, 0.2, -0.05); b.flap(0.65 * Math.sin((P * 13 + i * 0.3) * 6.283)); b.fade(Math.min(1, Math.min(q, 1 - q) * 9));
    });

    // the wanderer
    const off = inOut(v, 3.7, 0.8, 8.8, 0.8), back = inOut(v, 4.5, 1.3, 7.7, 1.0), top = bump(v, 6.3, 1.3), sway = wobble(v, 7.0, 1.0, 2.2);
    man.reset(); man.idle(t, LOOP); man.face('neutral', 1); man.blink(bump(v, 2.2, 0.2) + bump(v, 8.3, 0.2));
    man.lean(-0.27 * back - 0.14 * top + 0.08 * sway, 0);
    man.look(0, 0.3 + 0.42 * back + 0.2 * top);
    pivot.position.set(0.3 * u, 0.012 * u, 0.39 * u);
    pivot.rotation.z = 0.08 * back + 0.13 * top + 0.05 * sway;
    small.rotation.y = Math.PI / 2 - 0.35;
    const flail = top + 0.4 * Math.abs(sway);
    const y0 = H.hip;
    man.arm('L', [0.2 * u, y0 + (0.09 + 0.2 * flail) * u, (0.14 + 0.1 * flail) * u], 1);
    man.arm('R', [-(0.19 + 0.06 * flail) * u, y0 + (0.05 + 0.25 * flail + 0.02 * off) * u, (0.1 - 0.02 * flail) * u], off);
    if (top > 0) man.legs(0.25, 0.25 * top);
    man.group.updateWorldMatrix(true, true);
    V.set(0, H.headY + H.headR * 1.02, -H.headR * 0.15); man.head.localToWorld(V); man.group.worldToLocal(V);
    hat.position.copy(V); hat.rotation.set(-0.15 - 0.45 * back, 0, 0); 
    const hand = man.handPos('R'); hand.x -= 0.035 * u; hand.z += 0.02 * u; hand.y -= 0.02 * u;
    const k = EASE.smooth(between(off, 0.3, 1));
    hat.position.lerp(hand, k); hat.position.x -= Math.sin(Math.PI * k) * 0.12 * u; hat.rotation.z = 1.25 * k; hat.rotation.x *= 1 - k;
    const sp = man.handPos('L'); stick.position.set(sp.x, 0, sp.z); stick.rotation.set(0, 0, 0); stick.scale.y = Math.max(0.6, (sp.y / u + 0.08) / 0.62);
  } };
}
export const SCENES = { 'q-splendid-castle': make };
