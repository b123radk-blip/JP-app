// Props of q-snow-this-morning: the bedroom wall with its window, the shutters, the snowy garden, the blanket and the mug.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, tube, lathe, ring } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { rand } from './timeline.js';

export const WIN = { x0: 0.47, x1: 1.2, y0: 0.2, y1: 1.02, z: -0.09 };
const SNOW = 0xf3f4ff, SHADE = 0xaab8ea, WOOD = 0x6b4a36, BARK = 0x4a3540;

// wall around the opening (positions are plan units; place the group at L(0,0,0))
export function wall(u) {
  const g = new THREE.Group(), { x0, x1, y0, y1, z } = WIN, plaster = mat.plaster(u, 0x6f7694);
  const slab = (ax, bx, ay, by) => rbox(bx - ax, by - ay, 0.04, 0.006).translate((ax + bx) / 2, (ay + by) / 2, z - 0.02);
  g.add(solid(u, plaster, 'wall', slab(0.13, x0, 0, 1.17), slab(x1, 1.48, 0, 1.17), slab(x0 - 0.002, x1 + 0.002, 0, y0), slab(x0 - 0.002, x1 + 0.002, y1, 1.17)));
  const wood = mat.wood(u, 0x7a5540, { along: 'x' });
  const bar = (w, h, d, x, y, zz) => rbox(w, h, d, 0.008).translate(x, y, zz);
  const w = x1 - x0, h = y1 - y0, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  g.add(solid(u, wood, 'frame', bar(w + 0.06, 0.03, 0.06, mx, y1 + 0.012, z - 0.012), bar(w + 0.1, 0.035, 0.1, mx, y0 - 0.014, z + 0.01),
    bar(0.028, h, 0.06, x0 - 0.008, my, z - 0.012), bar(0.028, h, 0.06, x1 + 0.008, my, z - 0.012), bar(1.36, 0.035, 0.015, 0.805, 0.02, z + 0.006)));
  return { group: g, plaster };
}

// one shutter leaf, hinge at its origin, reaching toward dir (+1 / -1) in x
export function shutter(u, dir) {
  const g = new THREE.Group(), { x0, x1, y0, y1 } = WIN, w = (x1 - x0) / 2 - 0.004, h = y1 - y0 - 0.004, list = [];
  const c = 0x8a5f43, d = 0x74503a;
  for (const x of [0.018, w - 0.018]) list.push([rbox(0.036, h, 0.026, 0.006).translate(dir * x, h / 2, 0), c]);
  for (const y of [0.025, h / 2, h - 0.025]) list.push([rbox(w, 0.046, 0.024, 0.006).translate(dir * w / 2, y, 0), c]);
  for (let i = 0; i < 16; i++) { const y = 0.068 + i * (h - 0.136) / 15; list.push([new THREE.BoxGeometry(w - 0.06, 0.044, 0.008).rotateX(0.45).translate(dir * w / 2, y, 0), i % 2 ? d : 0x7d573e]); }
  list.push([G.sphere(0.013, dir * (w - 0.02), h * 0.47, 0.022), 0xc9a45c]);
  g.add(still(u, list, 'shutter', { glow: 0.12 }));
  return g;
}

// the ground outside: height at (x, z), leaning up toward the back so that its snow shows
export const gy = (x, z) => 0.14 + (-0.12 - z) / 0.28 * 0.5 + 0.012 * Math.sin(x * 17 + z * 9) + 0.008 * Math.sin(x * 7 - z * 31);

export function garden(u) {
  const g = new THREE.Group();
  const plane = (w, h, nx, ny, fn, name) => {
    const geo = new THREE.PlaneGeometry(1, 1, nx, ny), p = geo.attributes.position, col = [], c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const [x, y, z] = fn(p.getX(i) + 0.5, p.getY(i) + 0.5, c); p.setXYZ(i, x * u, y * u, z * u); col.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true })); m.name = name; g.add(m); return m;
  };
  const blue = new THREE.Color(0x9fb0ea), white = new THREE.Color(0xeef1ff), pink = new THREE.Color(0xffd6c8), gold = new THREE.Color(0xffe2a8);
  const snow = plane(1, 1, 48, 24, (s, t, c) => {
    const x = 0.3 + s * 1.15, z = -0.115 - t * 0.265;
    const sun = Math.max(0, 1 - Math.hypot((x - 0.98) * 1.4 + t * 0.1, (t - 0.85) * 0.55) * 1.9);
    const swell = 0.5 + 0.5 * Math.sin(x * 17 + z * 9 + 1.3);
    c.copy(blue).lerp(white, 0.35 + 0.65 * swell).lerp(pink, sun * 0.9).lerp(gold, Math.max(0, sun - 0.45) * 1.3);
    return [x, gy(x, z), z];
  }, 'snow');
  const sky = plane(1, 1, 2, 24, (s, t, c) => {
    const y = 0.55 + t * 0.65;
    c.set(0xffc9a0).lerp(new THREE.Color(0xf0a8c0), Math.min(1, t * 2.6)).lerp(new THREE.Color(0x7f9ede), Math.max(0, Math.min(1, (t - 0.25) * 1.8)));
    return [0.33 + s * 1.12, y, -0.405];
  }, 'sky');

  // fence: pickets with snow caps along the back
  const f = [];
  for (let i = 0; i < 19; i++) {
    const x = 0.42 + i * 0.05, z = -0.36, y = gy(x, z) - 0.005;
    f.push([pillow(0.02, 0.1, 0.014, 0.35).translate(x, y + 0.05, z), WOOD], [new THREE.SphereGeometry(0.016, 12, 8).scale(1, 0.75, 1).translate(x, y + 0.104, z), SNOW]);
  }
  for (const h of [0.035, 0.078]) for (let i = 0; i < 6; i++) { const a = 0.42 + i * 0.15, b = a + 0.15; f.push([tube([[a, gy(a, -0.368) + h, -0.368], [b, gy(b, -0.368) + h, -0.368]], 0.006), WOOD], [tube([[a, gy(a, -0.362) + h + 0.008, -0.362], [b, gy(b, -0.362) + h + 0.008, -0.362]], 0.005), SNOW]); }
  g.add(still(u, f, 'fence', { glow: 0.35 }));

  // bare trees with snow lying on the limbs
  const t = [];
  const limb = (pts, r) => { t.push([tube(pts, r), BARK], [tube(pts.map(([x, y, z]) => [x, y + r * 0.95, z + r * 0.4]), r * 0.75), SNOW]); };
  for (const [x, z, k] of [[1.17, -0.34, 1], [0.54, -0.31, 0.75]]) {
    const y = gy(x, z) - 0.01, P = (a, b) => [x + a * k, y + b * k, z];
    t.push([tube([P(0, 0), P(0.008, 0.13), P(-0.004, 0.25)], 0.02 * k), BARK]);
    limb([P(0, 0.13), P(-0.07, 0.19), P(-0.14, 0.2)], 0.01 * k);
    limb([P(0.005, 0.17), P(0.07, 0.25), P(0.12, 0.26)], 0.009 * k);
    limb([P(-0.004, 0.24), P(-0.05, 0.32), P(-0.1, 0.34)], 0.008 * k);
    limb([P(-0.004, 0.25), P(0.04, 0.34), P(0.05, 0.4)], 0.007 * k);
    t.push([ball(0.05 * k, x, y + 0.006, z + 0.01, 1.3, 0.35, 1), SNOW]);
  }
  // bench with a thick cushion of snow
  { const x = 0.72, z = -0.27, y = gy(x, z);
    for (const s of [-1, 1]) t.push([pillow(0.016, 0.075, 0.05, 0.3).translate(x + s * 0.07, y + 0.035, z), WOOD], [pillow(0.014, 0.11, 0.014, 0.3).translate(x + s * 0.07, y + 0.1, z - 0.028), WOOD]);
    t.push([pillow(0.18, 0.016, 0.065, 0.3).translate(x, y + 0.07, z), WOOD], [pillow(0.18, 0.035, 0.014, 0.3).translate(x, y + 0.135, z - 0.03), WOOD],
      [pillow(0.172, 0.034, 0.064, 0.8).translate(x, y + 0.092, z), SNOW], [pillow(0.18, 0.022, 0.026, 0.9).translate(x, y + 0.163, z - 0.03), SNOW]); }
  // bird house on a post, a round cap of snow on its roof
  { const x = 1.13, z = -0.22, y = gy(x, z);
    t.push([tube([[x, y - 0.02, z], [x, y + 0.14, z]], 0.012), WOOD], [pillow(0.085, 0.08, 0.07, 0.3).translate(x, y + 0.17, z), 0xb0664a],
      [G.sphere(0.016, x, y + 0.178, z + 0.033, 1, 1, 0.4), 0x231a22], [tube([[x, y + 0.152, z + 0.035], [x, y + 0.152, z + 0.056]], 0.005), WOOD]);
    for (const s of [-1, 1]) t.push([pillow(0.078, 0.014, 0.09, 0.3).rotateZ(-s * 0.65).translate(x + s * 0.028, y + 0.226, z), 0x6a3c34]);
    t.push([ball(0.058, x, y + 0.245, z, 1.05, 0.62, 0.9), SNOW], [ball(0.05, x, y, z + 0.01, 1.2, 0.4, 1), SNOW]); }
  // soft mounds
  for (let i = 0; i < 7; i++) { const x = [0.45, 0.6, 1.22, 1.3, 0.82, 1.12, 0.5][i], z = [-0.17, -0.34, -0.26, -0.16, -0.36, -0.36, -0.24][i]; t.push([ball(0.04 + 0.02 * rand(i, 1), x, gy(x, z) - 0.012, z, 1.6, 0.6, 1), i % 2 ? SNOW : 0xdfe5ff]); }
  g.add(still(u, t, 'garden', { glow: 0.42 }));

  // one fresh track of small fox feet, from below the window out to the fence
  const tr = [], dot = (r, x, y, z) => new THREE.SphereGeometry(r, 10, 6).scale(1, 1, 0.3).translate(x, y, z);
  for (let i = 0; i < 13; i++) {
    const k = i / 12, z = -0.14 - k * 0.2, x = 1.0 - 0.12 * k + 0.035 * Math.sin(k * 5) + (i % 2 ? 0.017 : -0.017), y = gy(x, z) + 0.009, r = 0.019 - 0.006 * k;
    const print = [dot(r, 0, 0, 0)];
    for (const [a, b] of [[-0.95, 1.3], [0, 1.7], [0.95, 1.3]]) print.push(dot(r * 0.48, a * r, b * r, 0));
    for (const p of print) tr.push([p.rotateX(-0.55).translate(x, y, z + 0.005), 0x34468f]);
  }
  g.add(still(u, tr, 'track', { glow: 0.3 }));
  const sun = still(u, [[G.sphere(0.052, 0, 0, 0, 1, 1, 0.15), 0xfff0b8]], 'sun', { glow: 1 });
  g.add(sun);
  return { group: g, sun };
}

export function mug(u) {
  const g = new THREE.Group();
  g.add(still(u, [[lathe([[0, -0.036], [0.026, -0.036], [0.031, -0.025], [0.032, 0.036], [0.027, 0.036], [0.026, -0.02], [0, -0.02]]), 0xc85a48],
    [G.torus(0.019, 0.0065, Math.PI * 2, -0.038, 0.002, 0), 0xc85a48], [ring(0.022, 0.006, 0, 0.022, 0), 0x6a3420]], 'mug', { glow: 0.3 }));
  return g;
}

// a blanket round the shoulders, open at the front (+z); origin at the neck
export function blanket(u) {
  const pts = [[0.055, 0.012], [0.11, -0.025], [0.148, -0.085], [0.158, -0.17], [0.168, -0.27], [0.18, -0.33]].map(([r, y]) => new THREE.Vector2(r * u, y * u));
  const geo = new THREE.LatheGeometry(pts, 48, 0.75, Math.PI * 2 - 1.5), p = geo.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), fold = 1 + 0.05 * Math.sin(a * 11) * Math.min(1, -y / (0.2 * u));
    p.setXYZ(i, x * fold, y, z * fold * 0.72);
    const j = i % pts.length; c.set(j === 4 ? 0xf0e0c8 : 0x3f8a86); col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, emissive: 0x142a2a })); m.name = 'blanket';
  return m;
}

export function bed(u) {
  return still(u, [[pillow(0.34, 0.09, 0.2, 0.25).translate(0, 0.045, 0), 0x5a3c30], [pillow(0.33, 0.07, 0.2, 0.6).translate(0, 0.115, 0), 0xdfe2ee],
    [pillow(0.24, 0.07, 0.215, 0.8).rotateZ(0.06).translate(-0.05, 0.145, 0.005), 0x6876a8], [pillow(0.2, 0.05, 0.19, 0.9).rotateZ(-0.12).translate(-0.02, 0.178, 0.01), 0x7585b8],
    [pillow(0.11, 0.06, 0.16, 0.9).rotateZ(0.2).translate(0.11, 0.17, -0.005), 0xf4f2f6], [pillow(0.03, 0.22, 0.21, 0.3).translate(0.175, 0.11, 0), 0x5a3c30]], 'bed', { glow: 0.14 });
}
