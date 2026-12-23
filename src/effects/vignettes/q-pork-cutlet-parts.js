// Props of q-pork-cutlet: the pork slice (raw, or four crumbed strips), trays, pot, board, knife, cabbage, the pig sign.
import * as THREE from 'three';
import { still, sheet, tube, ball, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';

export const L = 0.26, HIGH = 0.052;
export const CUTS = [-L / 2, -L / 4, 0, L / 4, L / 2];
const lerp = (a, b, k) => a + (b - a) * k;
// the loin's outline: how far it reaches to the back (the fat side) and to the front at x
const ends = (x) => Math.max(0, 1 - Math.abs(2 * x / L) ** 3.2) ** 0.45;
const back = (x) => -(0.082 + 0.012 * Math.sin(x * 18 + 1)) * ends(x);
const front = (x) => (0.066 - 0.022 * (x / L) + 0.008 * Math.sin(x * 31)) * ends(x);
// a point of the surface: x along, a round the cross-section (0 = front, a quarter = top)
function skin(x, a, grow, bump) {
  const c = Math.cos(a), s = Math.sin(a), f = (v, e) => Math.sign(v) * Math.abs(v) ** e, b = back(x), fr = front(x), zc = (b + fr) / 2, zr = (fr - b) / 2 + grow;
  const n = bump * (Math.sin(x * 260 + a * 7) * Math.sin(x * 170 - a * 13) + 0.6 * Math.sin(x * 420 + a * 23));
  const h = (HIGH / 2 + grow) * (0.35 + 0.65 * ends(x));
  return [x, HIGH / 2 + (h + n) * f(s, 0.55), zc + (zr + n) * f(c, 0.65)];
}
const body = (x0, x1, grow, bump, from = 0, to = 1) => sheet(20, 26, (i, j) => skin(lerp(x0, x1, i), lerp(from, to, j) * Math.PI * 2, grow, bump));
// a cut face: rings from the middle out, each its own colour
function face(x, grow, r0, r1) {
  return sheet(32, 2, (i, j) => { const k = lerp(r0, r1, j / 1), p = skin(x, i * Math.PI * 2, grow, 0), mid = (back(x) + front(x)) / 2; return [x, HIGH / 2 + (p[1] - HIGH / 2) * k, mid + (p[2] - mid) * k]; });
}
// the raw slice: pink meat, a white rim of fat along the back, a few pale seams
export function raw(u) {
  const l = [[body(-L / 2, L / 2, 0, 0), 0xe2737c]];
  l.push([sheet(30, 8, (i, j) => { const p = skin(lerp(-L * 0.47, L * 0.47, i), lerp(0.24, 0.62, j) * Math.PI * 2, 0.0025, 0); p[2] = Math.min(p[2], back(p[0]) * lerp(0.62, 0.9, Math.sin(i * 9) ** 2) + Math.max(0, j - 0.5) * -0.02); return p; }), 0xfbeedd]);
  for (let k = 0; k < 9; k++) {
    const x = -0.09 + 0.022 * k + 0.008 * rand(k, 1), z = -0.035 + 0.075 * rand(k, 2), a = rand(k, 3) - 0.3;
    l.push([tube([[x - 0.018, HIGH + 0.0005, z - 0.012 * a], [x, HIGH + 0.0015, z + 0.004], [x + 0.016, HIGH + 0.0005, z + 0.014 * a]], 0.0022), 0xf6c4c0]);
  }
  const m = still(u, l, 'raw-pork', { glow: 0.2, roughness: 0.35 }), mix = { value: 0 }, coat = { value: new THREE.Color(0xffffff) };
  const base = m.material.onBeforeCompile;
  m.material.onBeforeCompile = (s) => {
    base(s); s.uniforms.uMix = mix; s.uniforms.uCoat = coat;
    s.fragmentShader = 'uniform float uMix; uniform vec3 uCoat;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, uCoat, uMix);');
  };
  m.material.customProgramCacheKey = () => 'pork-coat';
  return { mesh: m, mix, coat: coat.value };
}
// four strips of the crumbed cutlet: the crust (tinted as it fries) and the cut faces, each about its own middle
export function strips(u) {
  return [0, 1, 2, 3].map((n) => {
    const x0 = CUTS[n], x1 = CUTS[n + 1], mid = (x0 + x1) / 2, g = new THREE.Group(); g.name = 'strip' + n;
    const crust = [[body(x0, x1, 0.006, 0.0032), 0xffffff]], cut = [];
    for (let i = 0; i < 80; i++) {
      const p = skin(lerp(x0 + 0.004, x1 - 0.004, rand(i, n + 1)), rand(i, n + 7) * Math.PI, 0.009, 0), r = 0.0035 + 0.004 * rand(i, n + 13);
      crust.push([new THREE.TetrahedronGeometry(r, 1).rotateY(i).rotateX(i * 2).translate(...p), [0xffffff, 0xe6d8b8, 0xfff8e8][i % 3]]);
    }
    for (const [x, s] of [[x0, -1], [x1, 1]]) {
      if (Math.abs(x) > L / 2 - 0.001) continue;
      cut.push([face(x, 0.008, 0.82, 1), 0xb9711f], [face(x, 0.008, 0.74, 0.82), 0xf0c878], [face(x + s * 0.0006, 0.008, 0, 0.74), 0xf2a48e]);
      const b = back(x) * 0.72;
      cut.push([face(x + s * 0.0009, 0.008, 0, 0.42), 0xf6b8a2]);
      cut.push([ball(0.012, x + s * 0.001, HIGH / 2, b, 0.12, 1.5, 1.1), 0xfff6e4]);
      for (let i = 0; i < 4; i++) cut.push([ball(0.006, x + s * 0.0012, HIGH * (0.3 + 0.12 * i), lerp(b * 0.5, front(x) * 0.6, rand(i, n + 31)), 0.15, 0.6, 2.2), i % 2 ? 0xe0887c : 0xfbe6d8]);
    }
    const shift = (list) => list.map(([geo, c]) => [geo.translate(-mid, 0, 0), c]);
    const c = still(u, shift(crust), 'crust', { glow: 0.22, roughness: 0.55 }), f = still(u, shift(cut), 'meat', { glow: 0.34, roughness: 0.3 });
    g.add(c, f); return { group: g, crust: c.material, x: mid };
  });
}
// an enamel tray with something heaped in it
export function tray(u, fill, grain, size) {
  const s = (w, d, r) => { const p = new THREE.Shape(), x = w / 2, y = d / 2; p.moveTo(-x + r, -y); p.lineTo(x - r, -y); p.quadraticCurveTo(x, -y, x, -y + r); p.lineTo(x, y - r); p.quadraticCurveTo(x, y, x - r, y); p.lineTo(-x + r, y); p.quadraticCurveTo(-x, y, -x, y - r); p.lineTo(-x, -y + r); p.quadraticCurveTo(-x, -y, -x + r, -y); return p; };
  const wall = s(0.232, 0.19, 0.04); wall.holes.push(s(0.212, 0.17, 0.032));
  const l = [[G.slab(s(0.232, 0.19, 0.04), 0.006, 0.002).rotateX(Math.PI / 2).translate(0, 0.006, 0), 0xaab3b8], [G.slab(wall, 0.024, 0.004).rotateX(Math.PI / 2).translate(0, 0.022, 0), 0xcdd5da],
    [G.slab(s(0.208, 0.166, 0.032), 0.008, 0.003).rotateX(Math.PI / 2).translate(0, 0.014, 0), fill]];
  for (let i = 0; i < grain; i++) { const x = (rand(i, 3) - 0.5) * 0.19, z = (rand(i, 4) - 0.5) * 0.15; l.push([new THREE.TetrahedronGeometry(size * (0.6 + rand(i, 5)), size > 0.006 ? 1 : 0).rotateY(i).rotateX(i * 3).translate(x, 0.019 + 0.01 * (1 - (x * x) / 0.01) * rand(i, 6), z), i % 3 ? fill : 0xfff3d8]); }
  return still(u, l, 'tray', { glow: 0.22, roughness: 0.45 });
}
export const eggDish = (u) => still(u, [
  [lathe([[0.001, 0], [0.085, 0], [0.112, 0.022], [0.118, 0.042], [0.11, 0.043], [0.103, 0.028], [0.08, 0.012], [0.001, 0.012]]), 0x46618c],
  [new THREE.TorusGeometry(0.114, 0.004, 8, 48).rotateX(Math.PI / 2).translate(0, 0.043, 0), 0xe8e4da],
  [lathe([[0.001, 0.03], [0.102, 0.029], [0.09, 0.016], [0.001, 0.016]]), 0xf2b21c], [ball(0.024, 0.04, 0.028, 0.02, 1.2, 0.4, 1), 0xf58a12], [ball(0.012, -0.05, 0.03, -0.02, 2, 0.2, 1), 0xfff0b0],
], 'egg-dish', { glow: 0.22, roughness: 0.25 });
export function pot(u) {
  const shell = still(u, [[lathe([[0.001, 0], [0.12, 0], [0.152, 0.022], [0.163, 0.075], [0.172, 0.08], [0.165, 0.088], [0.152, 0.082], [0.146, 0.05], [0.001, 0.045]]), 0x232326],
    ...[-1, 1].map((s) => [tube([[s * 0.158, 0.068, -0.045], [s * 0.202, 0.072, -0.03], [s * 0.205, 0.072, 0.03], [s * 0.158, 0.068, 0.045]], 0.01), 0x1c1c1f])], 'pot', { glow: 0.12, roughness: 0.3 });
  const oil = still(u, [[lathe([[0.001, 0.069], [0.15, 0.069]]), 0xd9911a], [new THREE.TorusGeometry(0.146, 0.004, 6, 48).rotateX(Math.PI / 2).translate(0, 0.07, 0), 0xf3c858]], 'oil', { glow: 0.35, roughness: 0.12 });
  return [shell, oil];
}
export function board(u) {
  const s = new THREE.Shape(), x = 0.34, y = 0.11, r = 0.035;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const l = [[G.slab(s, 0.026, 0.006).rotateX(Math.PI / 2).translate(0, 0.026, 0), 0xc99a62]];
  for (let i = 0; i < 9; i++) l.push([tube([[-0.31 + 0.02 * rand(i, 1), 0.0262, -0.09 + i * 0.022], [0, 0.0262, -0.09 + i * 0.022 + 0.008 * rand(i, 2)], [0.31 - 0.03 * rand(i, 3), 0.0262, -0.09 + i * 0.022]], 0.0009), 0xa97a45]);
  return still(u, l, 'board', { glow: 0.18, roughness: 0.6 });
}
export const plate = (u) => still(u, [[lathe([[0.001, 0], [0.1, 0], [0.15, 0.018], [0.145, 0.025], [0.1, 0.01], [0.001, 0.01]]), 0x35527a], [new THREE.TorusGeometry(0.147, 0.003, 6, 48).rotateX(Math.PI / 2).translate(0, 0.022, 0), 0xe9e2d0]], 'plate', { glow: 0.2, roughness: 0.25 });
// a kitchen knife: the edge along the bottom of the blade (y = 0), blade toward -z, handle toward +z
export function knife(u) {
  const s = new THREE.Shape(); s.moveTo(-0.17, 0.028); s.quadraticCurveTo(-0.13, 0, -0.08, 0); s.lineTo(0.03, 0); s.lineTo(0.03, 0.058); s.quadraticCurveTo(-0.11, 0.064, -0.17, 0.028);
  return still(u, [[G.slab(s, 0.005, 0.0015).rotateY(-Math.PI / 2), 0xd5dde4], [tube([[0, 0.043, 0.03], [0, 0.042, 0.085], [0, 0.038, 0.135]], 0.016), 0x4a2c1a],
    [ball(0.017, 0, 0.043, 0.034, 0.9, 1.1, 0.5), 0xb8c0c8], [ball(0.004, 0.016, 0.042, 0.065), 0xd8c070], [ball(0.004, 0.016, 0.041, 0.105), 0xd8c070]], 'knife', { glow: 0.3, roughness: 0.2 });
}
export function greens(u) {
  const l = [[ball(0.055, 0, 0.012, 0, 1.25, 0.7, 0.9), 0xb9d27e]];
  for (let i = 0; i < 130; i++) {
    const a = rand(i, 1) * 6.283, q = Math.sqrt(rand(i, 2)), x = Math.cos(a) * q * 0.07, z = Math.sin(a) * q * 0.05, y = 0.008 + 0.068 * (1 - q * q) * (0.5 + 0.5 * rand(i, 3)), b = rand(i, 4) * 3.14;
    l.push([new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x - Math.cos(b) * 0.024, y - 0.008, z - Math.sin(b) * 0.018), new THREE.Vector3(x, y + 0.022, z), new THREE.Vector3(x + Math.cos(b) * 0.024, y - 0.004, z + Math.sin(b) * 0.018)), 6, 0.0022, 4), [0xd9eaa0, 0xc2dc86, 0xeef5cc][i % 3]]);
  }
  const wedge = (r, c, y) => [new THREE.SphereGeometry(r, 20, 12, 0, Math.PI, 0, Math.PI).rotateX(Math.PI / 2).scale(1.35, 0.9, 1).translate(0.112, y, 0.035), c];
  l.push(wedge(0.038, 0xf4cf22, 0.04), [ball(0.034, 0.112, 0.041, 0.035, 1.3, 0.08, 0.95), 0xfbe98a]);
  for (let i = -2; i <= 2; i++) l.push([tube([[0.112, 0.045, 0.037], [0.112 + 0.04 * Math.sin(i * 0.55), 0.045, 0.035 - 0.026 * Math.cos(i * 0.55)]], 0.0012), 0xfffbe0]);
  return still(u, l, 'cabbage', { glow: 0.25 });
}
// the butcher's round sign: a wooden board with a friendly pink pig, side view
export function pigSign(u) {
  const disc = (r, d) => new THREE.CylinderGeometry(r, r, d, 56).rotateX(Math.PI / 2), PINK = 0xf49ab0, DEEP = 0xd96e8a;
  const l = [[disc(0.215, 0.028), 0x7a4a26], [new THREE.TorusGeometry(0.205, 0.015, 12, 64).translate(0, 0, 0.014), 0x56321a], [disc(0.188, 0.006).translate(0, 0, 0.015), 0xf1dfb8]];
  const dot = (r, x, y, sx, sy, c, z = 0.022) => l.push([new THREE.SphereGeometry(r, 26, 16).scale(sx, sy, 0.14).translate(x, y, z), c]);
  for (const [x, c] of [[-0.075, DEEP], [0.045, DEEP], [-0.035, PINK], [0.085, PINK]]) l.push([new THREE.CapsuleGeometry(0.019, 0.05, 6, 12).scale(1, 1, 0.3).translate(x, -0.085, c === PINK ? 0.026 : 0.019), c]);
  dot(0.1, 0.022, -0.008, 1.2, 0.82, PINK); dot(0.064, -0.083, 0.022, 1, 1, PINK, 0.028);
  dot(0.031, -0.142, 0.004, 0.85, 1, DEEP, 0.036); for (const s of [-1, 1]) dot(0.006, -0.146 + s * 0.008, 0.004, 0.8, 1.5, 0x8a3450, 0.042);
  const ear = new THREE.Shape(); ear.moveTo(-0.028, 0); ear.quadraticCurveTo(-0.028, 0.045, 0.004, 0.066); ear.quadraticCurveTo(0.028, 0.035, 0.024, 0);
  l.push([G.slab(ear, 0.006, 0.003).translate(-0.066, 0.066, 0.032), DEEP]);
  dot(0.0085, -0.102, 0.038, 1, 1.15, 0x2a1a18, 0.04); dot(0.003, -0.104, 0.041, 1, 1, 0xffffff, 0.043); dot(0.015, -0.082, 0.006, 1.2, 0.8, 0xf2708c, 0.038);
  l.push([tube([[-0.134, -0.024, 0.038], [-0.115, -0.033, 0.04], [-0.094, -0.027, 0.038]], 0.0032), 0x8a3450]);
  l.push([tube([[0.135, 0.01, 0.024], [0.158, 0.026, 0.024], [0.163, 0.048, 0.024], [0.148, 0.053, 0.024], [0.143, 0.038, 0.024], [0.158, 0.033, 0.024], [0.17, 0.044, 0.024]], 0.006), DEEP]);
  for (const s of [-1, 1]) l.push([tube([[s * 0.11, 0.185, 0], [0, 0.29, 0]], 0.005), 0x8c7450]);
  l.push([ball(0.015, 0, 0.29, 0.004), 0x3a3a3e]);
  return still(u, l, 'pig-sign', { glow: 0.3 });
}
