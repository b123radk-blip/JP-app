// 便利 (w1512610) "convenient; handy": この道具はとても便利です. A workbench: left a heap of nine single tools, right one red
// pocket tool. From 0.7 its nine steel parts swing out one after another (every 0.45 s); each time the matching single
// tool hops, turns grey and vanishes. 4.8-8.5 HOLD: the bench is empty on the left, the tool stands open like a fan of
// steel and turns once (5.5-7.0) with light running over it. 8.5 it folds up with a rattle, the heap drops back; loop 10 s.
import * as THREE from 'three';
import { acts, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { pocket, blade, tool, bench, legs } from './q-handy-tool-parts.js';

const LOOP = 10, MX = 0.8, TX = 1.04, PS = 1.14, TOP = 0.18, LEAN = 0.34;
// the parts in the order they open (left to right): [kind, degrees from straight up]
const FAN = [['file', -100], ['screwdriver', -77], ['saw', -54], ['scissors', -28], ['magnifier', 0], ['corkscrew', 28], ['opener', 53], ['tinopener', 77], ['tweezers', 100]];
// where each single tool lies in the heap: [x, z, height above the bench, lean back, turn]
const HEAP = {
  file: [0.36, 0.13, 0.09, -0.85, 1.25], screwdriver: [0.52, -0.2, 0.42, -0.1, -0.55], saw: [0.31, -0.16, 0.31, -0.15, 0.35],
  scissors: [0.48, 0.17, 0.11, -0.6, -0.2], magnifier: [0.72, -0.18, 0.33, -0.1, 0.45], corkscrew: [0.73, 0.17, 0.09, -0.6, 0.8],
  opener: [0.63, 0.0, 0.23, -0.35, 1.3], tinopener: [0.33, 0.03, 0.18, -0.35, -0.65], tweezers: [0.76, -0.03, 0.18, -0.3, -0.9],
};

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const halo = glow(u, { color: 0x8fb0d8, w: 1.0, h: 1.05, power: 1.7 }); halo.position.copy(L(TX, 0.56, -0.36)); group.add(halo);
  const W = new THREE.Group(); W.name = 'table'; W.position.copy(L(MX, TOP, 0)); W.rotation.x = LEAN; group.add(W);
  const T = new THREE.Group(); T.position.x = -MX * u; W.add(T);
  const at = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); T.add(o); return o; };
  at(bench(u), MX, 0, 0);
  const feet = legs(u); feet.position.copy(L(MX, 0, 0)); group.add(feet);
  const lamp = glow(u, { color: 0xffe2b8, w: 0.62, h: 0.42 }); lamp.rotation.x = -Math.PI / 2; at(lamp, TX, 0.003, 0.02);
  at(shadow(u, { w: 0.34, d: 0.2 }), TX, 0.005, 0.03);
  const P = pocket(u); P.group.position.copy(L(TX, TOP - 0.002, 0.02)); P.group.scale.setScalar(PS); group.add(P.group);
  const parts = FAN.map(([kind, deg], i) => { const b = blade(u, kind, i); P.group.add(b.group); return { ...b, kind, a: deg * Math.PI / 180 }; });
  const heap = FAN.map(([kind]) => {
    const [x, z, y, lean, turn] = HEAP[kind], o = tool(u, kind), g = new THREE.Group(); g.name = `heap-${kind}`;
    g.add(o.mesh); o.mesh.rotation.set(lean, 0, turn, 'XYZ'); at(g, x, y, z);
    return { g, U: o.U, y };
  });

  const under = at(shadow(u, { w: 0.62, d: 0.46 }), 0.52, 0.006, 0.02);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const k = (s, d, e = EASE.smooth) => e(between(v, s, s + d));
    halo.set(0.42, ph); lamp.set(0.32 + 0.12 * (k(4.4, 0.8) - k(8.4, 0.8)), ph);

    P.group.rotation.y = Math.PI * 2 * k(5.5, 1.5);
    P.steel.userData.U.uS.value = v > 7.2 && v < 8.3 ? lerp(-0.1, 0.55, between(v, 7.35, 8.2)) : -9;
    let left = 0;
    parts.forEach((p, i) => {
      const open = 0.7 + 0.45 * i, shut = 8.5 + 0.06 * i;
      const f = k(open, 0.3, EASE.back) - k(shut, 0.2, EASE.in);
      const folded = p.a > 0 || p.kind === 'magnifier' ? Math.PI : -Math.PI;
      p.group.rotation.z = -lerp(folded, p.a, f);
      p.group.rotation.y = 0;
      p.group.visible = f > 0.02;
      // light: a flash as it clicks open, then a ripple that runs through the fan during the hold
      const run = between(v, 7.15 + i * 0.07, 7.75 + i * 0.07), click = between(v, open + 0.2, open + 0.62);
      p.U.uS.value = click > 0 && click < 1 ? lerp(-0.1, 0.5, click) : run > 0 && run < 1 ? lerp(-0.1, 0.5, run) : -9;

      // the single tool it replaces: a hop, grey, gone; later it drops back
      const h = heap[i], gone = k(open + 0.55, 0.3, EASE.in), back = k(9.05 + 0.05 * ((i * 4) % 9), 0.35, EASE.out);
      const away = v < 9 ? gone : 1 - back, sc = Math.max(0.001, 1 - away);
      h.g.position.y = (h.y + 0.09 * bump(v, open + 0.08, 0.34) - 0.06 * (v < 9 ? gone : 0) + 0.14 * (v >= 9 ? 1 - back : 0)) * u;
      h.g.scale.setScalar(sc); h.g.visible = sc > 0.012;
      h.U.uGrey.value = k(open + 0.22, 0.2) * (v < 9 ? 1 : 0);
      left += Math.min(1, sc) / 9;
    });
    under.set(left);
  } };
}
export const SCENES = { 'q-handy-tool': make };
