// Props of 若い: the park stairway and terrace, its handrail, grass and flowers, a round tree, a bench, the old man's hat
// and stick, the young man's headphones, hood and flying locks. All lengths x u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube, ball, lathe, pillow } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { rand } from './timeline.js';

export const X0 = 0.38, RUN = 0.06, RISE = 0.035, N = 12;
export const floorAt = (x) => x < X0 ? 0 : Math.min(N, Math.floor((x - X0) / RUN) + 1) * RISE;

// built in plan x; the caller shifts it
export function stairs(u) {
  const g = new THREE.Group(); g.name = 'stairway';
  const tread = [], body = [], blocks = [];
  for (let i = 1; i <= N; i++) {
    const x = X0 + (i - 1) * RUN, w = i === N ? 1.47 - x : RUN, h = i * RISE;
    body.push(rbox(w, h - 0.008, 0.3, 0.003).translate(x + w / 2, (h - 0.008) / 2, -0.025));
    tread.push(rbox(w + 0.012, 0.013, 0.335, 0.0045).translate(x + w / 2 - 0.006, h - 0.0055, -0.015));
  }
  // dressed stone on the side we see: courses of blocks, cut to the line of the steps
  const H = 0.052;
  for (let r = 0; r * H < N * RISE - 0.02; r++) {
    for (let x = X0 - (r % 2) * 0.05; x < 1.47; x += 0.1) {
      const a = Math.max(x, X0 + Math.floor((r * H + 0.012) / RISE) * RUN), b = Math.min(x + 0.1, 1.47);
      if (b - a < 0.025) continue;
      const top = Math.min((r + 1) * H, floorAt(a + 0.005) - 0.014);
      if (top - r * H > 0.012) blocks.push([rbox(b - a - 0.006, top - r * H - 0.006, 0.016, 0.005, 1).translate((a + b) / 2, (top + r * H) / 2, 0.127), [0xd0b592, 0xc2a582, 0xdcc4a2][Math.floor(rand(r, Math.round(x * 90)) * 3)]]);
    }
  }
  g.add(solid(u, mat.stone(u, 0x9a8570, { light: 0.2 }), 'risers', ...body), solid(u, mat.stone(u, 0xf6e8cc, { light: 0.26 }), 'treads', ...tread), still(u, blocks, 'blocks', { glow: 0.22 }));
  const rail = [], pts = [];
  for (const i of [1, 4, 7, 10, 12]) { const x = X0 + (i - 0.5) * RUN, y = i * RISE; rail.push([G.cyl(0.006, 0.007, 0.17, x, y + 0.085, -0.155, 0, 0, 0, 10), 0x2f4a42], [ball(0.011, x, y + 0.175, -0.155), 0x2f4a42]); pts.push([x, y + 0.168, -0.155]); }
  for (let i = 0; i < pts.length - 1; i++) rail.push([tube([pts[i], pts[i + 1]], 0.007, 4), 0x2f4a42]);
  g.add(still(u, rail, 'handrail', { glow: 0.25, roughness: 0.4 }));
  return g;
}

export function ground(u) {
  const list = [[rbox(1.3, 0.035, 0.6, 0.012).translate(0.82, -0.02, -0.04), 0x6fae3e]];
  for (let i = 0; i < 90; i++) {
    const x = 0.2 + rand(i, 1) * 1.24, z = 0.16 + rand(i, 2) * 0.09;
    list.push([new THREE.ConeGeometry(0.005, 0.02 + 0.022 * rand(i, 3), 6).translate(x, 0.008, z), i % 3 ? 0x5a9a30 : 0x8cc44e]);
    if (i % 9 === 0) list.push([ball(0.009, x + 0.012, 0.022, z), i % 2 ? 0xfff6e0 : 0xffc93c]);
  }
  for (const [x, z, r] of [[0.68, 0.19, 0.04], [0.73, 0.18, 0.052], [0.79, 0.19, 0.036], [1.33, 0.18, 0.06], [1.4, 0.17, 0.045]]) list.push([clump(r, x * 31).translate(x, r * 0.6, z), 0x4f9035]);
  return still(u, list, 'grass', { glow: 0.3 });
}

function clump(r, seed) {
  const g = new THREE.SphereGeometry(r, 28, 20), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.09 * Math.sin(v.x / r * 7 + seed) * Math.sin(v.y / r * 8 + seed * 2) * Math.sin(v.z / r * 7); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  g.computeVertexNormals(); return g;
}
// trunk from (0, 0, 0); leaves round (0, h, 0)
export function tree(u) {
  const list = [[tube([[0, 0, 0], [-0.008, 0.14, 0], [0.008, 0.3, 0]], 0.028, 16), 0x7a5232], [tube([[0, 0.2, 0], [-0.07, 0.32, 0], [-0.1, 0.4, 0]], 0.012, 10), 0x7a5232], [tube([[0, 0.22, 0], [0.05, 0.32, 0], [0.08, 0.41, 0]], 0.013, 10), 0x7a5232]];
  const at = [[0, 0.46, 0, 0.12], [-0.11, 0.4, 0.02, 0.085], [0.1, 0.4, 0.01, 0.09], [-0.05, 0.54, -0.01, 0.085], [0.07, 0.53, 0.02, 0.078]];
  at.forEach(([x, y, z, r], i) => {
    list.push([clump(r, i * 3).translate(x, y, z), [0x4c8f34, 0x5aa03a, 0x66aa3c][i % 3]]);
    for (let k = 0; k < 34; k++) { const a = rand(i, k) * 6.283, b = Math.acos(2 * rand(i, k + 40) - 1); list.push([ball(0.019, 0, 0, 0, 1, 0.5, 0.75, 8).rotateZ(a).translate(x + r * Math.sin(b) * Math.cos(a), y + r * Math.cos(b), z + r * Math.sin(b) * Math.sin(a)), k % 2 ? 0x8cc44a : 0x3f7f2e]); }
  });
  return still(u, list, 'tree', { glow: 0.28 });
}
export function bench(u) {
  const list = [];
  for (const z of [-0.028, 0, 0.028]) list.push([rbox(0.2, 0.012, 0.024, 0.005).translate(0, 0.07, z), 0xb4703a]);
  for (const y of [0.105, 0.135]) list.push([rbox(0.2, 0.024, 0.011, 0.005).translate(0, y, -0.047), 0xb4703a]);
  for (const x of [-0.082, 0.082]) list.push([rbox(0.012, 0.07, 0.07, 0.004).translate(x, 0.033, 0), 0x2f4a42], [rbox(0.012, 0.09, 0.012, 0.004).translate(x, 0.105, -0.048), 0x2f4a42]);
  return still(u, list, 'bench', { glow: 0.25 });
}

// hats and gear: origin at the middle of the head, R its radius (in units of the person, u = the person's size)
export function hat(u, R) {
  const r = R / u, g = still(u, [[lathe([[0, 0.02], [r * 1.42, 0], [r * 1.46, 0.013], [r * 1.0, 0.022], [0, 0.024]]), 0x8a6a48], [lathe([[r * 0.93, 0.012], [r * 0.86, r * 0.5], [r * 0.7, r * 0.66], [r * 0.35, r * 0.63], [0, r * 0.57]]), 0x8a6a48], [lathe([[r * 0.945, 0.022], [r * 0.915, r * 0.22]]), 0x3c2c24]], 'hat', { glow: 0.22 });
  return g;
}
export function headphones(u, R) {
  const r = R / u, band = new THREE.TorusGeometry(r * 1.2, r * 0.075, 10, 40, Math.PI).translate(0, 0.0, 0);
  const list = [[band, 0x2c3a52]];
  for (const s of [-1, 1]) list.push([pillow(r * 0.3, r * 0.62, r * 0.55, 0.7).translate(s * r * 1.14, -r * 0.05, 0), 0xf4f4f4], [pillow(r * 0.14, r * 0.4, r * 0.35, 0.8).translate(s * r * 1.29, -r * 0.05, 0), 0xff7a2a]);
  return still(u, list, 'headphones', { glow: 0.3, roughness: 0.4 });
}
// locks of hair that fly when he jumps
export function locks(u, R, color) {
  const r = R / u, list = [];
  for (let i = 0; i < 7; i++) { const x = (i - 3) * r * 0.17; list.push([tube([[x, 0, 0], [x - r * 0.1, r * 0.24, r * 0.05], [x - r * 0.38, r * (0.3 + 0.08 * (i % 2)), r * 0.02]], r * 0.075, 10), color], [ball(r * 0.075, x - r * 0.38, r * (0.3 + 0.08 * (i % 2)), r * 0.02), color]); }
  return still(u, list, 'locks', { glow: 0.3 });
}
// the hood lying on his back (torso space, from the hips)
export const hood = (u, y) => still(u, [[pillow(0.14, 0.085, 0.07, 0.75).translate(0, y, -0.085), 0xf2bc00], [tube([[-0.028, y + 0.005, 0.07], [-0.032, y - 0.07, 0.078]], 0.0055, 6), 0xffffff], [tube([[0.028, y + 0.005, 0.07], [0.032, y - 0.07, 0.078]], 0.0055, 6), 0xffffff]], 'hood', { glow: 0.3 });
// a walking stick one unit long, from y = 0 (tip) to y = 1 (handle)
export function stick(u) {
  const g = new THREE.Group(); g.name = 'stick';
  g.add(still(u, [[G.cyl(0.0095, 0.007, 1, 0, 0.5, 0, 0, 0, 0, 10), 0x5a3418], [G.cyl(0.0105, 0.0105, 0.05, 0, 0.025, 0, 0, 0, 0, 10), 0x222222]], 'stick-shaft', { glow: 0.25 }));
  return g;
}
