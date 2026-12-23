// Shared by the three question-word scenes (いくら いつ どなた): moving a toy person's hands through world points and
// keyframes. Below that, the pastry shop of いくら: glass-case counter, cake on a silver stand, coins, tray, purse, wall.
import * as THREE from 'three';
import { still, ball, ring, lathe, tube, pillow } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

const Y = new THREE.Vector3(0, 1, 0);
export const ease = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
// keys [[second, value], ...] (numbers or [x, y, z]); eased between neighbours, held outside them
export function keys(v, list) {
  let i = 0; while (i < list.length - 1 && v > list[i + 1][0]) i++;
  const [t0, a] = list[i], [t1, b] = list[Math.min(i + 1, list.length - 1)];
  const k = t1 > t0 ? ease((v - t0) / (t1 - t0)) : 0;
  return Array.isArray(a) ? a.map((x, j) => x + (b[j] - x) * k) : a + (b - a) * k;
}
// put the palm of `side` at a point of the scene group (t.group only turns about y), blended by k
export function reachTo(t, side, p, k = 1) {
  const q = new THREE.Vector3().copy(p).sub(t.group.position).applyAxisAngle(Y, -t.group.rotation.y).divideScalar(t.group.scale.x);
  t.arm(side, q, k);
}
export const handAt = (t, side) => t.handPos(side).multiplyScalar(t.group.scale.x).applyAxisAngle(Y, t.group.rotation.y).add(t.group.position);
export const blinks = (t, v, times) => t.blink(times.reduce((m, a) => Math.max(m, v > a && v < a + 0.2 ? Math.sin(((v - a) / 0.2) * Math.PI) : 0), 0));

// ---- the pastry shop ----
const std = (color, roughness = 0.5, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive: color, emissiveIntensity: 0.16, ...extra });

export function counter(u, w, d, h) {   // middle at x = 0, z = 0, standing on y = 0
  const g = new THREE.Group(); g.name = 'counter';
  g.add(solid(u, mat.wood(u, 0x7a3f22, { along: 'x' }), 'counter-wood',
    rbox(w, 0.06, d, 0.012).translate(0, 0.03, 0), rbox(w, 0.04, d, 0.008).translate(0, h - 0.055, 0),
    rbox(0.035, h, d, 0.01).translate(-w / 2 + 0.018, h / 2, 0), rbox(0.035, h, d, 0.01).translate(w / 2 - 0.018, h / 2, 0),
    rbox(w, h - 0.06, 0.02, 0.006).translate(0, h / 2, -d / 2 + 0.012)));
  g.add(solid(u, mat.china(0xf3ece2), 'counter-marble', rbox(w + 0.04, 0.032, d + 0.035, 0.012).translate(0, h - 0.016, 0)));
  g.add(solid(u, std(0xd2a04a, 0.35, 0.5), 'counter-brass',
    rbox(w - 0.05, 0.007, 0.008, 0.003).translate(0, 0.064, d / 2), rbox(w - 0.05, 0.007, 0.008, 0.003).translate(0, h - 0.078, d / 2),
    rbox(w - 0.07, 0.006, d - 0.04, 0.002).translate(0, 0.17, 0), rbox(0.008, h - 0.13, 0.008, 0.003).translate(0, h / 2 - 0.005, d / 2)));
  const inside = [];
  const bun = [0xe2a45a, 0xf0a7b4, 0x9fc58c, 0x8a5332, 0xf2d27a, 0xd98a9a, 0xc57f3c];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 7; i++) {
    const x = -w / 2 + 0.09 + i * (w - 0.18) / 6, y = row ? 0.195 : 0.082, c = bun[(i * 3 + row * 2) % 7];
    inside.push([ball(0.036, x, y, 0.03, 1, 0.55, 1), c], [ball(0.026, x, y + 0.022, 0.03, 1, 0.55, 1), (i + row) % 2 ? 0xfdf3e4 : c], [ball(0.008, x, y + 0.038, 0.03), 0xc9243a]);
  }
  g.add(still(u, inside, 'counter-pastries', { glow: 0.45 }));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry((w - 0.05) * u, (h - 0.14) * u), new THREE.MeshStandardMaterial({ color: 0xdcefff, transparent: true, opacity: 0.13, roughness: 0.1, depthWrite: false }));
  glass.name = 'counter-glass'; glass.position.set(0, (h / 2 - 0.005) * u, (d / 2 + 0.002) * u); g.add(glass);
  return g;
}

export function cake(u) {   // silver stand from y = 0; the sponge's foot at y 0.062
  const g = new THREE.Group(); g.name = 'cake';
  g.add(solid(u, std(0xc9ccd6, 0.25, 0.55), 'cake-stand', lathe([[0, 0], [0.07, 0], [0.07, 0.008], [0.022, 0.018], [0.016, 0.04], [0.04, 0.052], [0.152, 0.054], [0.156, 0.064], [0.146, 0.064], [0, 0.062]], 1, 48)));
  const list = [[lathe([[0, 0.062], [0.12, 0.062], [0.124, 0.07], [0.124, 0.162], [0.116, 0.174], [0, 0.176]], 1, 48), 0xf7c6cc],
    [ring(0.124, 0.006, 0, 0.114, 0), 0xfff4ea], [ring(0.121, 0.009, 0, 0.07, 0), 0xfff4ea],
    [lathe([[0, 0.17], [0.121, 0.17], [0.121, 0.178], [0.112, 0.185], [0, 0.187]], 1, 48), 0x5a2c1c]];
  for (let i = 0; i < 18; i++) {   // chocolate running over the edge
    const a = (i / 18) * Math.PI * 2, len = 0.012 + 0.028 * ((i * 7) % 5) / 4;
    list.push([new THREE.CapsuleGeometry(0.0085, len, 4, 8).translate(Math.sin(a) * 0.12, 0.172 - len / 2, Math.cos(a) * 0.12), 0x5a2c1c]);
  }
  for (let i = 0; i < 10; i++) {   // piped cream and a berry on each
    const a = (i / 10) * Math.PI * 2 + 0.3, x = Math.sin(a) * 0.087, z = Math.cos(a) * 0.087;
    list.push([ball(0.021, x, 0.19, z, 1, 0.7, 1), 0xfff6ee], [ball(0.012, x, 0.205, z), 0xfff6ee]);
    if (i % 2) list.push([ball(0.014, x, 0.222, z), 0x3a3f8c]);
    else list.push([lathe([[0, 0], [0.01, 0.006], [0.02, 0.026], [0.014, 0.036], [0, 0.038]], 1, 18).translate(x, 0.208, z), 0xd61f34], [ball(0.012, x, 0.246, z, 1, 0.25, 1), 0x3f8a3a]);
  }
  list.push([lathe([[0, 0], [0.018, 0.012], [0.038, 0.05], [0.027, 0.068], [0, 0.072]], 1, 28).translate(0, 0.186, 0), 0xe0243a], [ball(0.024, 0, 0.259, 0, 1, 0.22, 1), 0x3f8a3a], [ball(0.005, 0, 0.27, 0, 1, 2.4, 1), 0x3f8a3a]);
  g.add(still(u, list, 'cake-body', { glow: 0.32, roughness: 0.45 }));
  return g;
}

export const COIN = { r: 0.05, h: 0.022 };
export function coinGeo() {   // middle at the origin, lying flat, no figures: a rim and a ringed boss
  const r = COIN.r, h = COIN.h / 2;
  return lathe([[0, -h * 0.75], [r * 0.72, -h * 0.75], [r * 0.8, -h], [r * 0.96, -h], [r, -h * 0.6], [r, h * 0.6], [r * 0.96, h], [r * 0.8, h], [r * 0.72, h * 0.62], [r * 0.34, h * 0.62], [r * 0.28, h], [0, h]], 1, 28);
}
export const coinMat = () => std(0xf1b93c, 0.3, 0.55, { emissiveIntensity: 0.28 });

export function tray(u) {
  return solid(u, std(0xa87a30, 0.35, 0.55), 'tray', lathe([[0, 0], [0.09, 0], [0.108, 0.01], [0.111, 0.016], [0.103, 0.016], [0.088, 0.008], [0, 0.008]], 1, 40));
}
export function purse(u) {   // middle of the pouch at the origin, mouth up
  return still(u, [[lathe([[0, -0.042], [0.032, -0.04], [0.048, -0.018], [0.044, 0.008], [0.026, 0.028], [0.03, 0.04], [0, 0.038]], 0.66, 28), 0x2f6f6a],
    [ring(0.027, 0.006, 0, 0.031, 0, 0.66), 0xe0b450], [ball(0.008, -0.008, 0.045, 0), 0xe0b450], [ball(0.008, 0.008, 0.045, 0), 0xe0b450]], 'purse');
}

export function apron(u) {   // for the torso of an adult (y from the hips, chest front at z 0.083)
  const cloth = 0xf7f1e6;
  return still(u, [[pillow(0.12, 0.2, 0.022, 0.25).translate(0, 0.075, 0.079), cloth],
    [tube([[-0.052, 0.17, 0.088], [-0.048, 0.238, 0.06], [-0.03, 0.262, 0.012]], 0.007), cloth], [tube([[0.052, 0.17, 0.088], [0.048, 0.238, 0.06], [0.03, 0.262, 0.012]], 0.007), cloth],
    [tube([[-0.04, 0.083, 0.092], [0, 0.08, 0.094], [0.04, 0.083, 0.092]], 0.004), 0xc9a27a]], 'apron');
}
export function toque(u, t) {   // the baker's white hat, on the head
  const top = t.dims.headY / u + t.dims.headR / u * 0.62;
  const list = [[lathe([[0.088, 0], [0.09, 0.05], [0, 0.052]]), 0xfdf9f2]];
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; list.push([ball(0.052, Math.sin(a) * 0.055, 0.075, Math.cos(a) * 0.055), 0xfdf9f2]); }
  list.push([ball(0.066, 0, 0.092, 0, 1, 0.8, 1), 0xfdf9f2]);
  const m = still(u, list, 'toque'); m.position.set(0, top * u, -0.006 * u); m.rotation.x = -0.1; t.head.add(m);
}

export function shopWall(u, w, h) {   // back wall, its left edge at x = 0
  const g = new THREE.Group(); g.name = 'wall';
  g.add(solid(u, mat.plaster(u, 0x2f6a68), 'wall-plaster', rbox(w, h, 0.03, 0.012).translate(w / 2, h / 2, 0)));
  const wood = [rbox(w, 0.3, 0.025, 0.008).translate(w / 2, 0.15, 0.018), rbox(w, 0.025, 0.045, 0.008).translate(w / 2, 0.31, 0.025),
    rbox(0.42, 0.022, 0.085, 0.006).translate(w - 0.27, 0.71, 0.04), rbox(0.42, 0.022, 0.085, 0.006).translate(w - 0.27, 0.87, 0.04)];
  g.add(solid(u, mat.wood(u, 0x8b5530, { along: 'x' }), 'wall-wood', ...wood));
  const goods = [];
  for (let i = 0; i < 4; i++) {
    const x = w - 0.43 + i * 0.105;
    goods.push([ball(0.042, x, 0.75, 0.05, 1.05, 0.72, 0.8), i % 2 ? 0xc98a46 : 0xdba25a], [ball(0.012, x, 0.778, 0.07, 2.2, 0.5, 0.8), 0xefcf92]);
    goods.push([lathe([[0, 0], [0.033, 0], [0.035, 0.06], [0.025, 0.072], [0, 0.072]]).translate(x, 0.881, 0.05), [0xe58a4a, 0xf0d9a0, 0xc7506a, 0x9cc07a][i]], [ball(0.028, x, 0.956, 0.05, 1, 0.45, 1), 0xf4e6c8]);
  }
  for (let i = 0; i < 9; i++) {   // a striped valance along the top
    const x = (i + 0.5) * (w / 9);
    goods.push([pillow(w / 9 + 0.002, 0.075, 0.03, 0.2).translate(x, h - 0.03, 0.04), i % 2 ? 0xf7ecd8 : 0xc4463e], [ball(w / 18, x, h - 0.067, 0.04, 1, 0.5, 0.25), i % 2 ? 0xf7ecd8 : 0xc4463e]);
  }
  g.add(still(u, goods, 'wall-goods', { glow: 0.3 }));
  return g;
}
export function pendant(u, drop) {   // hangs from y = 0; the bulb at -drop
  return still(u, [[new THREE.CylinderGeometry(0.004, 0.004, drop, 8).translate(0, -drop / 2, 0), 0x2a2220],
    [lathe([[0.075, 0], [0.07, 0.028], [0.038, 0.056], [0.012, 0.064], [0, 0.066]]).translate(0, -drop - 0.03, 0), 0xc4463e],
    [ball(0.024, 0, -drop - 0.035, 0), 0xfff0c0]], 'pendant', { glow: 0.5 });
}
