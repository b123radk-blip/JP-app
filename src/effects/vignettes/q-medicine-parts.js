// Props of q-medicine (薬): the big capsule, the amber bottle and its cap, scored tablets, blister strip, spoon, glass of water.
import * as THREE from 'three';
import { still, ball, ring, lathe, tube, pillow } from './toy-people-kit.js';

const SHINE = 0xffffff;
// half a capsule: a round dome over a straight wall, open end at y = 0, pointing up
const half = (r, len) => {
  const pts = [[r, 0]];
  for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; pts.push([r * Math.cos(a), len + r * Math.sin(a)]); }
  return lathe(pts, 1, 48);
};
// origin at the capsule's middle
export function capsule(u, { r = 0.175, len = 0.25 } = {}) {
  const g = new THREE.Group(); g.name = 'capsule';
  g.add(still(u, [
    [half(r, len), 0xe8232f],
    [half(r * 0.95, len).rotateX(Math.PI), 0xfdfbf6],
    [ring(r * 0.975, 0.012, 0, 0, 0), 0xb8141f],
  ], 'capsule-shell', { glow: 0.3, roughness: 0.28 }));
  // glossy streaks on the front left
  const a = -0.6, x = Math.sin(a), z = Math.cos(a);
  g.add(still(u, [
    [ball(0.026, 0, 0, 0, 1, 4.6, 0.3).rotateY(a).translate(x * r, 0.15, z * r), SHINE],
    [ball(0.022, 0, 0, 0, 1, 1.2, 0.3).rotateY(a).translate(x * r, 0.32, z * r * 0.93), SHINE],
    [ball(0.022, 0, 0, 0, 1, 3.6, 0.3).rotateY(a).translate(x * r * 0.95, -0.16, z * r * 0.95), SHINE],
  ], 'capsule-shine', { glow: 0.75 }));
  return g;
}
// origin at the middle of the base; mouth at y = 0.49
export function bottle(u) {
  const g = new THREE.Group(); g.name = 'bottle';
  g.add(still(u, [
    [lathe([[0, 0], [0.1, 0], [0.125, 0.015], [0.132, 0.05], [0.132, 0.31], [0.12, 0.355], [0.09, 0.39], [0.075, 0.41], [0.075, 0.48], [0.062, 0.488]]), 0xb4560c],
    [ring(0.075, 0.012, 0, 0.485, 0), 0xd4761c],
    [ring(0.076, 0.008, 0, 0.438, 0), 0xd4761c],
    [ball(0.062, 0, 0.484, 0, 1, 0.08, 1), 0x4a2004],
  ], 'bottle-glass', { glow: 0.3, roughness: 0.25 }));
  g.add(still(u, [
    [lathe([[0.133, 0.085], [0.137, 0.09], [0.137, 0.27], [0.133, 0.275]]), 0xfaf6ea],
    [lathe([[0.138, 0.115], [0.139, 0.12], [0.139, 0.14], [0.138, 0.145]]), 0x2a9fd6],
  ], 'bottle-label', { glow: 0.3 }));
  g.add(still(u, [[ball(0.016, -0.075, 0.2, 0.118, 0.8, 7, 0.4), 0xffd890], [ball(0.012, -0.04, 0.45, 0.064, 1, 2.4, 0.4), 0xffd890]], 'bottle-shine', { glow: 0.7 }));
  return g;
}
// origin at the middle of the cap
export function cap(u) {
  const list = [[lathe([[0, -0.038], [0.086, -0.038], [0.092, -0.03], [0.092, 0.028], [0.08, 0.04], [0, 0.043]]), 0xffffff]];
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; list.push([ball(0.008, Math.sin(a) * 0.092, -0.004, Math.cos(a) * 0.092, 1, 3.4, 1), 0xd5dbe4]); }
  return still(u, list, 'bottle-cap', { glow: 0.35, roughness: 0.4 });
}
// a round scored tablet for many(): flat face toward +z
export const tablet = (u, r = 0.064) => [
  [lathe([[0, -0.019], [r * 0.8, -0.018], [r, -0.008], [r, 0.008], [r * 0.8, 0.018], [0, 0.019]], 1, 32).rotateX(Math.PI / 2).scale(u, u, u), 0xfffdf4],
  [pillow(r * 1.55, 0.011, 0.006, 0.6).rotateZ(-0.6).translate(0, 0, 0.019).scale(u, u, u), 0x9aa6b8],
];
// a foil strip with six bubbles; origin at its bottom edge, standing, facing +z
export function blister(u) {
  const list = [[pillow(0.25, 0.17, 0.024, 0.18).translate(0, 0.085, 0), 0xaab6c8]];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const x = (i - 1) * 0.074, y = 0.047 + j * 0.076;
    list.push([ball(0.031, x, y, 0.012, 1, 1, 0.3), 0xe4ebf4], [ball(0.023, x, y, 0.02, 1, 1, 0.5), 0xfff0b0]);
  }
  return still(u, list, 'blister-strip', { glow: 0.3, roughness: 0.3 });
}
// spoon: origin at the middle of its bowl, handle running to -x
export function spoon(u) {
  return still(u, [
    [lathe([[0, -0.022], [0.04, -0.019], [0.065, -0.006], [0.077, 0.01], [0.07, 0.012], [0.05, -0.002], [0, -0.01]]).scale(1.15, 1, 0.92), 0xb4c2da],
    [tube([[-0.082, 0.006, 0], [-0.13, 0.002, 0.004], [-0.19, 0.016, 0.01]], 0.015), 0xb4c2da],
    [ball(0.033, -0.205, 0.018, 0.012, 1.4, 0.5, 0.9), 0xb4c2da],
  ], 'spoon', { glow: 0.3, roughness: 0.25 });
}
export function glassOfWater(u) {
  const g = new THREE.Group(); g.name = 'glass';
  g.add(still(u, [
    [lathe([[0, 0.022], [0.072, 0.022], [0.087, 0.185], [0, 0.185]]), 0x3fb4f4],
    [ball(0.086, 0, 0.185, 0, 1, 0.04, 1), 0xa8e4ff],
    [ball(0.012, -0.045, 0.09, 0.068, 0.8, 4, 0.4), 0xe8f8ff],
    [ring(0.097, 0.008, 0, 0.27, 0), 0xf4fcff],
    [lathe([[0, 0], [0.074, 0], [0.078, 0.01], [0.074, 0.022], [0, 0.022]]), 0xd8f0ff],
  ], 'water', { glow: 0.35, roughness: 0.25 }));
  const shell = new THREE.Mesh(new THREE.LatheGeometry([[0.078, 0.004], [0.097, 0.27]].map(([r, y]) => new THREE.Vector2(r * u, y * u)), 40),
    new THREE.MeshStandardMaterial({ color: 0xe4f6ff, emissive: 0x88b8d8, emissiveIntensity: 0.4, roughness: 0.1, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }));
  shell.name = 'glass-shell'; g.add(shell);
  return g;
}
