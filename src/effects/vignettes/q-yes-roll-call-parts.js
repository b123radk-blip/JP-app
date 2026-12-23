// Shared by the four "small answers" scenes (はい ええ そう ああ): key tracks for arms and moves, a plank floor,
// a recolouring hook for clothes (stripes, vests), hats and contact shadows.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, lathe, pillow } from './toy-people-kit.js';
import { shadow, mat, solid, rbox, joined } from './scene-kit.js';

const ease = (x) => x * x * (3 - 2 * x);
// keys [[time, value], ...] in time order; value a number or an array. Eased between neighbours; held before / after.
export function track(v, keys) {
  if (v <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (v <= keys[i][0]) {
    const [t0, a] = keys[i - 1], [t1, b] = keys[i], k = ease((v - t0) / (t1 - t0 || 1));
    return Array.isArray(a) ? a.map((x, j) => x + (b[j] - x) * k) : a + (b - a) * k;
  }
  return keys[keys.length - 1][1];
}
// the same for one arm of a toy: value [x, y, z] (in u, the person's own frame) or null (resting)
export function armKeys(t, u, side, v, keys) {
  let i = 1; while (i < keys.length - 1 && v > keys[i][0]) i++;
  const [t0, a] = keys[i - 1], [t1, b] = keys[i], k = ease(Math.max(0, Math.min(1, (v - t0) / (t1 - t0 || 1))));
  if (!a && !b) return;
  const p = a && b ? a.map((x, j) => x + (b[j] - x) * k) : a || b, w = a && b ? 1 : a ? 1 - k : k;
  if (w > 0.001) t.arm(side, [p[0] * u, p[1] * u, p[2] * u], w);
}
// a floor that leans toward the viewer so that its top shows: its height (in u) at depth z
export const floorY = (z, s = 0.16, z0 = 0.22) => (z0 - z) * s;
// boards running along x, from x0 to x1, z -back..front; returns a group to add at L(0, 0, 0)
export function planks(u, { x0 = 0.12, x1 = 1.5, back = -0.34, front = 0.22, color = 0xb98a54, n = 7, s = 0.16 } = {}) {
  const g = new THREE.Group(); g.name = 'floor';
  const d = (front - back) / n, tilt = Math.atan(s), list = [];
  for (let i = 0; i < n; i++) {
    const z = back + d * (i + 0.5);
    list.push(rbox(x1 - x0, 0.03, d - 0.006, 0.005).rotateX(tilt).translate((x0 + x1) / 2, floorY(z, s, front) - 0.015, z));
  }
  g.add(solid(u, mat.wood(u, color), 'boards', ...list, rbox(x1 - x0, 0.035, 0.012, 0.004).translate((x0 + x1) / 2, -0.032, front)));
  return g;
}
// puts a thing worn on the head into the head's own mesh (one draw call less)
export function wear(t, ...things) {
  const skull = t.head.getObjectByName('toy-head');
  for (const m of things) { m.material = skull.material; t.head.add(m); }
  joined(t.head);
}
export function contact(u, w = 0.24, d = 0.12) { const s = shadow(u, { w, d }); s.set(1); return s; }
// paints parts of a toy's torso: `glsl` may change diffuseColor where it is the top colour; p = place on the torso in u
export function dress(t, u, top, glsl) {
  const m = t.group.getObjectByName('toy-torso'), base = m.material, prev = base.onBeforeCompile, c = new THREE.Color(top);
  const mt = base.clone(); mt.userData.glow = base.userData.glow;
  mt.onBeforeCompile = (s, r) => {
    prev(s, r);
    s.uniforms.uK = { value: 1 / u }; s.uniforms.uTop = { value: c };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position * uK;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform vec3 uTop;').replace('#include <color_fragment>', `#include <color_fragment>\nif (distance(diffuseColor.rgb, uTop) < 0.03) { vec3 p = vP; ${glsl} }`);
  };
  mt.customProgramCacheKey = () => `yes-dress-${glsl}`; m.material = mt;
}
// how brightly a toy's own colours shine (0.3 is normal): for "this one is lit"
export function shine(t, g) { t.group.traverse((o) => { if (o.material?.userData?.glow) o.material.userData.glow.value = g; }); }
// where the crown of a toy's head is, in its own group's space
export function headAt(t, y, z = 0, out = new THREE.Vector3()) {
  t.group.updateMatrixWorld(true); out.set(0, y, z); t.head.localToWorld(out); return t.group.worldToLocal(out);
}
// a toy's point (its own frame) -> the scene group, and back
export const fromToy = (t, p) => p.clone().multiplyScalar(t.group.scale.x).applyEuler(t.group.rotation).add(t.group.position);
export const toToy = (t, p) => p.clone().sub(t.group.position).applyEuler(new THREE.Euler(0, -t.group.rotation.y, 0)).divideScalar(t.group.scale.x);
// a toy's own arms are too short to show a raised hand beside its big head: a longer sleeve over the arm while it is up.
// r = raiser(t, u, 'L', sleeveColour, skin); every frame after reset / lean / hop: r(k, out) (k 0..1, out = radians from straight up)
export function raiser(t, u, side, color, skin) {
  const s = side === 'L' ? 1 : -1, torso = t.group.getObjectByName('torso'), piv = new THREE.Group(); piv.name = `raise-${side}`;
  const sx = 0.092 * s, sy = 0.208, arm = still(u, [[lathe([[0.001, -0.02], [0.034, -0.008], [0.043, 0.02], [0.033, 0.33], [0.001, 0.336]]), color],
    [ball(0.04, 0, 0.36, 0, 0.9, 1.2, 0.75), skin], [ball(0.017, -s * 0.032, 0.35, 0.006, 0.9, 1.5, 0.9), skin]], `raise-${side}`);
  piv.position.set(sx * u, sy * u, 0); piv.add(arm); torso.add(piv);
  return (k, out = 0.4) => {
    piv.visible = k > 0.02;
    const q = Math.max(0, k), a = s * (Math.PI + (out - Math.PI) * q);
    piv.rotation.z = -a; arm.scale.y = 0.64 + 0.36 * Math.min(1.08, q);
    if (q > 0.02) {
      t.group.updateMatrixWorld(true);
      const p = new THREE.Vector3((sx + Math.sin(a) * 0.3) * u, (sy + Math.cos(a) * 0.3) * u, 0).applyMatrix4(torso.matrix);
      t.arm(side, p, 1);
    }
  };
}
export { G, still, ball, tube, lathe, pillow };
