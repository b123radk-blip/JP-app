// 雪 snow: a shiba trots through falling snow, snow builds on its back/head/tail, it shakes it off in rings, trots back dusted again (loop 8)
import * as THREE from 'three';
import { acts } from './timeline.js';
import { createModel } from '../models.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { between } from './helpers.js';

const D = Math.PI / 180;
const DOG_KEYS = [
  [0, 0.25, 0, 0.05, 90, 0, 0], [2, 0.95, 0, 0.05, 90, 0, 0], [3.6, 0.95, 0, 0.05, 90, 0, 0],
  [3.8, 0.95, 0, 0.05, 102, 0, -12], [4, 0.95, 0, 0.05, 78, 0, 12], [4.2, 0.95, 0, 0.05, 102, 0, -12],
  [4.4, 0.95, 0, 0.05, 78, 0, 12], [4.6, 0.95, 0, 0.05, 102, 0, -12], [4.8, 0.95, 0, 0.05, 78, 0, 12],
  [5, 0.95, 0, 0.05, 90, 0, 0], [5.8, 0.95, 0, 0.05, -90, 0, 0], [7.2, 0.25, 0, 0.05, -90, 0, 0],
  [8, 0.25, 0, 0.05, 90, 0, 0],
];
const CLIPS = [[0, 'Idle'], [0.3, 'Walk'], [2, 'Idle'], [5.8, 'Walk'], [7.2, 'Idle']];
const keyAt = (v) => {
  if (v <= DOG_KEYS[0][0]) return DOG_KEYS[0];
  for (let i = 1; i < DOG_KEYS.length; i++) if (v <= DOG_KEYS[i][0]) {
    const f = (v - DOG_KEYS[i - 1][0]) / (DOG_KEYS[i][0] - DOG_KEYS[i - 1][0]);
    return DOG_KEYS[i - 1].map((a, j) => (j ? a + (DOG_KEYS[i][j] - a) * f : v));
  }
  return DOG_KEYS.at(-1);
};
function snowScene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group();
  const dog = createModel('shiba', { height: 0.5 * u });
  dog.group.name = 'shiba';
  group.add(dog.group);
  const patch = (name, r, flies) => {
    const m = solidProp([[G.sphere(r * u), 0xffffff]]); m.name = name;
    if (flies) { m.userData.flies = true; m.traverse((c) => { if (c.isMesh) c.userData.flies = true; }); }
    group.add(m); return m;
  };
  const snowBack = patch('snowBack', 0.065), snowHead = patch('snowHead', 0.05), snowTail = patch('snowTail', 0.04, true);
  const ring = (name, scale, win, rz, ra) => {
    const g = OBJECTS['snow-ring'](u * scale); g.name = name; g.userData.flies = true;
    g.traverse((c) => { if (c.isMesh) c.userData.flies = true; });
    g.position.set(B.maxX + 0.95 * u, B.minY + 0.30 * u, rz * u); g.rotation.z = ra * D;
    g.visible = false; group.add(g); return { g, win };
  };
  const rings = [ring('snowRingSmall', 0.455, [3.55, 4.35], 0.28, 0), ring('snowRingMid', 0.727, [3.85, 4.65], 0.34, 15), ring('snowRingLarge', 1, [4.15, 4.95], 0.42, 30)];
  const FLAKES = [
    [0.38, 0.22, 0.026, 0], [0.55, 0.32, 0.032, 0.2], [0.72, 0.14, 0.024, 0.4], [0.88, 0.28, 0.03, 0.6],
    [1.04, 0.18, 0.028, 0.1], [1.18, 0.34, 0.022, 0.5], [0.47, 0.3, 0.03, 0.7], [0.95, 0.24, 0.026, 0.3],
  ];
  const flakes = FLAKES.map(([x, z, r], i) => {
    const m = solidProp([[G.sphere(r * u), 0xffffff]]); m.name = 'flake' + i; m.userData.flies = true;
    m.traverse((c) => { if (c.isMesh) c.userData.flies = true; });
    group.add(m); return m;
  });
  const loop = 8;
  const patchK = (v, windows, grow = 0.4) => {
    let pk = 0;
    for (const [s, e] of windows) pk = Math.max(pk, Math.min(between(v, s, s + grow), 1 - between(v, e - 0.15, e)));
    return pk;
  };
  const put = (m, r, off, bottom, windows, grow, v, pre, x, z) => {
    const pk = pre ? 0 : patchK(v, windows, grow);
    m.visible = pk > 0.01;
    if (m.visible) { m.scale.setScalar(Math.max(pk, 0.001)); m.position.set(B.maxX + (x + off) * u, B.minY + (bottom + r * pk) * u, z * u); }
  };
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.v < 0, v = pre ? 0 : A.v;
      const [, x, y, z, turn, pitch, roll] = keyAt(v);
      // clip with a 0.15 s blend at each change
      let ci = 0; for (let i = 0; i < CLIPS.length; i++) if (v >= CLIPS[i][0]) ci = i;
      if (pre || ci === 0 || v - CLIPS[ci][0] >= 0.15) dog.pose(CLIPS[ci][1], v - CLIPS[ci][0]);
      else dog.poseBlend(CLIPS[ci - 1][1], v - CLIPS[ci - 1][0], CLIPS[ci][1], v - CLIPS[ci][0], (v - CLIPS[ci][0]) / 0.15);
      dog.group.position.set(B.maxX + x * u, B.minY + y * u, z * u);
      dog.group.rotation.order = 'YXZ';
      dog.group.rotation.set(pitch * D, turn * D, roll * D);
      const sgn = turn >= 0 ? 1 : -1;
      put(snowBack, 0.065, 0, 0.36, [[1.1, 3.6], [5.8, 7.15]], 0.4, v, pre, x, z);
      put(snowHead, 0.05, sgn * 0.34, 0.43, [[1.7, 3.6], [5.8, 7.15]], 0.3, v, pre, x, z);
      put(snowTail, 0.04, -sgn * 0.38, 0.34, [[2.3, 3.6], [6.2, 7.15]], 0.4, v, pre, x, z);
      for (const { g, win } of rings) {
        g.visible = !pre && v >= win[0] && v <= win[1];
        if (g.visible) g.scale.setScalar(0.3 + 0.7 * ((v - win[0]) / (win[1] - win[0])));
      }
      FLAKES.forEach(([fx, fz, r, off], i) => {
        const ph = (((v - off) % 2) + 2) % 2, m = flakes[i];
        m.visible = !pre && ph < 1.2;
        if (m.visible) m.position.set(B.maxX + fx * u, B.minY + (1.35 - (ph / 1.2) * 1.31) * u, fz * u);
      });
    },
  };
}
export const SCENES = { 'q-snow': snowScene };
