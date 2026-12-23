// それでは: the Japanese room: straw mats, the plaster wall with a painted scroll, the low table and cushions, the paper
// sliding doors with the evening behind them, and the shadow that shows on the paper.
import * as THREE from 'three';
import { still, lathe, pillow } from './toy-people-kit.js';
import { floorY, box, stick, orb, prop, floor, jitter } from './q-come-on-parts.js';

export const DOOR = { x0: 1.0, mid: 1.22, x1: 1.44, z: -0.31, h: 0.98 };
const WOOD = 0x5a3a22, DARK = 0x3a2416;

export function washitsu(u, L) {
  const g = new THREE.Group(); g.name = 'room';
  const { x0, x1, z, h } = DOOR, b = floorY(z), a = Math.atan(0.16);
  const list = [...floor(0.18, 1.46, -0.34, 0xb7ad6c, 0xb7ad6c)];
  const band = (x, zc, w, d) => list.push([new THREE.BoxGeometry(w, 0.004, d).rotateX(a).translate(x, floorY(zc) + 0.0015, zc), 0x34442f]);
  for (const x of [0.22, 0.79, 1.36]) band(x, -0.02, 0.022, 0.64);
  band(0.79, -0.15, 1.16, 0.016); band(0.79, 0.285, 1.16, 0.022);
  const W = z - 0.035, wall = 0xc9a878;
  list.push(box(x0 - 0.2, 1.1, 0.04, (0.2 + x0) / 2, b + 0.55, W, wall), box(x1 - x0 + 0.04, 0.12, 0.04, (x0 + x1) / 2, b + h + 0.07, W, wall),
    box(0.04, 1.11, 0.06, x0 - 0.012, b + 0.555, z - 0.012, WOOD), box(0.035, 1.11, 0.06, x1 + 0.012, b + 0.555, z - 0.012, WOOD),
    box(x1 - 0.2, 0.035, 0.06, (0.2 + x1) / 2, b + h + 0.015, z - 0.012, WOOD), box(x1 - x0, 0.015, 0.07, (x0 + x1) / 2, b + 0.004, z - 0.012, DARK));
  // the hanging scroll: a mountain under a red sun
  const sx = 0.6, S = W + 0.026;
  list.push(box(0.23, 0.5, 0.008, sx, b + 0.66, S, 0x6d3b3f), box(0.18, 0.37, 0.008, sx, b + 0.66, S + 0.004, 0xf0e6cc),
    stick([[sx - 0.135, b + 0.405, S + 0.008], [sx + 0.135, b + 0.405, S + 0.008]], 0.012, DARK), stick([[sx - 0.12, b + 0.915, S], [sx + 0.12, b + 0.915, S]], 0.007, DARK),
    stick([[sx - 0.09, b + 0.915, S], [sx, b + 0.975, S], [sx + 0.09, b + 0.915, S]], 0.003, DARK));
  list.push([new THREE.CircleGeometry(0.03, 30).translate(sx + 0.035, b + 0.76, S + 0.01), 0xc4432e]);
  const hill = new THREE.Shape(); hill.moveTo(-0.085, 0); hill.quadraticCurveTo(-0.025, 0.05, 0, 0.14); hill.quadraticCurveTo(0.025, 0.06, 0.085, 0);
  list.push([new THREE.ShapeGeometry(hill, 12).translate(sx - 0.002, b + 0.55, S + 0.011), 0x445566], [new THREE.CircleGeometry(0.075, 24).scale(1, 0.16, 1).translate(sx, b + 0.55, S + 0.012), 0x9aa8a0]);
  g.add(prop(u, L, list, 'walls', { glow: 0.22 }));
  // outside: the evening corridor and a pine
  const out = [box(x1 - x0, h, 0.02, (x0 + x1) / 2, b + h / 2, -0.52, 0xe8874a, 0.04), box(x1 - x0, 0.3, 0.02, (x0 + x1) / 2, b + 0.15, -0.5, 0x8a4a3a, 0.1),
    stick([[1.05, b + 0.25, -0.49], [1.07, b + 0.5, -0.49], [1.04, b + 0.66, -0.49]], 0.012, 0x3d2a26)];
  for (let i = 0; i < 9; i++) out.push(orb(0.045, 1.06 + jitter(i, 1, 0.045), b + 0.66 + jitter(i, 2, 0.09), -0.49, 0x3f4a38, 1.3, 0.55, 0.3));
  g.add(prop(u, L, out, 'evening', { glow: 0.55, roughness: 1 }));
  return g;
}

// one paper door, its middle at x = 0, feet at y = 0
export function shoji(u, name) {
  const w = DOOR.mid - DOOR.x0, h = DOOR.h, g = new THREE.Group(); g.name = name;
  const frame = [box(0.022, h, 0.026, -w / 2 + 0.011, h / 2, 0, WOOD), box(0.022, h, 0.026, w / 2 - 0.011, h / 2, 0, WOOD),
    box(w, 0.025, 0.026, 0, h - 0.012, 0, WOOD), box(w, 0.2, 0.02, 0, 0.1, 0, 0x7a5230)];
  for (const x of [-w / 6, w / 6]) frame.push(box(0.007, h - 0.2, 0.012, x, 0.2 + (h - 0.2) / 2, 0.004, WOOD));
  for (let i = 0; i < 5; i++) frame.push(box(w, 0.007, 0.012, 0, 0.2 + i * 0.155, 0.004, WOOD));
  g.add(still(u, frame, 'lattice', { glow: 0.25 }), still(u, [[new THREE.PlaneGeometry(w - 0.02, h - 0.22).translate(0, 0.2 + (h - 0.22) / 2, -0.002), 0xf6d49c]], 'paper', { glow: 0.62, roughness: 1 }));
  return g;
}

// the shadow of somebody bowing behind the paper: legs, and an upper body that tips about the hips
export function shadowMan(u) {
  const mat = new THREE.MeshBasicMaterial({ color: 0x4a2418, transparent: true, opacity: 0, depthWrite: false });
  const g = new THREE.Group(), top = new THREE.Group(); g.name = 'paper-shadow';
  const flat = (draw) => { const sh = new THREE.Shape(); draw(sh); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24).scale(u, u, u), mat); g.add(m); return m; };
  flat((q) => { q.moveTo(-0.05, 0.02); q.lineTo(0.06, 0.02); q.quadraticCurveTo(0.055, 0.25, 0.05, 0.36); q.lineTo(-0.045, 0.36); q.quadraticCurveTo(-0.04, 0.2, -0.05, 0.02); });
  // head and back in one outline, hips at the origin
  top.add(flat((q) => {
    q.moveTo(-0.055, -0.01); q.lineTo(0.055, -0.01); q.quadraticCurveTo(0.085, 0.14, 0.06, 0.2); q.lineTo(0.025, 0.23);
    q.bezierCurveTo(0.12, 0.25, 0.11, 0.41, -0.005, 0.41); q.bezierCurveTo(-0.12, 0.41, -0.12, 0.25, -0.03, 0.23);
    q.lineTo(-0.065, 0.2); q.quadraticCurveTo(-0.085, 0.14, -0.055, -0.01);
  }));
  g.add(top); top.position.y = 0.34 * u;
  return { g, top, mat };
}

export function furniture(u, L, guestAt, hostAt, table) {
  const list = [];
  for (const [x, z, c] of [[guestAt.x, guestAt.z, 0x7c2f38], [hostAt.x, hostAt.z, 0x33506a]]) list.push(box(0.2, 0.045, 0.18, x, floorY(z) + 0.022, z, c, 0.5));
  const { x, z, top } = table, b = floorY(z);
  list.push(box(0.25, 0.028, 0.2, x, top - 0.014, z, 0x4a2414, 0.2));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) list.push(box(0.028, top - b, 0.028, x + sx * 0.095, (top + b) / 2 - 0.012, z + sz * 0.07, DARK, 0.3));
  return prop(u, L, list, 'furniture', { glow: 0.28, roughness: 0.55 });
}
export function teacup(u) {
  return still(u, [[lathe([[0.001, 0], [0.022, 0], [0.033, 0.015], [0.035, 0.055], [0.03, 0.055], [0.028, 0.02], [0.001, 0.015]]), 0x9cc4b4]], 'tea-cup', { glow: 0.35, roughness: 0.3 });
}
