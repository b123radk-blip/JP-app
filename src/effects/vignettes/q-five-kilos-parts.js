// Props of the old counter balance: wooden counter, iron foot and pillar, brass needle plate, beam, pans, parcel, weights.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, lathe, tube, ring } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

const IRON = 0x2b2d33, IRON2 = 0x454851, BRASS = 0xc89a45, BRASS2 = 0xe9c36a;
const metal = { glow: 0.14, roughness: 0.38 };

export function counter(u) {
  const g = new THREE.Group(); g.name = 'counter';
  g.add(solid(u, mat.wood(u, 0x9a6132, { gloss: 0.5 }), 'counter-top', rbox(1.36, 0.045, 0.46, 0.012).translate(0, -0.0225, 0)));
  g.add(solid(u, mat.wood(u, 0x6b3e1f), 'counter-front', rbox(1.28, 0.09, 0.4, 0.008).translate(0, -0.085, -0.01),
    rbox(1.3, 0.014, 0.012, 0.004).translate(0, -0.06, 0.195)));
  return g;
}
// the fixed iron of the scale: a flared foot, the pillar, the brass plate the needle reads against
export function stand(u, py) {
  const plate = new THREE.Shape(); plate.moveTo(0, 0); plate.absarc(0, 0, 0.3, Math.PI * 0.5 - 0.5, Math.PI * 0.5 + 0.5, false); plate.lineTo(0, 0);
  const face = new THREE.Shape(); face.moveTo(0, 0); face.absarc(0, 0, 0.283, Math.PI * 0.5 - 0.45, Math.PI * 0.5 + 0.45, false); face.lineTo(0, 0);
  const ticks = [-3, -2, -1, 0, 1, 2, 3].map((i) => { const a = i * 0.13, h = i ? 0.028 : 0.055; return [rbox(i ? 0.007 : 0.012, h, 0.008, 0.002).translate(0, 0.272 - h / 2, 0).rotateZ(a).translate(0, py, -0.01), 0x2a1c10]; });
  return still(u, [
    [pillow(0.34, 0.05, 0.2, 0.4).translate(0, 0.025, 0), IRON],
    [pillow(0.24, 0.045, 0.15, 0.55).translate(0, 0.063, 0), IRON],
    [lathe([[0.001, 0], [0.085, 0], [0.05, 0.035], [0.03, 0.09], [0.028, py - 0.12], [0.045, py - 0.075], [0.03, py - 0.04], [0.001, py - 0.04]]).translate(0, 0.07, 0), IRON],
    [ring(0.033, 0.008, 0, 0.17, 0), BRASS], [ring(0.3 * 0.55, 0.006, 0, 0.047, 0, 0.6), BRASS],
    [G.slab(plate, 0.012, 0.004).translate(0, py, -0.03), BRASS], [G.slab(face, 0.004, 0.001).translate(0, py, -0.019), 0xf0e2bd], ...ticks,
  ], 'scale-stand', metal);
}
export function beamBar(u, arm) {
  return still(u, [
    [pillow(arm * 2 + 0.05, 0.034, 0.032, 0.45), IRON2],
    [G.cyl(0.045, 0.045, 0.07, 0, 0, 0, Math.PI / 2, 0, 0, 32), IRON], [ball(0.018, 0, 0, 0.038, 1, 1, 0.6), BRASS2],
    ...[-1, 1].flatMap((s) => [[ball(0.026, s * arm, 0, 0), IRON], [ball(0.012, s * arm, 0, 0.027), BRASS2], [tube([[s * 0.03, -0.012, 0], [s * arm * 0.5, -0.05, 0], [s * (arm - 0.01), -0.008, 0]], 0.009), IRON]]),
  ], 'scale-beam', metal);
}
export function needle(u) {
  const s = new THREE.Shape(); s.moveTo(-0.012, 0); s.lineTo(-0.004, 0.245); s.lineTo(0, 0.27); s.lineTo(0.004, 0.245); s.lineTo(0.012, 0);
  return still(u, [[G.slab(s, 0.008, 0.002), 0x8a5a14], [ball(0.016, 0, 0.07, 0.006, 1, 1, 0.5), BRASS2]], 'needle', { glow: 0.45, roughness: 0.3 });
}
// a pan with its stem; origin on the pan's floor
export function pan(u, r) {
  return still(u, [
    [lathe([[0.001, -0.014], [r * 0.6, -0.018], [r - 0.012, -0.008], [r, 0.014], [r - 0.008, 0.016], [r - 0.018, 0.002], [0.001, 0]], 0.56), BRASS],
    [ring(r - 0.004, 0.006, 0, 0.015, 0, 0.56), BRASS2],
    [G.cyl(0.014, 0.022, 0.06, 0, -0.045, 0), IRON], [ball(0.035, 0, -0.022, 0, 1, 0.4, 1), IRON],
  ], 'pan', metal);
}
export function parcel(u) {
  const W = 0.3, H = 0.205, D = 0.19, TW = 0xe8d9b0;
  const bow = [-1, 1].map((s) => [tube([[0, H, 0.01], [s * 0.04, H + 0.045, 0.02], [s * 0.075, H + 0.02, 0.02], [s * 0.04, H + 0.004, 0.015], [0, H, 0.01]], 0.0055), TW]);
  return still(u, [
    [rbox(W, H, D, 0.022).translate(0, H / 2, 0), 0xb58250],
    [rbox(0.011, H + 0.006, D + 0.006, 0.004).translate(-0.02, H / 2, 0), TW], [rbox(W + 0.006, 0.011, D + 0.006, 0.004).translate(0, H * 0.52, 0), TW],
    ...bow, [ball(0.013, -0.0, H + 0.004, 0.012), TW], [tube([[0, H, 0.02], [0.025, H - 0.01, D / 2 + 0.006], [0.045, H - 0.05, D / 2 + 0.008]], 0.0045), TW],
    // folded paper ends and a blank red stamp
    [rbox(0.055, 0.06, 0.004, 0.002).translate(0.09, H * 0.76, D / 2 + 0.001), 0xf1e6d2], [rbox(0.035, 0.042, 0.004, 0.002).translate(0.09, H * 0.76, D / 2 + 0.003), 0xa8433a],
    [tube([[-W / 2 + 0.008, H - 0.008, D / 2], [-0.085, H * 0.74, D / 2 + 0.001], [-W / 2 + 0.008, H * 0.55, D / 2]], 0.0022), 0x8a5c34],
  ], 'parcel', { glow: 0.2, roughness: 0.9 });
}
// one cast-iron weight, origin at its bottom: all five are this very shape
export function weight(u) {
  const w = still(u, [
    [lathe([[0.001, 0], [0.043, 0], [0.047, 0.008], [0.047, 0.02], [0.043, 0.028], [0.038, 0.096], [0.031, 0.108], [0.016, 0.114], [0.001, 0.115]]), 0x3a3d46],
    [G.torus(0.02, 0.0075, Math.PI * 2, 0, 0.132, 0, 0), 0x565a66], [ball(0.013, 0, 0.113, 0, 1.5, 0.6, 1.2), 0x565a66],
    [G.torus(0.019, 0.0045, Math.PI * 2, 0, 0.058, 0.043, 0), 0x9aa0ad],
  ], 'weight', { glow: 0.2, roughness: 0.3 });
  w.geometry.scale(1.13, 1.45, 1.13); w.geometry.computeBoundingBox(); w.geometry.computeBoundingSphere();
  return w;
}
