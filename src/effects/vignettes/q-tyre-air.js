// 空気 air (w1245470): a bicycle's front wheel in a brick yard, its tyre flat. Two hands pump; pale blue curls of air run
// along the clear hose and circle inside the tyre, which grows round and lifts the rim (0.5..3.2). A thumb tests it (3.9),
// the valve is let go by mistake (4.8..5.7: a blue whirl scatters the leaves and spins the pinwheel), then two long, slow
// strokes fill it again (6.2..9.2, the key picture). The tyre sighs flat and new leaves fall as the loop closes (10 s).
import * as THREE from 'three';
import { acts, timeline, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { realHand } from '../pieces/real-hand.js';
import { shadow } from './scene-kit.js';
import { tyre, wheel, fork, pump, hose, yard, potMill, curl, leaf, gy, WX, PX, FLAT, FULL, VA } from './q-tyre-air-parts.js';

const LOOP = 10, STROKES = [[0.4, 0.45, 0.5], [1.35, 0.45, 0.5], [2.3, 0.45, 0.5], [6.25, 0.55, 0.8], [7.75, 0.55, 0.8]];   // [at, up, down]

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(yard(u), 0, 0, 0);
  const T = put(tyre(u), WX, FLAT, 0), W = put(wheel(u), WX, FLAT, 0), F = put(fork(u), WX, FLAT, 0);
  const P = pump(u); put(P.group, PX, 0, 0);
  const H = hose(u); put(H.group, 0, 0, 0);
  const M = potMill(u); put(M.group, 1.35, gy(0.2), 0.2);
  const shade = put(shadow(u, { w: 0.6, d: 0.24 }), WX, 0.006, 0.02); put(shadow(u, { w: 0.34, d: 0.18 }), PX, 0.004, 0.03);
  const hands = [['R', -1], ['L', 1]].map(([side, s]) => { const h = realHand(u, { side, size: 0.27, sleeve: 0x45668c, cuff: 0x7d9cbd, arm: 0.6 }); group.add(h.group); return { h, s }; });
  const inside = many([[curl(u, 0.04), 0xbfeaff]], 12, 1); inside.name = 'air-in-hose'; inside.userData.flies = true; group.add(inside);
  const wind = many([[curl(u, 0.05), 0xaee2ff]], 9, 1); wind.name = 'air-in-tyre'; wind.userData.flies = true; group.add(wind);
  const arcs = many([[new THREE.TorusGeometry(0.36 * u, 0.0075 * u, 6, 24, 0.75), 0x9fdcff]], 4, 1); arcs.name = 'air-wind'; arcs.userData.flies = true; group.add(arcs);
  const burst = many([[curl(u, 0.04), 0xc4ecff]], 26, 1); burst.name = 'air-burst'; burst.userData.flies = true; group.add(burst);
  const LEAVES = [0xd9822b, 0xb4471f, 0xe3b23c, 0x8c5a2b];
  const heaps = LEAVES.map((c, k) => { const d = many([[leaf(u), c]], 9, 0.45); d.name = 'leaves' + k; d.userData.flies = true; group.add(d); return d; });

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // the pump: handle height, air pushed (down strokes), how far the air has travelled
    let up = 0, flow = 0, gone = 0;
    for (const [at, a, b] of STROKES) {
      up += EASE.smooth(between(v, at, at + a)) - EASE.smooth(between(v, at + a, at + a + b));
      flow = Math.max(flow, inOut(v, at + a * 0.8, 0.2, at + a + b + 0.1, 0.35)); gone += between(v, at + a, at + a + b + 0.3);
    }
    flow = Math.max(flow, inOut(v, 6.6, 0.4, 9.0, 0.4)); gone = gone * 0.9 + v * 0.35;
    const d = (i) => EASE.smooth(between(v, STROKES[i][0] + STROKES[i][1], STROKES[i][0] + STROKES[i][1] + STROKES[i][2] + 0.1));
    const leak = EASE.smooth(between(v, 4.8, 5.7)), sigh = EASE.smooth(between(v, 9.15, 9.95));
    const f = (0.32 * d(0) + 0.33 * d(1) + 0.35 * d(2) - 0.22 * leak + 0.12 * d(3) + 0.1 * d(4)) * (1 - sigh);
    const hc = lerp(FLAT, FULL, f), hy = 0.53 + 0.17 * up;
    T.morphTargetInfluences[0] = 1 - f; T.position.copy(L(WX, hc, 0)); W.position.copy(T.position); F.position.copy(T.position);
    H.clear.morphTargetInfluences[0] = H.stripe.morphTargetInfluences[0] = 1 - f;
    H.end.position.copy(L(WX + 0.235 * Math.cos(VA), hc + 0.235 * Math.sin(VA) - 0.012, 0.045));
    shade.set(lerp(1, 0.75, f));
    P.handle.position.y = hy * u; P.needle.rotation.z = 2.2 - 3.6 * f;

    // the hands: both on the handle; the one next to the wheel goes to test the tyre and knocks the valve
    const test = inOut(v, 3.15, 0.55, 5.6, 0.6), low = EASE.smooth(between(v, 4.25, 4.75)), press = bump(v, 3.75, 0.3) + bump(v, 4.05, 0.3);
    for (const { h, s } of hands) {
      const k = s < 0 ? test : 0;
      const on = L(PX + s * 0.09, hy, 0.004), rim = L(WX + 0.312 - 0.02 * press, hc + 0.232 - 0.016 * press, 0.065), valve = L(WX + 0.26 * Math.cos(VA) + 0.008, hc + 0.26 * Math.sin(VA) + 0.008, 0.065);
      const at = on.lerp(rim.lerp(valve, low), k); at.z += Math.sin(Math.PI * k) * 0.08 * u;
      const fg = new THREE.Vector3(-s * 0.28, -1, -0.15).lerp(new THREE.Vector3(-0.82, -0.2, -0.3), k).normalize();
      const palm = new THREE.Vector3(0, 0, -1).lerp(new THREE.Vector3(-0.3, -1, 0), k).normalize();
      const elbow = at.clone().add(new THREE.Vector3(s * 0.16, 0.36, 0.08).lerp(new THREE.Vector3(0.36, 0.22, 0.12), k).multiplyScalar(u));
      h.pose(h.grip(0.023 * u), 'point', k);
      h.place({ at, by: k > 0.5 ? 'index' : 'grip', fingers: fg, palm, elbow });
    }

    // air in the hose: curls running from the pump into the tyre
    const c = H.curves;
    for (let i = 0; i < 12; i++) {
      const x = (i / 12 + gone * 0.55) % 1, a = c[0].getPointAt(x), b = c[1].getPointAt(x), p = L(lerp(a.x, b.x, f), lerp(a.y, b.y, f), lerp(a.z, b.z, f));
      inside.set(i, p.x, p.y, p.z, flow * Math.min(1, x * 8, (1 - x) * 8) * (0.85 + 0.15 * rand(i, 1)), v * 6 + i);
    }
    inside.commit();
    // air in the tyre: curls and streaks going round like a wind, more the rounder it is
    const k = Math.min(1, f * 1.6) * (0.35 + 0.65 * Math.max(flow, inOut(v, 3, 0.2, 4.7, 0.3))), turn = v * 1.9 + gone * 1.2;
    for (let i = 0; i < 9; i++) { const a = VA + i / 9 * Math.PI * 2 + turn, p = L(WX + 0.362 * Math.cos(a), hc + 0.362 * Math.sin(a), 0.068); wind.set(i, p.x, p.y, p.z, k * (0.8 + 0.3 * rand(i, 3)), v * 5 + i * 2); }
    wind.commit();
    for (let i = 0; i < 4; i++) { const p = L(WX, hc, 0.064); arcs.set(i, p.x, p.y, p.z, k > 0.3 ? 1 : 0, VA + i * Math.PI / 2 + turn * 1.25); }
    arcs.commit();
    // pffft: the whirl out of the valve, toward the leaves and the pinwheel
    const vx = WX + 0.235 * Math.cos(VA), vy = hc + 0.235 * Math.sin(VA);
    for (let i = 0; i < 26; i++) {
      const x = between(v, 4.75 + i * 0.033, 5.35 + i * 0.038), on = x > 0 && x < 1, a = i * 2.4 + x * 9, r = (0.02 + 0.09 * x) * (0.5 + rand(i, 2));
      const p = L(vx + 0.6 * x + r * 0.5 * Math.cos(a), vy + r * Math.sin(a) + 0.05 * x, 0.08 + 0.16 * x + r * 0.4 * Math.cos(a));
      burst.set(i, p.x, p.y, p.z, on ? Math.sin(Math.PI * x) * (0.7 + x * 0.9) : 0, a * 1.5);
    }
    burst.commit();
    M.mill.rotation.z = -Math.PI * 2 * (3 * EASE.out(between(v, 4.95, 7.4)) + EASE.smooth(between(v, 0, LOOP)));
    // the heap: blown off to the right; new leaves flutter down onto it at the end
    for (let i = 0; i < 36; i++) {
      const bx = 0.99 + (rand(i, 1) - 0.5) * 0.22, bz = 0.22 + (rand(i, 2) - 0.5) * 0.11, by = gy(bz) + 0.008 + rand(i, 3) * 0.07 * (1 - Math.abs(bx - 0.99) * 6);
      const x = EASE.out(between(v, 4.95 + rand(i, 4) * 0.35, 6.0 + rand(i, 4) * 0.5)), back = between(v, 8.1 + rand(i, 5) * 0.8, 9.1 + rand(i, 5) * 0.8);
      let px = bx + x * (0.22 + rand(i, 6) * 0.3), py = by + Math.sin(Math.PI * x) * (0.12 + rand(i, 7) * 0.3), sc = 1.2 * (1 - between(x, 0.6, 1)), rz = rand(i, 8) * 6 + x * 9;
      if (back > 0) { px = bx + Math.sin(back * 7 + i) * 0.04 * (1 - back); py = by + (1 - back) * 0.32; sc = 1.2 * between(back, 0, 0.3); rz = rand(i, 8) * 6 + (1 - back) * 4; }
      const p = L(px, Math.max(gy(bz) + 0.006, py), bz + x * 0.05); heaps[i % 4].set(Math.floor(i / 4), p.x, p.y, p.z, sc, rz);
    }
    heaps.forEach((h) => h.commit());
  } };
}
export const SCENES = { 'q-tyre-air': make };
