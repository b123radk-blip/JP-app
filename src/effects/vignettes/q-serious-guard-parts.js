// Props of 真面目: palace gate, sentry box, pavement, the guard's tall hat and uniform trim, pigeons, nest, butterfly,
// sunglasses and the tourist's camera.
import * as THREE from 'three';
import { still, ball, ring, tube, lathe, pillow, V3 } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

const GOLD = 0xf0bc3c, IRON = 0x23262c, WHITE = 0xf6f4ee, BLUE = 0x2454b8;
const cyl = (r0, r1, h, x, y, z, seg = 16) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
const named = (name, ...m) => { const g = new THREE.Group(); g.name = name; g.add(...m); return g; };
const cone = (r, h, x, y, z, seg = 12) => new THREE.ConeGeometry(r, h, seg).translate(x, y, z);

export function palace(u) {
  const g = new THREE.Group(); g.name = 'palace';
  g.add(solid(u, mat.stone(u, 0xd9c9a4), 'pillars', ...[0.36, 0.99].flatMap((x) => [rbox(0.12, 0.64, 0.1, 0.012).translate(x, 0.32, -0.36), rbox(0.15, 0.045, 0.13, 0.012).translate(x, 0.66, -0.36), rbox(0.14, 0.07, 0.12, 0.012).translate(x, 0.035, -0.36)]),
    rbox(0.46, 0.34, 0.06, 0.012).translate(1.22, 0.17, -0.39), rbox(0.48, 0.035, 0.08, 0.01).translate(1.22, 0.35, -0.39)));
  const iron = [];
  for (let i = 0; i < 10; i++) { const x = 0.446 + i * 0.0508, h = 0.5 + 0.1 * Math.sin(Math.PI * (i + 0.5) / 10); iron.push([cyl(0.008, 0.008, h, x, h / 2, -0.37, 10), IRON], [cone(0.016, 0.05, x, h + 0.022, -0.37), GOLD], [ball(0.012, x, h - 0.004, -0.37), GOLD]); }
  iron.push([rbox(0.52, 0.02, 0.022, 0.007).translate(0.675, 0.09, -0.37), IRON], [rbox(0.52, 0.02, 0.022, 0.007).translate(0.675, 0.44, -0.37), IRON]);
  iron.push([ball(0.036, 0.36, 0.718, -0.36), GOLD], [ball(0.036, 0.99, 0.718, -0.36), GOLD]);
  g.add(still(u, iron, 'gate-iron', { glow: 0.25, roughness: 0.4 }));
  return g;
}

export function pavement(u) {
  const a = [], b = [];
  for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) ((i + j) % 2 ? a : b).push(rbox(0.116, 0.035, 0.108, 0.01, 1).translate(0.28 + i * 0.12 + (j % 2) * 0.03, -0.018, -0.34 + j * 0.113));
  return named('pavement', solid(u, mat.stone(u, 0xb9b2a6), 'cobble-a', ...a), solid(u, mat.stone(u, 0xa39c92), 'cobble-b', ...b));
}

// white and blue sentry box; pivot on the ground, facing +z
export function sentryBox(u) {
  const list = [], w = 0.3, h = 0.72;
  for (let i = 0; i < 6; i++) list.push([rbox(w / 6, h, 0.02, 0.006, 1).translate(-w / 2 + (i + 0.5) * w / 6, h / 2, -0.09), i % 2 ? WHITE : BLUE]);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) list.push([rbox(0.02, h, 0.06, 0.006, 1).translate(s * (w / 2), h / 2, -0.07 + i * 0.06), i % 2 ? WHITE : BLUE]);
  list.push([rbox(w * 0.42, h - 0.14, 0.008, 0.003, 1).translate(0, h / 2 - 0.06, -0.076), 0x1c2b52]);
  list.push([rbox(w + 0.08, 0.04, 0.23, 0.012).translate(0, h + 0.012, -0.02), WHITE], [cone(0.245, 0.17, 0, h + 0.112, -0.02, 4).translate(0, 0, 0), BLUE], [ball(0.026, 0, h + 0.21, -0.02), GOLD]);
  return named('sentry-box', still(u, list, 'sentry-mesh', { glow: 0.28 }));
}

// the very tall fluffy white hat and its chin strap, around the head's middle
export function bearskin(u, R) {
  const list = [], y0 = R * 0.56, H = 0.19, r = R * 0.9;
  list.push([lathe([[0, y0], [r * 0.98, y0], [r * 1.08, y0 + H * 0.45], [r, y0 + H * 0.8], [r * 0.7, y0 + H], [0, y0 + H * 1.05]], 0.95), 0xe9e7e0]);
  for (let i = 0; i < 200; i++) {
    const k = (i * 0.7549) % 1, a = ((i * 0.5698) % 1) * Math.PI * 2;
    const rr = k < 0.45 ? r * (0.98 + 0.1 * k / 0.45) : k < 0.8 ? r * (1.08 - 0.08 * (k - 0.45) / 0.35) : r * Math.cos((k - 0.8) / 0.2 * 1.45);
    list.push([ball(0.019, rr * Math.cos(a), y0 + 0.012 + k * H, rr * Math.sin(a) * 0.95, 1, 1.2, 1, 6), i % 5 ? WHITE : 0xe4e2da]);
  }
  list.push([ring(r * 1.02, 0.011, 0, y0 + 0.006, 0, 0.95), GOLD], [ball(0.022, 0, y0 + 0.055, r * 1.08, 1, 1, 0.5), GOLD]);
  list.push([tube([[-r * 1.04, y0, 0.01], [-R * 0.99, -R * 0.35, R * 0.5], [-R * 0.55, -R * 0.83, R * 0.66], [0, -R * 0.96, R * 0.58], [R * 0.55, -R * 0.83, R * 0.66], [R * 0.99, -R * 0.35, R * 0.5], [r * 1.04, y0, 0.01]], 0.0055, 48), GOLD]);
  return named('bearskin', still(u, list, 'bearskin-mesh', { glow: 0.3, roughness: 0.95 }));
}

// buttons, belt, epaulettes and collar on an adult who stands at the origin
export function trim(u) {
  const list = [[ring(0.087, 0.017, 0, 0.375, 0, 0.82), WHITE], [rbox(0.04, 0.038, 0.014, 0.005).translate(0, 0.375, 0.087), GOLD], [ring(0.056, 0.011, 0, 0.563, 0, 0.85), GOLD]];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) list.push([ball(0.0125, s * 0.032, 0.415 + i * 0.04, 0.094 - i * 0.004, 1, 1, 0.7), GOLD]);
    list.push([ball(0.036, s * 0.096, 0.545, 0, 1.15, 0.4, 1), GOLD]);
  }
  return named('trim', still(u, list, 'trim-mesh', { glow: 0.35, roughness: 0.4 }));
}

// a pigeon that sits: pivot under it, facing +z; wings flap on two pivots
export function pigeon(u, i) {
  const body = still(u, [[ball(0.045, 0, 0.042, 0, 0.9, 0.9, 1.25, 20), 0x8e98ac], [ball(0.029, 0, 0.09, 0.043, 1, 1.05, 1, 18), 0x6d7890], [ball(0.031, 0, 0.066, 0.036, 1, 1, 0.9, 16), 0x5f8a7c], [cone(0.009, 0.026, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.086, 0.079), 0xf0a040],
    [ball(0.008, -0.019, 0.097, 0.061), 0xff8a2a], [ball(0.008, 0.019, 0.097, 0.061), 0xff8a2a], [ball(0.0045, -0.022, 0.098, 0.066), 0x14100e], [ball(0.0045, 0.022, 0.098, 0.066), 0x14100e], [ball(0.022, 0, 0.042, -0.068, 0.85, 0.3, 1.5), 0x565e74]], `pigeon-mesh${i}`);
  const wings = [-1, 1].map((s) => { const w = named(`wing${s}`, still(u, [[ball(0.034, s * 0.01, -0.018, -0.012, 0.28, 0.75, 1.5, 16), 0x666f86], [ball(0.02, s * 0.014, -0.022, -0.045, 0.25, 0.5, 1.4, 10), 0x3c4254]], `wing-mesh${i}${s}`)); w.position.set(s * 0.033 * u, 0.064 * u, 0); return w; });
  return { group: named(`pigeon${i}`, body, ...wings), wings };
}

export function nest(u) {
  return [0, 1, 2].map((k) => named(`nest${k}`, still(u, [...Array(9)].map((_, i) => {
    const a = (i + k / 3) / 9 * Math.PI * 2, r = 0.085 + 0.012 * ((i * 7 + k) % 3), y = 0.004 + k * 0.013;
    return [tube([[Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a + 0.5) * r * 1.08, y + 0.012, Math.sin(a + 0.5) * r * 1.08], [Math.cos(a + 1.05) * r * 0.93, y + 0.004 * (i % 3), Math.sin(a + 1.05) * r * 0.93]], 0.005, 10), [0x8a6434, 0x6e4a24, 0xb08a4c][(i + k) % 3]];
  }), `nest-mesh${k}`)));
}

export function butterfly(u) {
  const wing = (s) => { const w = named(`bfly-wing${s}`, still(u, [[ball(0.03, s * 0.03, 0.017, 0, 1.05, 0.85, 0.12, 20), 0xff8a1e], [ball(0.022, s * 0.024, -0.017, 0, 0.95, 0.85, 0.14, 16), 0xffb22e], [ball(0.008, s * 0.044, 0.025, 0.003, 1, 1, 0.4), 0x2a1a14], [ball(0.006, s * 0.028, -0.022, 0.003, 1, 1, 0.4), 0xfff2d8]], `bfly-mesh${s}`, { glow: 0.5 })); return w; };
  const wings = [wing(-1), wing(1)];
  const body = still(u, [[ball(0.008, 0, 0, 0.002, 0.9, 3, 0.9), 0x2a1a14], [tube([[0, 0.02, 0], [-0.012, 0.047, 0.004]], 0.0022, 4), 0x2a1a14], [tube([[0, 0.02, 0], [0.012, 0.047, 0.004]], 0.0022, 4), 0x2a1a14]], 'bfly-body');
  return { group: named('butterfly', body, ...wings), wings };
}

export function sunglasses(u, R) {
  const list = [];
  for (const s of [-1, 1]) list.push([ball(R * 0.29, s * R * 0.37, 0, 0, 1.08, 0.86, 0.2, 24), 0x14141a], [new THREE.TorusGeometry(R * 0.29, R * 0.045, 8, 32).scale(1.08, 0.86, 1).translate(s * R * 0.37, 0, R * 0.02), 0xe0367a],
    [ball(R * 0.05, s * R * 0.37 - R * 0.1, R * 0.07, R * 0.06, 1.3, 0.7, 0.3), 0xbfd8ff], [tube([[s * R * 0.66, R * 0.06, 0], [s * R * 1.02, R * 0.05, -R * 0.45], [s * R * 1.1, 0, -R]], R * 0.035, 12), 0xe0367a]);
  list.push([tube([[-R * 0.1, R * 0.06, 0.004], [0, R * 0.1, 0.008], [R * 0.1, R * 0.06, 0.004]], R * 0.035, 8), 0xe0367a]);
  return named('sunglasses', still(u, list, 'sunglasses-mesh', { roughness: 0.25 }));
}

export function camera(u) {
  return named('camera', still(u, [[pillow(0.11, 0.072, 0.045, 0.3), 0x2c3038], [rbox(0.036, 0.018, 0.028, 0.005).translate(-0.022, 0.042, 0), 0xc9d2da],
    [cyl(0.027, 0.027, 0.022, 0, 0, 0, 24).rotateX(Math.PI / 2).translate(0.012, 0, 0.03), 0xc9d2da], [ball(0.018, 0.012, 0, 0.042, 1, 1, 0.35), 0x3a6ab8], [ball(0.005, 0.02, 0.008, 0.049), 0xffffff]], 'camera-mesh', { roughness: 0.35 }));
}
