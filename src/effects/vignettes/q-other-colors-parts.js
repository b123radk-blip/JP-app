// Props of q-other-colors: one court shoe (the same geometry for every colour), the shop wall, the display step, the lamp.
import * as THREE from 'three';
import { still, pillow, lathe, tube, ball, ring } from './toy-people-kit.js';
import { mergeColored } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { solid, mat, rbox, glow, shadow } from './scene-kit.js';

const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// the last of the shoe, in shoe lengths: s 0 = back of the heel .. 1 = tip of the toe; x = s - 0.5
const base = (s) => 0.25 * (1 - sm(0.06, 0.66, s)) + 0.012 + 0.03 * sm(0.82, 1, s);
const width = (s) => (s < 0.16 ? 0.155 * Math.sqrt(Math.max(0, 1 - (1 - s / 0.16) ** 2)) : s > 0.66 ? 0.17 * Math.max(0, 1 - ((s - 0.66) / 0.34) ** 2) ** 0.62 : 0.155 - 0.02 * Math.sin(Math.PI * sm(0.16, 0.66, s)) + 0.015 * sm(0.4, 0.66, s));
const rise = (s) => 0.25 - 0.14 * sm(0.04, 0.4, s) + 0.07 * sm(0.45, 0.66, s) - 0.11 * sm(0.68, 1, s);
const closed = (s) => 0.2 + 0.8 * sm(0.5, 0.68, s);              // how far the two sides meet over the foot
function wallPoint(s, t, side) {
  const a = t * closed(s) * Math.PI / 2, W = width(s), H = rise(s);
  return [s - 0.5, base(s) + H * Math.sin(Math.min(1, t) * Math.PI / 2) ** 0.85 * (closed(s) > 0.99 ? 1 : 0.9 + 0.1 * closed(s)), side * W * Math.max(0, Math.cos(a)) ** 0.6];
}
function grid(nu, nv, fn) {
  const pos = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...fn(i / nu, j / nv));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function shoeGeometry() {
  const parts = [];
  for (const side of [1, -1]) {
    parts.push(grid(48, 12, (s, t) => wallPoint(s, t, side)));
    parts.push(tube(Array.from({ length: 25 }, (_, i) => wallPoint(0.001 + 0.998 * i / 24, 1, side)), 0.014, 48));
  }
  // the heel: a slim waisted stem under the back
  const h = base(0.11);
  parts.push(lathe([[0, 0], [0.04, 0.004], [0.036, 0.04], [0.032, h * 0.45], [0.055, h * 0.75], [0.105, h + 0.005], [0, h + 0.02]], 1, 20).translate(-0.39, 0, 0));
  return parts;
}
const colored = (list) => mergeColored(list);
// one shoe, length `len` (in u): { group, set(colorFade, opacity, glow) }. Origin: under its middle, on the floor. Toe to +x.
export function shoe(u, color, len) {
  const group = new THREE.Group(); group.name = 'shoe';
  const geo = colored(shoeGeometry().map((g) => [g, 0xffffff])).scale(len * u, len * u, len * u);
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.25, side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0.18, transparent: true });
  const upper = new THREE.Mesh(geo, m); upper.name = 'shoe-upper'; group.add(upper);
  const inner = colored([
    [grid(30, 6, (s, t) => [s * 0.92 - 0.46, base(s * 0.92 + 0.04) + 0.018, (t - 0.5) * 1.8 * width(s * 0.92 + 0.04)]), 0xd9b48a],
    [grid(40, 6, (s, t) => [s - 0.5, base(s) - 0.006, (t - 0.5) * 2 * width(s)]), 0x4a3128],
  ]).scale(len * u, len * u, len * u);
  const im = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide, transparent: true });
  group.add(new THREE.Mesh(inner, im)); group.children[1].name = 'shoe-inner';
  const full = new THREE.Color(color), dull = new THREE.Color(color).lerp(new THREE.Color(0x2a2426), 0.55);
  return { group, set(dim, op, lit) {
    m.color.copy(full).lerp(dull, dim); m.emissive.copy(m.color); m.emissiveIntensity = 0.16 + 0.3 * lit;
    m.clearcoat = 0.8 - 0.6 * dim; m.opacity = im.opacity = op; im.color.setScalar(1 - 0.4 * dim); group.visible = op > 0.01;
  } };
}
// the shop: panelled wall, a rail of moulding, the step for the shoes, a pendant lamp
export function shop(u) {
  const g = new THREE.Group(); g.name = 'shop';
  g.add(solid(u, mat.plaster(u, 0x2c4a50), 'wall', rbox(1.22, 1.1, 0.04, 0.008).translate(0.86, 0.55, -0.42)));
  const wood = [rbox(1.24, 0.035, 0.06, 0.012).translate(0.86, 0.36, -0.39), rbox(1.24, 0.07, 0.06, 0.012).translate(0.86, 0.035, -0.39), rbox(1.24, 0.045, 0.06, 0.014).translate(0.86, 1.1, -0.39)];
  for (let i = 0; i < 5; i++) {
    const x = 0.37 + i * 0.245;
    wood.push(rbox(0.18, 0.012, 0.02, 0.005).translate(x, 0.3, -0.395), rbox(0.18, 0.012, 0.02, 0.005).translate(x, 0.11, -0.395), rbox(0.012, 0.2, 0.02, 0.005).translate(x - 0.09, 0.205, -0.395), rbox(0.012, 0.2, 0.02, 0.005).translate(x + 0.09, 0.205, -0.395));
  }
  g.add(solid(u, mat.wood(u, 0x7a4a2c, { along: 'x' }), 'wood', ...wood));
  return g;
}
export function step(u) {
  const g = new THREE.Group(); g.name = 'step';
  g.add(solid(u, mat.wood(u, 0x6a3c22, { along: 'x' }), 'riser', rbox(0.82, 0.135, 0.2, 0.016).translate(0, -0.085, 0), rbox(0.845, 0.022, 0.225, 0.01).translate(0, -0.158, 0), rbox(0.74, 0.012, 0.012, 0.005).translate(0, -0.085, 0.103)));
  g.add(solid(u, mat.cloth(u, 0xd8cbb4), 'velvet', rbox(0.8, 0.032, 0.185, 0.014).translate(0, -0.016, 0)));
  return g;
}
export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(still(u, [[tube([[0, 0.3, 0], [0, 0.07, 0]], 0.006), 0x1c1a18], [lathe([[0.012, 0.085], [0.04, 0.075], [0.07, 0.045], [0.11, 0.0], [0.116, -0.006]], 1, 40), 0xc59a4a], [ring(0.113, 0.007, 0, -0.004, 0), 0xe8c374]], 'lamp-shade', { glow: 0.25 }));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045 * u, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff0cc })); bulb.position.y = 0.005 * u; bulb.name = 'bulb'; g.add(bulb);
  const halo = glow(u, { color: 0xffc878, w: 0.4, h: 0.3 }); halo.position.z = 0.06 * u; g.add(halo); halo.set(0.5, 0);
  return g;
}
export function stool(u, h) {
  const g = new THREE.Group(); g.name = 'stool';
  const legs = [0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2 + Math.PI / 4; return G.tube([[0.05 * Math.cos(a), h - 0.03, 0.05 * Math.sin(a)], [0.085 * Math.cos(a), 0.008, 0.085 * Math.sin(a)]], 0.011); });
  g.add(solid(u, mat.wood(u, 0x8a5a34), 'stool-legs', ...legs, G.torus(0.068, 0.007, Math.PI * 2, 0, h * 0.35, 0).rotateX(0)));
  g.children[0].geometry.computeVertexNormals();
  g.add(solid(u, mat.cloth(u, 0x8c2f45), 'stool-seat', pillow(0.19, 0.055, 0.19, 0.5).translate(0, h - 0.027, 0)));
  return g;
}
export { glow, shadow, ball, ring, pillow, still };
