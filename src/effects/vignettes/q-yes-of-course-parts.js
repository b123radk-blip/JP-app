// ええ: the park's things: bench, bags, book, hats, cane, tree and leaves.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { still, ball, lathe, tube, pillow } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { rand } from './timeline.js';

export function bench(u) {
  const g = new THREE.Group(); g.name = 'bench';
  const wood = [], iron = [];
  for (let i = 0; i < 4; i++) wood.push(rbox(0.9, 0.02, 0.04, 0.007).translate(0, 0.19, -0.06 + i * 0.047));
  for (let i = 0; i < 3; i++) wood.push(rbox(0.9, 0.038, 0.016, 0.006).rotateX(-0.12).translate(0, 0.262 + i * 0.05, -0.085 - i * 0.006));
  for (const x of [-0.42, 0.42]) {
    iron.push(G.tube([[x, 0, 0.1], [x, 0.09, 0.07], [x, 0.18, 0.08]], 0.011), G.tube([[x, 0, -0.11], [x, 0.18, -0.07], [x, 0.4, -0.11]], 0.011),
      rbox(0.022, 0.018, 0.17, 0.006).translate(x, 0.17, 0.0), G.tube([[x, 0.18, 0.08], [x, 0.265, 0.085], [x, 0.28, 0.03], [x, 0.275, -0.08]], 0.011), ball(0.016, x, 0.265, 0.085));
  }
  g.add(solid(u, mat.wood(u, 0x9a5a2c), 'bench-wood', ...wood), solid(u, mat.lacquer(0x1f3a30), 'bench-iron', ...iron));
  return g;
}
export function handbag(u) {
  return still(u, [[pillow(0.12, 0.085, 0.055, 0.45).translate(0, 0.043, 0), 0x8a2f38], [pillow(0.124, 0.03, 0.06, 0.4).translate(0, 0.075, 0), 0x6e2029],
    [tube([[-0.035, 0.082, 0], [-0.028, 0.125, 0], [0.028, 0.125, 0], [0.035, 0.082, 0]], 0.007), 0x4a1a20], [ball(0.01, 0, 0.066, 0.033), 0xe8c060]], 'handbag', { glow: 0.22 });
}
export function shopping(u) {
  return still(u, [[pillow(0.115, 0.13, 0.07, 0.22).translate(0, 0.065, 0), 0xc89a62], [rbox(0.117, 0.018, 0.074, 0.004).translate(0, 0.128, 0), 0xb4854e],
    [G.capsule(0.018, 0.1, -0.025, 0.165, 0, 0.3), 0xd89a50], [G.capsule(0.007, 0.09, 0.025, 0.155, 0.005, -0.25), 0xe8eed8], [ball(0.022, 0.035, 0.205, 0.005, 0.7, 1.4, 0.7), 0x4f8a3a],
    [ball(0.028, 0.008, 0.14, 0.01), 0xd8552e]], 'shopping', { glow: 0.22 });
}
export function book(u) {
  return still(u, [[rbox(0.062, 0.088, 0.012, 0.004).rotateY(0.3).translate(-0.028, 0, 0), 0x2f5a78], [rbox(0.062, 0.088, 0.012, 0.004).rotateY(-0.3).translate(0.028, 0, 0), 0x2f5a78],
    [rbox(0.054, 0.08, 0.006, 0.002).rotateY(0.3).translate(-0.026, 0, 0.009), 0xf6eeda], [rbox(0.054, 0.08, 0.006, 0.002).rotateY(-0.3).translate(0.026, 0, 0.009), 0xf6eeda]], 'book', { glow: 0.22 });
}
export function ladyHat(u, t) {
  const R = t.dims.headR / u, y = t.dims.headY / u + R * 0.62;
  return still(u, [[lathe([[0.001, 0.085], [R * 0.6, 0.082], [R * 0.82, 0.055], [R * 0.88, 0.005], [R * 1.38, -0.008], [R * 1.4, 0.002], [R * 0.9, 0.018]]), 0x5a3a6a],
    [new THREE.TorusGeometry(R * 0.87, 0.012, 8, 40).rotateX(Math.PI / 2).translate(0, 0.022, 0), 0xe8b050], [ball(0.024, R * 0.75, 0.035, R * 0.45), 0xe8b050]].map(([g, c]) => [g.translate(0, y, -0.012), c]), 'lady-hat');
}
export function scarf(u, t) {
  const y = t.dims.neck / u - 0.575;
  return still(u, [[new THREE.TorusGeometry(0.055, 0.022, 10, 32).rotateX(Math.PI / 2 + 0.18).translate(0, y - 0.004, 0.004), 0xe8a040],
    [tube([[0.028, y - 0.01, 0.06], [0.04, y - 0.07, 0.088], [0.038, y - 0.14, 0.09]], 0.018), 0xe8a040]], 'scarf');
}
export function gentHat(u, t) {
  const R = t.dims.headR / u;                                     // origin: middle of the band
  return still(u, [[lathe([[0.001, 0.078], [R * 0.45, 0.092], [R * 0.7, 0.08], [R * 0.78, 0.004], [R * 1.15, -0.006], [R * 1.17, 0.006], [R * 0.8, 0.018]]), 0x4a3a2c],
    [new THREE.CylinderGeometry(R * 0.772, R * 0.788, 0.024, 36, 1, true).translate(0, 0.022, 0), 0x1c1612]], 'gent-hat');
}
export function cane(u) {                                            // origin at the grip, the stick goes down -y
  return still(u, [[G.cyl(0.009, 0.007, 0.34, 0, -0.17, 0, 0, 0, 0, 12), 0x3a2416], [tube([[0, 0, 0], [0, 0.03, 0], [0.02, 0.042, 0], [0.042, 0.025, 0]], 0.011), 0x6a4020], [ball(0.012, 0, -0.34, 0), 0x1a1a1a]], 'cane');
}
const leafShape = (r) => new THREE.SphereGeometry(r, 8, 6).scale(1, 0.62, 0.14);
const GOLD = [0xe8a024, 0xd8661c, 0xf0c23a, 0xb84a1a, 0xc98a20];
export function tree(u) {
  const g = new THREE.Group(); g.name = 'tree';
  g.add(solid(u, mat.wood(u, 0x5a3a26, { along: 'y' }), 'trunk', G.cyl(0.035, 0.06, 0.95, 0, 0.47, 0, 0, 0, 0, 16), G.tube([[0, 0.7, 0], [-0.16, 0.95, 0], [-0.4, 1.06, 0]], 0.017), G.tube([[0, 0.55, 0], [0.1, 0.8, 0]], 0.018)));
  return g;
}
// the crown, and the leaves already on the ground: one draw call each colour set
export function crown(u, floor) {
  const d = many([[leafShape(0.036 * u), 0xffffff]], 330, 0.4); d.name = 'crown';
  const c = new THREE.Color();
  for (let i = 0; i < 330; i++) {
    const a = rand(i, 1) * Math.PI * 2, r = Math.sqrt(rand(i, 2)), ground = i >= 270;
    const x = ground ? 0.14 + rand(i, 3) * 1.35 : i < 180 ? 1.1 + Math.cos(a) * r * 0.36 : 0.7 + Math.cos(a) * r * 0.26;
    const z = ground ? -0.3 + rand(i, 4) * 0.5 : -0.34 + rand(i, 4) * 0.06;
    const y = ground ? floor(z) + 0.006 : i < 180 ? 1.04 + Math.sin(a) * r * 0.17 : 1.12 + Math.sin(a) * r * 0.08;
    d.set(i, x * u, y * u, z * u, ground ? 0.55 : 0.8 + 0.5 * rand(i, 5), rand(i, 6) * 6);
    d.setColorAt?.(i, c.setHex(GOLD[i % GOLD.length]));
  }
  d.commit(); return d;
}
export function falling(u, N = 34) {
  const d = many([[leafShape(0.028 * u), 0xffffff]], N, 0.55); d.name = 'leaves'; d.userData.flies = true;
  const c = new THREE.Color();
  for (let i = 0; i < N; i++) d.setColorAt?.(i, c.setHex(GOLD[(i * 3) % GOLD.length]));
  d.update = (ph) => {                                              // ph 0..1 over the loop
    for (let i = 0; i < N; i++) {
      const f = (ph * (1 + (i % 2)) + rand(i, 7)) % 1, x = 0.2 + rand(i, 8) * 1.2 + 0.07 * Math.sin(f * 11 + i);
      const z = -0.3 + rand(i, 9) * 0.1;
      d.set(i, x * u, (1.12 - f * 1.06) * u, z * u, Math.min(1, 6 * f, 8 * (1 - f)), f * 9 + i);
    }
    d.commit();
  };
  return d;
}
