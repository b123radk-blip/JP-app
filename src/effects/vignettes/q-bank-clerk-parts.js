// 勤める: the old bank (open at the front), the stone lion, the counter with its brass grille. Unit space (u = 1).
import * as THREE from 'three';
import { still, ball, ring, lathe, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rbox } from './scene-kit.js';

const box = (w, h, d, x, y, z, e = 0.2) => rbox(w, h, d, Math.min(w, h, d) * e, 1).translate(x, y, z);
const STONE = 0xd9cdb4, DARK = 0xb4a68c, BRASS = 0xd9a640;

export function bank(u) {
  const l = [[box(0.99, 0.8, 0.04, 0.925, 0.4, -0.3), 0xcbb99a], [box(0.92, 0.2, 0.01, 0.925, 0.1, -0.277), 0x8f6a52]];
  // marble panels on the back wall
  for (const x of [0.54, 0.72, 1.13, 1.31]) l.push([box(0.14, 0.5, 0.012, x, 0.48, -0.278), 0xe6dac4]);
  // floor tiles and the step
  for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) l.push([box(0.082, 0.02, 0.098, 0.474 + i * 0.082, -0.011, -0.25 + j * 0.098, 0.1), (i + j) % 2 ? 0xede4d2 : 0x7d6c64]);
  l.push([box(1.04, 0.05, 0.05, 0.925, -0.03, 0.14), DARK]);
  // two columns a side of the open front
  for (const [x, z] of [[0.47, 0.08], [1.38, 0.08]]) {
    l.push([G.cyl(0.038, 0.046, 0.72, x, 0.41, z, 0, 0, 0, 20), STONE], [box(0.12, 0.05, 0.12, x, 0.025, z), DARK], [ring(0.047, 0.012, x, 0.062, z), STONE],
      [ring(0.04, 0.012, x, 0.77, z), STONE], [box(0.12, 0.035, 0.12, x, 0.795, z), DARK]);
    for (let i = 0; i < 8; i++) { const a = -1.75 + i * 0.5; l.push([G.cyl(0.0055, 0.0065, 0.68, x + Math.sin(a) * 0.041, 0.41, z + Math.cos(a) * 0.041, 0, 0, 0, 6), DARK]); }
  }
  // the entablature and pediment
  l.push([box(1.06, 0.075, 0.46, 0.925, 0.85, -0.11, 0.1), STONE], [box(1.09, 0.025, 0.49, 0.925, 0.895, -0.11), DARK]);
  for (let i = 0; i < 17; i++) l.push([box(0.028, 0.026, 0.02, 0.43 + i * 0.062, 0.832, 0.125), DARK]);
  const tri = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.closePath(); return s; };
  l.push([G.slab(tri(1.07, 0.19), 0.06, 0.008).translate(0.925, 0.905, 0.08), STONE], [G.slab(tri(0.82, 0.125), 0.014, 0.008).translate(0.925, 0.927, 0.118), 0xc2b194],
    [ball(0.035, 0.925, 0.968, 0.125, 1, 1, 0.4), BRASS], [ring(0.047, 0.008, 0, 0, 0).rotateX(Math.PI / 2).translate(0.925, 0.968, 0.127), BRASS]);
  // the coat hook
  l.push([box(0.1, 0.03, 0.02, 0.59, 0.6, -0.27), 0x6b4128], [tube([[0.59, 0.6, -0.26], [0.59, 0.597, -0.215], [0.59, 0.625, -0.205]], 0.007, 10), BRASS], [ball(0.012, 0.59, 0.628, -0.205), BRASS]);
  return still(u, l, 'bank', { glow: 0.2 });
}

export function safe(u) {                                  // origin at the middle of the door
  const l = [[G.cyl(0.215, 0.215, 0.03, 0, 0, 0, Math.PI / 2, 0, 0, 48), 0x55606a], [G.cyl(0.18, 0.19, 0.03, 0, 0, 0.022, Math.PI / 2, 0, 0, 48), 0x8d9aa4],
    [new THREE.TorusGeometry(0.15, 0.008, 8, 48).translate(0, 0, 0.04), 0x55606a], [new THREE.TorusGeometry(0.075, 0.01, 8, 36).translate(0, 0, 0.058), BRASS], [ball(0.025, 0, 0, 0.058), BRASS]];
  for (let i = 0; i < 6; i++) l.push([G.capsule(0.008, 0.075, -Math.sin(i * 1.047) * 0.04, Math.cos(i * 1.047) * 0.04, 0.058, i * 1.047), BRASS], [ball(0.013, -Math.sin(i * 1.047) * 0.088, Math.cos(i * 1.047) * 0.088, 0.058), BRASS]);
  for (let i = 0; i < 16; i++) l.push([ball(0.01, Math.cos(i * 0.393) * 0.2, Math.sin(i * 0.393) * 0.2, 0.018, 1, 1, 1, 8), BRASS]);
  for (const y of [-0.08, 0.08]) l.push([box(0.06, 0.04, 0.03, 0.205, y, 0.015), 0x45505a]);
  return still(u, l, 'safe');
}

export function counter(u) {                               // the top is at y 0.33, the front at z 0.15
  const l = [[box(0.54, 0.29, 0.07, 0.92, 0.145, 0.085), 0x7a4a2c], [box(0.58, 0.035, 0.14, 0.92, 0.312, 0.095), 0xeee6d8]];
  for (const x of [0.745, 0.92, 1.095]) l.push([box(0.14, 0.19, 0.012, x, 0.145, 0.122), 0x955e38], [box(0.1, 0.14, 0.01, x, 0.145, 0.129), 0x7a4a2c]);
  // the brass grille: posts, bars at the sides, an open arch where his face is
  for (const x of [0.66, 0.76, 1.12, 1.18]) l.push([G.cyl(0.008, 0.008, 0.45, x, 0.555, 0.11, 0, 0, 0, 10), BRASS], [ball(0.014, x, 0.787, 0.11), BRASS]);
  for (const x of [0.693, 0.726, 1.15]) l.push([G.cyl(0.0045, 0.0045, 0.4, x, 0.53, 0.11, 0, 0, 0, 8), BRASS]);
  l.push([tube([[0.76, 0.73, 0.11], [0.82, 0.792, 0.11], [0.94, 0.815, 0.11], [1.06, 0.792, 0.11], [1.12, 0.73, 0.11]], 0.009, 32), BRASS]);
  for (const [a, b] of [[0.66, 0.76], [1.12, 1.18]]) for (const y of [0.4, 0.73]) l.push([box(b - a, 0.012, 0.012, (a + b) / 2, y, 0.11), BRASS]);
  // the paper and the little coin tray
  l.push([box(0.09, 0.006, 0.065, 0.85, 0.333, 0.125), 0xfffaf0], [box(0.085, 0.008, 0.055, 1.07, 0.334, 0.13), 0x3d5548]);
  return still(u, l, 'counter', { glow: 0.22 });
}

export function lamp(u) {                                  // origin at its foot
  return [still(u, [[lathe([[0, 0], [0.04, 0.002], [0.035, 0.014], [0.01, 0.02], [0, 0.02]]), BRASS], [tube([[0, 0.015, 0], [-0.005, 0.1, 0], [0.025, 0.135, 0]], 0.006, 14), BRASS]], 'lamp-foot'),
    still(u, [[G.cyl(0.03, 0.03, 0.1, 0.035, 0.14, 0, 0, 0, Math.PI / 2).scale(1, 1, 1), 0x2f8a5c], [ball(0.03, -0.015, 0.14, 0, 0.6, 1, 1), 0x2f8a5c], [ball(0.03, 0.085, 0.14, 0, 0.6, 1, 1), 0x2f8a5c]], 'lamp-shade', { glow: 0.5 }),
    still(u, [[box(0.085, 0.012, 0.032, 0.035, 0.112, 0.008, 0.4), 0xfff0c0]], 'lamp-bulb', { glow: 1.0 })];
}

export function lion(u) {                                  // sitting, facing +z; origin on the pavement
  const s = 0xbdb6a8, m = 0xa39b8c, l = [[box(0.17, 0.09, 0.2, 0, 0.045, 0), 0x9a9184], [box(0.19, 0.02, 0.22, 0, 0.095, 0), 0xb4ac9e]];
  l.push([ball(0.06, 0, 0.165, -0.035, 1.05, 1.1, 1.15), s], [ball(0.05, 0, 0.2, 0.01, 1, 1.25, 0.9), s], [ball(0.075, 0, 0.268, 0.015, 1, 1, 0.8), m]);
  for (let i = 0; i < 11; i++) { const a = i * 0.571; l.push([ball(0.028, Math.sin(a) * 0.063, 0.268 + Math.cos(a) * 0.063, 0.02, 1, 1, 0.8, 10), m]); }
  l.push([ball(0.052, 0, 0.265, 0.055, 1, 1, 0.8), s], [ball(0.022, -0.016, 0.248, 0.092, 1.1, 0.8, 1), 0xd3ccbd], [ball(0.022, 0.016, 0.248, 0.092, 1.1, 0.8, 1), 0xd3ccbd], [ball(0.012, 0, 0.264, 0.108), 0x55504a]);
  for (const k of [-1, 1]) {
    l.push([ball(0.008, k * 0.022, 0.285, 0.097), 0x3a3632], [ball(0.019, k * 0.048, 0.325, 0.035, 1, 1, 0.6), s], [G.capsule(0.018, 0.085, k * 0.036, 0.16, 0.055), s], [ball(0.024, k * 0.036, 0.115, 0.075, 1, 0.7, 1.2), s],
      [ball(0.038, k * 0.055, 0.14, -0.025, 0.8, 1, 1.25), s]);
  }
  l.push([tube([[0.04, 0.115, -0.085], [0.085, 0.112, -0.03], [0.082, 0.115, 0.05]], 0.009, 16), s], [ball(0.018, 0.082, 0.117, 0.058), m]);
  return still(u, l, 'lion');
}

export function pavement(u) {
  const l = [[box(1.24, 0.04, 0.2, 0.82, -0.045, 0.26, 0.1), 0x8a8580]];
  for (let i = 0; i < 10; i++) l.push([box(0.118, 0.014, 0.17, 0.262 + i * 0.124, -0.022, 0.255, 0.2), i % 2 ? 0xa9a49c : 0x9c978f]);
  l.push([box(0.22, 0.04, 0.45, 0.31, -0.047, -0.05, 0.1), 0x8a8580]);
  return still(u, l, 'pavement', { glow: 0.2 });
}

export function fedora(u) {                                // origin at the middle of its brim
  return still(u, [[lathe([[0.055, 0], [0.16, 0.004], [0.163, 0.014], [0.115, 0.012]]), 0x9a7650], [lathe([[0.112, 0.004], [0.108, 0.06], [0.092, 0.095], [0.05, 0.09], [0, 0.082]]), 0xa8845a], [ring(0.11, 0.009, 0, 0.022, 0), 0x4a2e20]], 'hat');
}
export function briefcase(u) {                             // origin at the handle
  return still(u, [[box(0.13, 0.095, 0.04, 0, -0.07, 0, 0.3), 0x7a4222], [box(0.132, 0.01, 0.042, 0, -0.045, 0), 0x5a2e16], [ring(0.024, 0.006, 0, 0, 0).rotateX(Math.PI / 2).translate(0, -0.015, 0), 0x3a2010],
    [ball(0.008, -0.035, -0.052, 0.022), BRASS], [ball(0.008, 0.035, -0.052, 0.022), BRASS]], 'briefcase');
}
export function stamp(u) {                                 // origin on its rubber
  return still(u, [[box(0.042, 0.022, 0.032, 0, 0.011, 0), 0x8a2a24], [G.cyl(0.008, 0.011, 0.035, 0, 0.038, 0), 0xa86a36], [ball(0.019, 0, 0.064, 0), 0xa86a36]], 'stamp');
}
export function coins(u) {
  const l = []; for (const [x, y] of [[-0.018, 0], [0.018, 0], [-0.016, 0.008], [0.016, 0.008], [0, 0.015]]) l.push([G.cyl(0.018, 0.018, 0.007, x, y, 0), 0xf2bd3c]);
  return still(u, l, 'coins', { glow: 0.55 });
}
export function sun(u) { return still(u, [[ball(0.08, 0, 0, 0, 1, 1, 0.4), 0xffd566]], 'sun', { glow: 1.1 }); }
