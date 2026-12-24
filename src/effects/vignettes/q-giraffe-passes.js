// 通る "to go by" (w1433030): a kitchen on the third floor, played straight. The head and neck of a giraffe glide past the
// broad window from left to right with the nod of a walk. 0.7-3.0 in from the left; 3.0-5.6 it slows, turns an eye to us,
// takes one geranium with its tongue; 5.6-7.6 out on the right, chewing; 7.6-9.0 a little one's tuft hops by at the sill;
// the cat's head follows from left to right; 9.0-10 the geranium, the toast and the cat go back.
import * as THREE from 'three';
import { inOut, bump, lerp, EASE, acts } from './timeline.js';
import { places, between } from './helpers.js';
import { shadow, glow } from './scene-kit.js';
import { wall, outside, curtain, flowerBox, bloom, breakfast, cat, giraffe, tongue, NECK_TOP } from './q-giraffe-passes-parts.js';

const LOOP = 10, SPOT = [0.86, 0.475];
const PATH = [[0, 0.06], [0.6, 0.08], [1.6, 0.31], [2.7, 0.57], [3.6, 0.65], [5.3, 0.7], [6.6, 0.9], [8.2, 1.62], [10, 1.62]];
// a smooth curve through the keys (Catmull-Rom), so the walk never jerks
const along = (v) => {
  let i = 0; while (i < PATH.length - 2 && v > PATH[i + 1][0]) i++;
  const [a, xa] = PATH[i], [b, xb] = PATH[i + 1], h = b - a, k = between(v, a, b);
  const slope = (j) => (j <= 0 || j >= PATH.length - 1 ? 0 : (PATH[j + 1][1] - PATH[j - 1][1]) / (PATH[j + 1][0] - PATH[j - 1][0]));
  const k2 = k * k, k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * xa + (k3 - 2 * k2 + k) * h * slope(i) + (-2 * k3 + 3 * k2) * xb + (k3 - k2) * h * slope(i + 1);
};

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'plan'; root.position.copy(L(0, 0, 0)); group.add(root);      // unit space: plan points
  const at = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); root.add(o); return o; };
  at(wall(u), 0, 0, 0); at(outside(u), 0, 0, 0);
  const curtains = [curtain(u, -1), curtain(u, 1)]; curtains.forEach((c) => at(c, 0, 0, 0));
  at(flowerBox(u, [[0.5, 0.47], [0.6, 0.455], [1.02, 0.475]]), 0, 0, 0);
  const picked = at(bloom(u, 'picked'), SPOT[0], SPOT[1], -0.125);
  const table = breakfast(u); at(table.group, 0.53, 0.205, 0.14).rotation.x = 0.2;
  const puss = at(cat(u), 1.18, 0.344, -0.02); puss.scale.setScalar(1.08);
  const g = giraffe(u, root); at(g.neck, 0, 0, -0.25); g.neck.scale.setScalar(1.28); g.small.scale.setScalar(1.22); at(g.small, 0, 0, -0.2);
  const lick = at(tongue(u, root), 0, 0, 0);
  const shade = shadow(u, { w: 0.4, d: 0.24, color: 0x0a1418 }); shade.rotation.x = Math.PI / 2; at(shade, 0, 0.21, -0.069);
  const shade2 = shadow(u, { w: 0.34, d: 0.22, color: 0x140c08 }); at(shade2, 0, 0.21, 0.15).rotation.x = 0.2;
  const sun = at(glow(u, { color: 0xffd9a0, w: 0.75, h: 0.5 }), 0.62, 0.34, 0.2); sun.rotation.z = -0.5;

  const M = new THREE.Matrix4(), mouth = new THREE.Vector3(), to = new THREE.Vector3(), dir = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v;
    curtains.forEach((c) => c.userData.set(v / LOOP));

    // ---- the giraffe: a walking nod that eases while it looks and nibbles ----
    const x = along(v), busy = inOut(v, 2.8, 0.8, 5.0, 0.6), stride = x * 2 * Math.PI / 0.26, walk = 1 - 0.85 * busy;
    const here = v > 0.4 && v < 8.3;
    const dip = inOut(v, 3.7, 0.65, 4.65, 0.6);                              // head down to the flower
    g.neck.visible = here;
    g.neck.position.set((x - 0.2) * u, (0.18 + 0.022 * Math.sin(stride * 2) * walk - 0.012 * dip) * u, -0.25 * u);
    g.neck.rotation.z = 0.05 * Math.sin(stride) * walk - 0.27 * dip;
    const turn = inOut(v, 3.0, 0.6, 5.1, 0.6), chew = between(v, 4.7, 4.9);
    g.head.rotation.set(0.04 * turn, -0.72 * turn, -g.neck.rotation.z * 0.3 - 0.06 + 0.07 * Math.sin(stride + 1) * walk - 0.36 * dip + 0.07 * Math.sin(v * 13) * chew * (1 - between(v, 7, 7.5)), 'YXZ');
    g.neck.updateMatrix(); g.head.updateMatrix(); M.multiplyMatrices(g.neck.matrix, g.head.matrix);
    mouth.set(0.2 * u, -0.043 * u, 0.012 * u).applyMatrix4(M);

    // ---- tongue and the geranium ----
    const out = inOut(v, 4.05, 0.35, 4.5, 0.4), home = to.set(SPOT[0] * u, SPOT[1] * u, -0.125 * u);
    const tip = mouth.clone().lerp(home, out);
    lick.visible = here && out > 0.02;
    dir.subVectors(tip, mouth); const len = dir.length();
    lick.position.copy(mouth); lick.quaternion.setFromUnitVectors(UP, dir.normalize()); lick.scale.set(1, len / u < 0.002 ? 0.002 : len / u, 1); lick.children[0].scale.y = u;
    lick.children[0].scale.set(1, 1, 1);
    const taken = v >= 4.42, held = taken && v < 7.4, back = between(v, 9.0, 9.7);
    if (held) {
      const eat = between(v, 5.0, 7.0);
      picked.position.copy(tip).y -= 0.004 * u; picked.position.z += 0.03 * u; picked.scale.setScalar(1 - 0.5 * eat); picked.rotation.z = -1.0 * between(v, 4.42, 5.0) + 0.12 * Math.sin(v * 13) * chew;
      picked.visible = x < 1.15;
    } else {
      const k = taken ? EASE.out(back) : 1;
      picked.position.set(SPOT[0] * u, (SPOT[1] - 0.06 * (1 - k)) * u, -0.125 * u); picked.scale.setScalar(Math.max(0.01, k)); picked.rotation.z = 0; picked.visible = k > 0.02;
    }

    // ---- the little one hops by ----
    const s = between(v, 7.9, 9.3), hop = Math.abs(Math.sin(s * Math.PI * 4));
    g.small.visible = s > 0 && s < 1;
    g.small.position.set(lerp(0.26, 1.36, s) * u, (0.48 + 0.09 * hop) * u, -0.195 * u);
    g.small.rotation.z = -0.12 * Math.sin(s * Math.PI * 8);

    // ---- the kitchen ----
    const sh = inOut(v, 1.0, 0.8, 6.6, 0.8);
    shade.position.x = (x - 0.1) * u; shade.set(sh * 0.9);
    shade2.position.x = lerp(0.3, 0.75, between(v, 1.4, 6.6)) * u; shade2.set(inOut(v, 1.8, 0.8, 5.8, 0.8));
    sun.set(0.16 * (1 - 0.8 * sh));
    const pop = EASE.back(between(v, 2.1, 2.4)) - EASE.smooth(between(v, 9.1, 9.7));
    table.toast.position.set(-0.17 * u, (0.092 + 0.082 * pop + 0.03 * bump(v, 2.1, 0.45)) * u, 0);
    table.toast.rotation.z = 0.06 * pop;
    // the cat watches it go by: left, ahead, right, and after the little one
    const { head, eyes, tail } = puss.userData;
    let look = lerp(-1.15, 0.95, EASE.smooth(between(v, 1.2, 7.3)));
    look = lerp(look, -0.9, EASE.smooth(between(v, 7.35, 7.7)));
    look = lerp(look, 0.9, between(v, 7.8, 8.9));
    look = lerp(look, -1.15, EASE.smooth(between(v, 9.2, 9.95)));
    head.rotation.set(-0.22 * inOut(v, 1.5, 0.8, 6.3, 0.8) + 0.2 * inOut(v, 7.4, 0.4, 8.9, 0.4), look, 0);
    eyes.scale.y = 1 - 0.9 * (bump(v, 0.5, 0.2) + bump(v, 6.0, 0.2));
    tail.rotation.z = 0.14 * Math.sin(v * 2 * Math.PI * 4 / LOOP);
  } };
}
export const SCENES = { 'q-giraffe-passes': make };
