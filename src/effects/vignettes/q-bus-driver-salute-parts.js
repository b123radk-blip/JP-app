// Props of q-bus-driver-salute (運転手): bus fronts, wheel, street seen through the bus, passengers, road, gloves.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, pillow, tube, lathe, lerp } from './toy-people-kit.js';
import { rbox as soft, solid, mat } from './scene-kit.js';

const rbox = (w, h, d, r) => soft(w, h, d, r, 1);
const rounded = (p, x0, x1, y0, y1, r, rt = r) => {
  p.moveTo(x0 + r, y0); p.lineTo(x1 - r, y0); p.quadraticCurveTo(x1, y0, x1, y0 + r); p.lineTo(x1, y1 - rt); p.quadraticCurveTo(x1, y1, x1 - rt, y1);
  p.lineTo(x0 + rt, y1); p.quadraticCurveTo(x0, y1, x0, y1 - rt); p.lineTo(x0, y0 + r); p.quadraticCurveTo(x0, y0, x0 + r, y0); return p;
};
const slab = (shape, depth, z, bevel = 0.008) => { const g = G.slab(shape, depth, bevel); g.computeBoundingBox(); const b = g.boundingBox; return g.translate(0, 0, z - (b.min.z + b.max.z) / 2); };

// the front of a town bus, x = 0 in its middle, y = 0 on the road, its face toward +z at z = 0
export function busFront(u, { w = 0.8, h = 1.17, body = 0xf2e6c4, belt = 0x2f7a52, win = [0.36, 1.06], side = true } = {}) {
  const g = new THREE.Group(); g.name = 'bus-front';
  const x = w / 2, [y0, y1] = win, shell = rounded(new THREE.Shape(), -x, x, 0.07, h, 0.05, 0.13);
  shell.holes.push(rounded(new THREE.Path(), -x + 0.042, x - 0.042, y0, y1, 0.055));
  const paint = [[slab(shell, 0.035, -0.02, 0.012), body]];
  const gum = new THREE.Shape(); rounded(gum, -x + 0.03, x - 0.03, y0 - 0.012, y1 + 0.012, 0.062); gum.holes.push(rounded(new THREE.Path(), -x + 0.047, x - 0.047, y0 + 0.005, y1 - 0.005, 0.05));
  const list = [[slab(gum, 0.012, 0.004, 0.003), 0x25262c], [rbox(w + 0.006, 0.075, 0.02, 0.009).translate(0, y0 - 0.075, 0.002), belt],
    [rbox(w + 0.02, 0.055, 0.06, 0.02).translate(0, 0.092, -0.004), 0x3a3c44], [rbox(w * 0.36, 0.062, 0.012, 0.006).translate(0, 0.168, 0.002), 0x2a2c34]];
  for (let i = 0; i < 4; i++) list.push([rbox(w * 0.32, 0.006, 0.008, 0.003).translate(0, 0.147 + i * 0.014, 0.01), 0xb8bcc4]);
  list.push([rbox(w - 0.07, 0.11, 0.015, 0.006).translate(0, 0.045, -0.034), 0x24262e]);      // the dark under the nose
  const lamps = [];
  for (const s of [-1, 1]) {
    list.push([new THREE.TorusGeometry(0.046, 0.01, 8, 28).translate(s * (x - 0.1), 0.172, 0.01), 0xc8ccd4], [ball(0.016, s * (x - 0.038), 0.155, 0.006, 1, 1.3, 0.6, 14), 0xf0941c],
      [rbox(0.11, 0.12, 0.1, 0.03).translate(s * (x - 0.13), 0.055, -0.08), 0x17171b], [ball(0.014, s * (x - 0.09), h - 0.03, 0.004, 1.4, 1, 0.6, 10), 0xf0941c]);
    lamps.push([ball(0.04, s * (x - 0.1), 0.172, 0.006, 1, 1, 0.45, 24), 0xfff2c4]);
    // wing mirrors on their stalks
    list.push([tube([[s * (x - 0.005), h - 0.13, -0.01], [s * (x + 0.035), h - 0.11, 0.035], [s * (x + 0.05), h - 0.2, 0.05]], 0.007, 12), 0x25262c],
      [rbox(0.05, 0.1, 0.035, 0.03).translate(s * (x + 0.05), h - 0.25, 0.05), 0x25262c], [rbox(0.035, 0.08, 0.008, 0.03).translate(s * (x + 0.05), h - 0.25, 0.069), 0x9fc4dc]);
    // wipers lying low on the glass
    list.push([tube([[s * 0.2, y0 - 0.006, 0.018], [s * 0.14, y0 + 0.045, 0.022]], 0.004, 2), 0x1c1c20], [tube([[s * 0.24, y0 + 0.025, 0.026], [s * 0.04, y0 + 0.052, 0.026]], 0.006, 2), 0x1c1c20]);
  }
  if (side) {
    const s = x - 0.012;
    paint.push([rbox(0.024, y0 - 0.08, 0.46, 0.008).translate(s, (y0 + 0.08) / 2, -0.26), body], [rbox(0.024, h - y1 - 0.02, 0.46, 0.008).translate(s, (h + y1) / 2 - 0.012, -0.26), body]);
    for (const z of [-0.26, -0.48]) list.push([rbox(0.022, y1 - y0 + 0.02, 0.03, 0.007).translate(s, (y0 + y1) / 2, z), 0x6a7a70]);
    list.push([rbox(0.028, 0.075, 0.46, 0.008).translate(s, y0 - 0.075, -0.26), belt]);
  }
  // the roof, the floor and the dim back of the cabin, open where the back window is
  paint.push([rbox(w - 0.04, 0.04, 0.48, 0.015).translate(0, h - 0.025, -0.27), body]);
  list.push([rbox(w - 0.06, y0 + 0.14, 0.02, 0.008).translate(0, (y0 + 0.14) / 2 + 0.05, -0.47), 0x56665c], [rbox(w - 0.06, h - 0.99, 0.02, 0.008).translate(0, (h + 0.95) / 2, -0.47), 0x8a9a8c],
    [rbox(0.025, 0.5, 0.02, 0.006).translate(-w * 0.17, 0.74, -0.47), 0x8a9a8c], [rbox(0.025, 0.5, 0.02, 0.006).translate(w * 0.17, 0.74, -0.47), 0x8a9a8c],
    [tube([[-x + 0.08, 0.99, -0.3], [x - 0.08, 0.99, -0.3]], 0.008, 4), 0xd8b040]);
  g.add(still(u, paint, 'bus-paint', { glow: 0.24, roughness: 0.35 }), still(u, list, 'bus-trim', { glow: 0.22, roughness: 0.45 }), still(u, lamps, 'bus-lamps', { glow: 0.9 }));
  // two streaks of sky on a very clear windscreen
  const streaks = [];
  for (const [a, t] of [[-x + 0.07, 0.035], [-x + 0.13, 0.012]]) {
    const s = new THREE.Shape(); s.moveTo(a, y1 - 0.19); s.lineTo(a, y1 - 0.19 + t * 1.5); s.lineTo(a + 0.11, y1 - 0.03); s.lineTo(a + 0.11 + t, y1 - 0.03); s.closePath();
    streaks.push(new THREE.ShapeGeometry(s).translate(0, 0, 0.012));
  }
  g.add(solid(u, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false }), 'glass-shine', ...streaks));
  return g;
}
// the big flat wheel, lying in its own xz plane
export function wheel(u) {
  const R = 0.19, list = [[new THREE.TorusGeometry(R, 0.02, 12, 56).rotateX(Math.PI / 2), 0xb8804c], [G.cyl(0.046, 0.054, 0.03, 0, -0.012, 0, 0, 0, 0, 24), 0x3a3a44], [ball(0.026, 0, 0.004, 0, 1, 0.4, 1, 16), 0xe0b040]];
  for (const a of [0, Math.PI, Math.PI / 2]) list.push([tube([[0, -0.012, 0], [Math.cos(a) * 0.09, -0.008, Math.sin(a) * 0.09], [Math.cos(a) * 0.188, 0, Math.sin(a) * 0.188]], 0.012, 8), 0x55555f]);
  return still(u, list, 'wheel', { glow: 0.3, roughness: 0.4 });
}
// a white glove held up: palm, four fingers close together, thumb; its wrist at the origin, fingers up
export function glove(u) {
  const list = [[ball(0.034, 0, 0.026, 0, 1, 1.15, 0.6, 20), 0xffffff], [G.torus(0.022, 0.008, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, -0.008, 0), 0xe8e8f0]];
  [-0.023, -0.0075, 0.0075, 0.023].forEach((x, i) => list.push([new THREE.CapsuleGeometry(0.0085, [0.024, 0.034, 0.034, 0.026][i], 4, 10).translate(x, 0.066 + (i === 1 || i === 2 ? 0.006 : 0), 0), 0xffffff]));
  list.push([new THREE.CapsuleGeometry(0.01, 0.026, 4, 10).rotateZ(-0.8).translate(0.037, 0.035, 0.004), 0xf4f4f8]);
  return still(u, list, 'raised-glove', { glow: 0.55 });
}
// the street behind, sliding by; drawn only inside [x0, x1]; step with .userData.set(share of one period)
export function street(u, x0, x1) {
  const P = 1.8, list = [];
  const rnd = (i, k) => { const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return v - Math.floor(v); };
  for (let n = 0; n <= 1; n++) {
    const X = (x) => x0 + x + n * P;
    [[0.1, 0.2, 0.83, 0xf0d8b0, 0xb85a44], [0.62, 0.17, 0.78, 0xd8e0e4, 0x4f6c8c], [1.3, 0.24, 0.87, 0xf4c8b8, 0x7a5a6a]].forEach(([x, w, h, c, r]) => {
      const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.02, 0); s.lineTo(0, w * 0.45); s.lineTo(w / 2 + 0.02, 0); s.closePath();
      list.push([rbox(w, h - 0.4, 0.02, 0.006).translate(X(x), (h + 0.4) / 2, -0.62), c], [slab(s, 0.02, -0.605).translate(X(x), h, 0), r]);
      for (const d of [-1, 1]) list.push([rbox(0.045, 0.055, 0.01, 0.004).translate(X(x) + d * w * 0.22, h - 0.07, -0.605), 0x5a86a8]);
    });
    for (const [i, x] of [[1, 0.37], [2, 0.93], [3, 1.62]]) {
      list.push([tube([[X(x), 0.4, -0.6], [X(x), 0.76, -0.6]], 0.014, 4), 0x7a5232]);
      for (let k = 0; k < 7; k++) list.push([ball(0.045 + rnd(i, k) * 0.02, X(x) + (rnd(i, k + 9) - 0.5) * 0.13, 0.81 + (rnd(i, k + 19) - 0.4) * 0.11, -0.59 + k * 0.001, 1, 1, 0.6, 9), k % 2 ? 0x5c9448 : 0x77ac54]);
    }
    // a crossing: its signal and striped bar
    list.push([tube([[X(1.08), 0.4, -0.58], [X(1.08), 0.9, -0.58]], 0.008, 4), 0x34343c], [pillow(0.13, 0.055, 0.035, 0.3).translate(X(1.08), 0.91, -0.57), 0x2a2c34]);
    [0x40b868, 0xf0c030, 0xe04030].forEach((c, i) => list.push([ball(0.015, X(1.08) - 0.038 + i * 0.038, 0.91, -0.55, 1, 1, 0.5, 10), i === 0 ? c : 0x50343a]));
    for (let i = 0; i < 6; i++) list.push([rbox(0.04, 0.03, 0.012, 0.004).translate(X(1.1) + i * 0.04, 0.6, -0.56), i % 2 ? 0x2a2a30 : 0xf4c830]);
    for (let i = 0; i < 12; i++) list.push([rbox(0.16, 0.08, 0.02, 0.01).translate(X(i * 0.15), 0.44, -0.6), 0xa8b0a0]);
  }
  // the sky behind it all
  list.push([new THREE.PlaneGeometry(P * 2, 0.62).translate(x0 + P / 2 + 0.4, 0.71, -0.66), 0xbfe0f4]);
  const mesh = still(u, list, 'street', { glow: 0.45 });
  const U = { sh: { value: 0 } }, m = mesh.material;
  m.onBeforeCompile = (s) => {
    s.uniforms.sh = U.sh; s.uniforms.uu = { value: u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float sh, uu; varying float vX;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x += sh * uu; vX = transformed.x / uu;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vX;').replace('#include <color_fragment>', `#include <color_fragment>\nif (vX < ${x0.toFixed(3)} || vX > ${x1.toFixed(3)}) discard;`);
  };
  m.customProgramCacheKey = () => 'bus-street';
  mesh.frustumCulled = false; mesh.userData.set = (k) => { U.sh.value = -P * k; };
  return mesh;
}
// a passenger from the chest up, dozing: returns a group that nods
export function passenger(u, { coat, hair, long }) {
  const g = new THREE.Group(); g.name = 'passenger';
  const list = [[lathe([[0, -0.2], [0.085, -0.19], [0.09, -0.06], [0.07, -0.01], [0.028, 0.012], [0, 0.015]], 0.75, 28), coat], [ball(0.085, 0, 0.09, 0, 1, 1, 0.95, 28), 0xf2c4a0],
    [new THREE.SphereGeometry(0.091, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42).rotateX(-0.28).translate(0, 0.095, -0.004), hair], [ball(0.075, 0, 0.085, -0.04, 1.15, long ? 1.25 : 0.95, 0.8, 24), hair],
    [tube([[-0.014, 0.05, 0.08], [0, 0.044, 0.083], [0.014, 0.05, 0.08]], 0.0035, 8), 0xa84c48]];
  for (const s of [-1, 1]) list.push([tube([[s * 0.047, 0.09, 0.072], [s * 0.032, 0.082, 0.08], [s * 0.017, 0.09, 0.079]], 0.004, 8), 0x40241c], [ball(0.014, s * 0.05, 0.062, 0.065, 1, 0.7, 0.4, 8), 0xf09a90]);
  g.add(still(u, list, 'passenger-body', { glow: 0.3 }));
  return g;
}
export function seats(u, xs) {
  return still(u, xs.flatMap((x) => [[pillow(0.19, 0.22, 0.05, 0.3).translate(x, 0.45, -0.37), 0x2f5c8c], [tube([[x - 0.07, 0.55, -0.34], [x, 0.585, -0.34], [x + 0.07, 0.55, -0.34]], 0.011, 16), 0xd8b040]]), 'seats', { glow: 0.25 });
}
export function road(u) {
  const g = new THREE.Group(); g.name = 'road';
  g.add(solid(u, mat.stone(u, 0x575b66), 'asphalt', rbox(1.28, 0.02, 0.6, 0.008).translate(0.79, -0.012, 0)));
  const dashes = [0, 1, 2, 3].map(() => solid(u, mat.china(0xf0ead8), 'dash', rbox(0.022, 0.006, 0.085, 0.003)));
  dashes.forEach((d) => g.add(d));
  return { group: g, dashes };
}
export function fingerTip(u) { return still(u, [[new THREE.CapsuleGeometry(0.011, 0.04, 6, 14).translate(0, 0.02, 0), 0xffffff]], 'glove-finger', { glow: 0.55 }); }
export function capBadge(u, R, y) {
  return still(u, [[G.torus(R * 0.97, 0.009, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, y, 0), 0xd8a830], [ball(0.022, 0, y + 0.028, R * 0.98, 1, 1.15, 0.45, 18), 0xf0c848], [ball(0.008, 0, y + 0.028, R * 0.98 + 0.012, 1, 1, 0.6, 8), 0xfff0b0]], 'cap-badge', { glow: 0.45, roughness: 0.3 });
}
