// ない (w1529520): a key rack on old plaster by a door frame. Four hooks hold keys, the middle one is bare, over the pale shape
// of the key that hung there. 10 s loop: 0-0.9 keys sway; 0.9-2.3 a right hand reaches by habit for the middle hook;
// 2.3-2.75 thumb and finger close on nothing; it stops; 3.35-3.85 opens; 3.85-5.0 the fingertips feel down the pale patch;
// 5.0-6.3 it draws back; 5.2-6.5 the window light narrows onto the bare hook; held to 9.0; 9.0-10 the light widens again.
import * as THREE from 'three';
import { acts, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { HX, HY, windowLight, wall, doorFrame, board, hook, ironKey, brassKey, smallKeys, carKey, patch, shadowOf, weld } from './q-none-hook-parts.js';

const LOOP = 10;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const handQ = (fingers, palm) => { const y = fingers.clone().normalize(), z = palm.clone().addScaledVector(y, -palm.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 0).crossVectors(y, z), y, z)); };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), light = windowLight();
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0, 0)); set.scale.setScalar(u); group.add(set);
  const lightAll = (o, edge) => { o.traverse((m) => { if (m.isMesh && !m.userData.lit) { m.userData.lit = true; if (!seen.has(m.material)) { seen.add(m.material); light.lit(m, edge); } } }); return o; }, seen = new Set();
  const stain = patch();
  set.add(lightAll(wall(), true), lightAll(doorFrame(), true), lightAll(board()), lightAll(stain));
  const hooks = new THREE.Group(); for (const x of HX) hooks.add(hook(x));
  set.add(lightAll(weld(hooks, 'hooks')));
  const keys = [[0, ironKey()], [1, brassKey()], [3, smallKeys()], [4, carKey()]].map(([i, parts], n) => {
    const key = weld(parts, parts.name);
    const pivot = new THREE.Group(); pivot.name = `hung-${i}`; pivot.position.set(HX[i], HY + 0.012, 0.048); pivot.add(lightAll(key));
    const sh = shadowOf(key); sh.g.position.set(HX[i] + 0.028, HY - 0.012, 0.003); set.add(sh.g, pivot);
    return { pivot, sh, n };
  });

  const h = realHand(u, { side: 'R', size: 0.34, skin: 'light', sleeve: 0x232a38, cuff: 0xd9d6cc, arm: 0.6 });
  group.add(h.group);
  const fade = [];
  h.group.traverse((o) => { if (o.isMesh) { light.lit(o); o.material.transparent = true; fade.push(o.material); o.renderOrder = 2; } });

  // the hand's keys: where its wrist has to be for the point `by` to be at `p`
  const F = (q) => V(0, 1, 0).applyQuaternion(q), P = (q) => V(0, 0, 1).applyQuaternion(q);
  const key = (pose, by, p, fingers, palm) => { const q = handQ(V(...fingers), V(...palm)); h.pose(pose).place({ by, at: L(...p), fingers: F(q), palm: P(q) }); return { pose, q, w: h.group.position.clone() }; };
  const open = h.pinch(0.085 * u), shut = h.pinch(0), feel = 'flat';
  const reach = [-0.62, 0.62, -0.46], down = [-0.66, -0.66, -0.12], touch = [-0.42, 0.78, -0.46], flatWall = [-0.3, -0.35, -0.89];
  const FAR = key(open, 'pinch', [1.2, 0.46, 0.3], reach, down), NEAR = key(open, 'pinch', [HX[2] + 0.035, HY - 0.055, 0.1], reach, down);
  const AT = key(shut, 'pinch', [HX[2] + 0.004, HY - 0.038, 0.092], reach, down);
  const T1 = key(feel, 'index', [HX[2] - 0.04, HY - 0.055, 0.022], touch, flatWall), T2 = key(feel, 'index', [HX[2] - 0.022, HY - 0.2, 0.022], touch, flatWall);
  const OUT = key(feel, 'index', [1.18, 0.42, 0.3], touch, flatWall);
  const move = (a, b, k, lift = 0) => {
    const q = a.q.clone().slerp(b.q, k), w = a.w.clone().lerp(b.w, k); w.z += lift * u * Math.sin(Math.PI * k);
    const elbow = w.clone().add(V(0.36, -0.36, 0.26).multiplyScalar(u));
    h.pose(a.pose, b.pose, k).place({ by: 'wrist', at: w, fingers: F(q), palm: P(q), elbow });
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const k = (a, d, e = EASE.smooth) => e(between(v, a, a + d));
    set.updateWorldMatrix(true, false); light.U.uInv.value.copy(set.matrixWorld).invert();

    // the light: broad from the window, then a narrow blade on the bare hook
    const n = k(5.2, 1.3) - k(9.0, 0.95);
    light.U.uCx.value = lerp(0.6, HX[2], n); light.U.uHalf.value = 0.75 * Math.pow(0.138 / 0.75, n); light.U.uDim.value = lerp(0.55, 0.27, n);
    stain.material.emissiveIntensity = 0.05 + 0.1 * n;

    for (const { pivot, sh, n: i } of keys) {
      const a = 0.045 * Math.sin(2 * Math.PI * (v / LOOP) * (4 + (i % 2)) + i * 1.9) + (i === 2 ? 0.05 * wobble(v, 2.3, 1.6, 1.6) : 0);
      pivot.rotation.z = a; sh.c.rotation.z = a;
    }

    if (v < 0.9 || v > 6.3) move(FAR, FAR, 0);
    else if (v < 2.3) move(FAR, NEAR, k(0.9, 1.4), 0.05);
    else if (v < 3.35) { const c = k(2.3, 0.45); move(NEAR, AT, c); if (v > 2.8) { h.group.position.y -= 0.006 * u * Math.sin(Math.PI * k(2.8, 0.5)); } }
    else if (v < 3.95) move(AT, T1, k(3.35, 0.6), 0.04);
    else if (v < 5.05) move(T1, T2, k(3.95, 1.05));
    else move(T2, OUT, k(5.05, 1.25), 0.07);
    const seenK = k(0.9, 0.5) * (1 - k(5.75, 0.55));
    h.group.visible = seenK > 0.01; for (const m of fade) m.opacity = seenK;
  } };
}
export const SCENES = { 'q-none-hook': make };
