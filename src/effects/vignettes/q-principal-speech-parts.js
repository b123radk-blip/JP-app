// Props of 校長: the school yard and building, the pole, the platform and lectern, papers, pupils from behind, snail and web.
import * as THREE from 'three';
import { still, pillow, tube, ball, ring, lathe, sheet, lerp } from './toy-people-kit.js';
import { AGES, profile, radiusAt, DEPTH } from './toy-people-body.js';
import { rbox } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';

export const TOP = 0.32;                                          // the platform's top
export const yY = (z) => Math.max(0, (0.37 - z) * 0.1);           // the yard leans toward the viewer
export function yard(u) {
  const g = sheet(40, 16, (s, t) => {
    const x = lerp(0.14, 1.56, s), end = Math.abs(s - 0.5) * 2, z = lerp(-0.42, lerp(0.22, 0.4, Math.sqrt(Math.max(0, 1 - end ** 6))), t);
    return [x, yY(z) - 0.004, z];
  });
  g.scale(u, u, u); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xc9a472, emissive: 0xc9a472, emissiveIntensity: 0.12, roughness: 1, side: THREE.DoubleSide }));
  m.name = 'yard'; return m;
}
export function school(u) {
  const W = 0xeeeae0, T = 0xd4d0c6, glass = 0x5c7488, list = [];
  const box = (w, h, d, x, y, z, c) => list.push([rbox(w, h, d, 0.004, 1).translate(x, y, z), c]);
  box(1.1, 0.5, 0.04, 0.9, 0.3, 0, W); box(1.13, 0.028, 0.06, 0.9, 0.555, 0.005, T); box(0.3, 0.62, 0.05, 0.9, 0.36, 0.004, W); box(0.33, 0.028, 0.07, 0.9, 0.675, 0.008, T);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 12; i++) {
    const x = 0.4 + i * 0.09 + (i > 5 ? 0.01 : 0), y = 0.14 + row * 0.15;
    if (Math.abs(x - 0.9) < 0.17) continue;
    box(0.062, 0.085, 0.008, x, y, 0.022, glass); box(0.006, 0.085, 0.006, x, y, 0.027, W); box(0.07, 0.01, 0.014, x, y - 0.048, 0.024, T);
  }
  for (const x of [0.81, 0.9, 0.99]) for (const y of [0.47, 0.32]) { box(0.06, 0.08, 0.008, x, y, 0.028, glass); box(0.068, 0.01, 0.014, x, y - 0.045, 0.03, T); }
  list.push([G.cyl(0.052, 0.052, 0.01, 0.9, 0.6, 0.033, Math.PI / 2), 0xfffaf0], [new THREE.TorusGeometry(0.052, 0.006, 8, 32).translate(0.9, 0.6, 0.038), 0x40444c],
    [rbox(0.006, 0.038, 0.004, 0.002).translate(0.9, 0.615, 0.041), 0x22242a], [rbox(0.028, 0.006, 0.004, 0.002).translate(0.912, 0.6, 0.041), 0x22242a]);
  return still(u, list, 'school-building', { glow: 0.22 });
}
export const pole = (u) => still(u, [[G.cyl(0.008, 0.012, 1.0, 0, 0.5, 0), 0xc4c8d0], [ball(0.022, 0, 1.01, 0), 0xd8b050], [G.cyl(0.035, 0.045, 0.03, 0, 0.015, 0), 0x8a8a90],
  [tube([[0.012, 0.98, 0], [0.016, 0.6, 0], [0.012, 0.18, 0]], 0.0022, 12), 0xe8e4da]], 'pole', { glow: 0.25 });
export function platform(u) {                                     // origin: middle of the top, x and z; y = the ground
  const wood = 0x9a6a40, dark = 0x70472a, list = [];
  const box = (w, h, d, x, y, z, c, r = 0.007) => list.push([rbox(w, h, d, r, 1).translate(x, y, z), c]);
  box(0.82, TOP - 0.03, 0.2, 0, (TOP - 0.03) / 2, -0.01, dark); box(0.86, 0.035, 0.24, 0, TOP - 0.0175, 0, 0xc08a54);
  for (let i = -7; i <= 7; i++) box(0.004, TOP - 0.06, 0.004, i * 0.054, (TOP - 0.04) / 2, 0.092, 0x4c2e1c, 0.001);
  for (let i = 0; i < 3; i++) { const h = (TOP - 0.035) * (3 - i) / 3.4; box(0.24, h, 0.045, 0, h / 2, 0.115 + i * 0.04, wood); box(0.25, 0.012, 0.05, 0, h, 0.115 + i * 0.04, 0xd09a62, 0.004); }
  return still(u, list, 'platform', { glow: 0.22 });
}
export function lectern(u) {                                      // origin: on the platform top
  const list = [[rbox(0.15, 0.235, 0.055, 0.01).translate(0, 0.12, 0), 0x6a3a22], [rbox(0.1, 0.16, 0.008, 0.004).translate(0, 0.125, 0.029), 0x8a5030],
    [rbox(0.34, 0.022, 0.11, 0.006).translate(0, 0.248, 0), 0x7c4628], [ball(0.02, 0, 0.14, 0.035, 1, 1, 0.3), 0xd8b050],
    [tube([[-0.04, 0.255, 0.04], [-0.075, 0.33, 0.045], [-0.05, 0.395, 0.03], [-0.02, 0.41, 0.01]], 0.0075, 30), 0xc4cad6],
    [ball(0.029, -0.012, 0.417, 0.008, 1.3, 1, 1), 0x9aa2b0], [ring(0.022, 0.005, -0.04, 0.412, 0.012), 0x2a2e36]];
  return still(u, list, 'lectern', { glow: 0.28 });
}
export function pile(u, name) {                                   // a stack 0.1 high; scale.y shrinks it
  const list = [];
  for (let i = 0; i < 14; i++) list.push([rbox(0.088, 0.0064, 0.066, 0.0015, 1).translate(0.003 * Math.sin(i * 5.3), 0.0036 + i * 0.0072, 0.003 * Math.sin(i * 2.9)), i % 2 ? 0xfdfaf0 : 0xd8d2c2]);
  return still(u, list, name, { glow: 0.3 });
}
export const leaf = (u, c) => still(u, [[ball(0.036, 0, 0, 0, 1.25, 0.3, 0.8, 14), c], [tube([[-0.045, 0, 0], [0, 0.008, 0], [0.026, 0.006, 0]], 0.0025, 8), 0x7a4a20]], 'leaf', { glow: 0.45 });
export function web(u) {                                          // in the corner above the desk, under the microphone's neck
  const list = [], C = [0, 0], N = 7, R = 0.062;
  const at = (i, k) => { const a = (i / N) * Math.PI * 2 + 0.3; return [C[0] + Math.cos(a) * R * k, C[1] + Math.sin(a) * R * k, 0]; };
  for (let i = 0; i < N; i++) {
    list.push([tube([[0, 0, 0], at(i, 0.6), at(i, 1.12)], 0.0016, 4), 0xffffff]);
    for (const k of [0.3, 0.55, 0.8, 1]) list.push([tube([at(i, k), at(i + 0.5, k * 0.9), at(i + 1, k)], 0.0012, 4), 0xf4f6ff]);
  }
  list.push([ball(0.012, 0.012, -0.012, 0.004, 0.9, 1.1, 0.8, 10), 0x241c20], [ball(0.007, 0.012, 0.002, 0.004, 1, 1, 1, 8), 0x241c20]);
  for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, y = -0.02 + (i % 3) * 0.01; list.push([tube([[0.012, -0.01, 0.004], [0.012 + s * 0.016, y + 0.012, 0.008], [0.012 + s * 0.023, y, 0.004]], 0.0017, 6), 0x241c20]); }
  return still(u, list, 'web', { glow: 0.55 });
}
export function snail(u) {                                        // head toward +x, sole at y = 0
  return still(u, [[tube([[-0.045, 0.008, 0], [0, 0.011, 0], [0.032, 0.012, 0], [0.046, 0.028, 0]], 0.01, 16), 0xd8c088], [ball(0.013, 0.047, 0.031, 0), 0xd8c088],
    [ball(0.033, -0.01, 0.044, 0, 1, 1, 0.65), 0xa8542c], [new THREE.TorusGeometry(0.021, 0.0045, 8, 24).translate(-0.01, 0.044, 0.02), 0x6c2c18], [new THREE.TorusGeometry(0.009, 0.004, 8, 16).translate(-0.008, 0.042, 0.022), 0x6c2c18],
    ...[-1, 1].flatMap((s) => [[tube([[0.05, 0.038, s * 0.005], [0.058, 0.06, s * 0.012]], 0.0028, 6), 0xd8c088], [ball(0.0055, 0.059, 0.062, s * 0.013), 0x241c20]])], 'snail', { glow: 0.35 });
}
// pupils seen from behind, 0.27 high, origin at the feet: the legs and the rest, each one shape drawn many times
export function pupils(u, n) {
  const s = (g) => g.scale(u, u, u);
  const legs = many([-1, 1].flatMap((k) => [[s(new THREE.CapsuleGeometry(0.016, 0.065, 2, 8).translate(k * 0.022, 0.05, 0)), 0x202a48], [s(ball(0.019, k * 0.023, 0.01, -0.006, 1, 0.6, 1.3, 8)), 0x241c1c]]), n, 0.3);
  const body = many([
    [s(lathe([[0.001, 0.076], [0.043, 0.082], [0.044, 0.115], [0.051, 0.158], [0.036, 0.178], [0.001, 0.184]], 0.75, 12)), 0x2c3a68],
    ...[-1, 1].flatMap((k) => [[s(new THREE.CapsuleGeometry(0.012, 0.078, 2, 6).rotateZ(k * 0.1).translate(k * 0.056, 0.12, 0)), 0x2c3a68], [s(ball(0.012, k * 0.061, 0.07, 0, 1, 1, 1, 8)), 0xf0b890], [s(ball(0.011, k * 0.05, 0.218, 0, 0.7, 1, 1, 8)), 0xf0b890]]),
    [s(new THREE.TorusGeometry(0.026, 0.0065, 6, 16).rotateX(Math.PI / 2).translate(0, 0.18, 0)), 0xffffff], [s(ball(0.05, 0, 0.22, 0, 1, 1, 0.96, 14)), 0x2c1e1c],
    [s(new THREE.SphereGeometry(0.053, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.44).translate(0, 0.228, 0)), 0xf4d046], [s(new THREE.TorusGeometry(0.051, 0.0055, 6, 18).rotateX(Math.PI / 2).translate(0, 0.237, 0)), 0x2c3a68], [s(ball(0.007, 0, 0.283, 0, 1, 1, 1, 8)), 0xf4d046],
  ], n, 0.3);
  legs.name = 'pupil-legs'; body.name = 'pupil-bodies';
  return { legs, body };
}
// on the principal's suit (torso space, from the hips): a gold watch chain and a white flower in the lapel
export function regalia(u) {
  const A = AGES.elder, P = profile(A), L = A.neck - A.hip;
  const front = (phi, y, lift = 0.012) => { const r = radiusAt(P, y) + lift; return [r * Math.sin(phi), y, r * Math.cos(phi) * DEPTH]; };
  const list = [[tube([front(-0.62, L * 0.4), front(-0.3, L * 0.27), front(0, L * 0.38)], 0.0055, 20), 0xffc83c], [tube([front(0, L * 0.38), front(0.3, L * 0.27), front(0.62, L * 0.4)], 0.0055, 20), 0xffc83c],
    [ball(0.012, ...front(0, L * 0.38), 1, 1, 0.6), 0xffc83c]];
  const c = front(0.66, L * 0.72, 0.018);
  for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7; list.push([ball(0.013, c[0] + 0.015 * Math.cos(a), c[1] + 0.015 * Math.sin(a), c[2], 1, 1, 0.55, 10), 0xffffff]); }
  list.push([ball(0.009, c[0], c[1], c[2] + 0.008), 0xf6c030], [ball(0.012, c[0] - 0.008, c[1] - 0.026, c[2] - 0.004, 0.6, 1.4, 0.4), 0x3c8a40]);
  return still(u, list, 'regalia', { glow: 0.45 });
}
