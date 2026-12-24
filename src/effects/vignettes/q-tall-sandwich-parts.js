// The props of the tall sandwich: board, table, wall, every filling as one mesh (unit space, u = 1), the olive.
import * as THREE from 'three';
import { still, pillow, ball } from './toy-people-kit.js';
import { rbox, solid, mat } from './scene-kit.js';
import { rand } from './timeline.js';

const cyl = (rt, rb, h, x = 0, y = 0, z = 0, seg = 24) => new THREE.CylinderGeometry(rt, rb, h, seg).translate(x, y, z);
const warp = (g, fn) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [x, y, z] = fn(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, x, y, z); } g.computeVertexNormals(); return g; };
const thin = (w, h, d, nx = 48, nz = 6) => new THREE.BoxGeometry(w, h, d, nx, 1, nz);
// a round slice lying flat, then tipped so its face shows
const slice = (list, x, y, z, tip = 0.6, roll = 0) => list.map(([g, c]) => [g.rotateX(tip).rotateZ(roll).translate(x, y, z), c]);

function bread() {
  const l = [[pillow(0.44, 0.074, 0.27, 0.22), 0xfbeccb]];
  for (const x of [-0.217, 0.217]) l.push([pillow(0.024, 0.079, 0.275, 0.3).translate(x, 0.001, 0), 0x8f4f18]);
  l.push([pillow(0.45, 0.077, 0.03, 0.3).translate(0, 0, -0.128), 0x8f4f18]);
  l.push([pillow(0.44, 0.012, 0.272, 0.2).translate(0, 0.0335, -0.004), 0xc98a3c]);
  l.push([pillow(0.44, 0.008, 0.272, 0.2).translate(0, -0.035, -0.004), 0xb87830]);
  for (let i = 0; i < 26; i++) { const r = 0.0035 + 0.0065 * rand(i, 3) ** 2; l.push([ball(r, -0.185 + 0.37 * ((i * 0.7549) % 1), -0.022 + 0.044 * ((i * 0.5698) % 1), 0.1325, 1.5, 0.8, 0.35, 8), i % 3 ? 0xdcbb7c : 0xc9a262]); }
  return l;
}
function lettuce() {
  const leaf = (w, y, z, ph) => warp(thin(w, 0.008, 0.29, 60, 7), (x, yy, zz) => { const e = Math.min(1, (Math.abs(x) / (w / 2)) ** 3 + Math.max(0, zz / 0.145) ** 2); return [x, yy + y + e * (0.017 * Math.sin(x * 92 + ph + zz * 30) + 0.007 * Math.sin(x * 171)) - (Math.max(0, Math.abs(x) - 0.2) * 0.25), zz + z + 0.014 * Math.sin(x * 57 + ph) * e]; });
  const l = [[leaf(0.55, 0.008, 0.012, 0), 0x5fae24], [leaf(0.5, -0.01, 0.004, 2.4), 0x8fd23a]];
  for (let i = 0; i < 7; i++) l.push([ball(0.0065 + 0.003 * rand(i, 2), -0.22 + 0.44 * rand(i, 5), 0.02 + 0.008 * rand(i, 7), 0.165), 0xeaffd8]);
  return l;
}
function tomato() {
  const l = [[pillow(0.38, 0.036, 0.19, 0.5).translate(0, 0, -0.045), 0xa81f14]];
  for (const [i, x] of [-0.128, 0.008, 0.14].entries()) {
    const s = [[cyl(0.078, 0.078, 0.022), 0xd92a18], [cyl(0.067, 0.067, 0.024), 0xf4644a], [cyl(0.02, 0.02, 0.027), 0xf9a58a]];
    for (let k = 0; k < 5; k++) { const a = k * 1.256 + i; s.push([ball(0.022, Math.cos(a) * 0.04, 0.011, Math.sin(a) * 0.04, 1, 0.22, 1, 10), 0xc4200f]); for (let m = 0; m < 2; m++) s.push([ball(0.0048, Math.cos(a + m * 0.25 - 0.12) * 0.045, 0.016, Math.sin(a + m * 0.25 - 0.12) * 0.045, 1, 0.6, 1.4, 6), 0xffe09a]); }
    l.push(...slice(s, x, 0, 0.085 + i * 0.012, 0.6, (i - 1) * -0.08));
  }
  return l;
}
function cheese() {
  const l = [[warp(thin(0.54, 0.02, 0.29, 40, 8), (x, y, z) => [x, y - Math.max(0, Math.abs(x) - 0.19) ** 1.3 * 0.75, z]), 0xffc61f]];
  for (const [x, w, dep] of [[-0.14, 0.15, 0.062], [0.165, 0.13, 0.05]]) {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0.006); s.lineTo(w / 2, 0.006); s.quadraticCurveTo(w * 0.14, -dep * 0.55, 0.005, -dep); s.quadraticCurveTo(-w * 0.1, -dep * 0.6, -w / 2, 0.006);
    l.push([new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 2 }).translate(x, -0.004, 0.142), 0xffcc2e]);
    l.push([ball(0.012, x - 0.02, -0.014, 0.154, 1.2, 0.9, 0.25), 0xd9930a], [ball(0.007, x + 0.022, -0.006, 0.154, 1, 1, 0.3), 0xd9930a], [ball(0.006, x, -0.034, 0.154, 1, 1, 0.3), 0xd9930a]);
  }
  for (const x of [-0.04, 0.05, 0.235, -0.235]) l.push([ball(0.008, x, x > 0.2 || x < -0.2 ? -0.015 : 0, 0.146, 1.3, 0.8, 0.3), 0xd9930a]);
  return l;
}
function ham() {
  const fold = (y, z, ph, w) => warp(thin(w, 0.014, 0.28, 56, 4), (x, yy, zz) => [x, yy + y + 0.017 * Math.sin(x * 47 + ph + zz * 9) - Math.max(0, Math.abs(x) - 0.22) * 0.3, zz + z + 0.016 * Math.sin(x * 31 + ph)]);
  return [[fold(0.01, 0.006, 0, 0.5), 0xf08c93], [fold(-0.006, 0.014, 2.6, 0.52), 0xe3737f], [fold(-0.015, -0.002, 4.4, 0.46), 0xf8b0b0], [pillow(0.4, 0.03, 0.2, 0.5).translate(0, 0, -0.04), 0xc85f6a]];
}
function cucumber() {
  const l = [[pillow(0.4, 0.028, 0.18, 0.5).translate(0, 0, -0.05), 0x6f9c38]];
  for (let i = 0; i < 5; i++) {
    const s = [[cyl(0.056, 0.056, 0.018), 0x1f5a1c], [cyl(0.049, 0.049, 0.021), 0xd6efa0], [cyl(0.028, 0.028, 0.023), 0xc0e07c]];
    for (let k = 0; k < 6; k++) s.push([ball(0.005, Math.cos(k * 1.047) * 0.017, 0.0125, Math.sin(k * 1.047) * 0.017, 1, 0.5, 1.4, 6), 0xf6fbd8]);
    l.push(...slice(s, -0.175 + i * 0.088, (i % 2) * 0.003, 0.095 + i * 0.008, 0.62, 0.1));
  }
  return l;
}
function egg() {
  const l = [[pillow(0.38, 0.032, 0.18, 0.5).translate(0, 0, -0.05), 0xe8e0c8]];
  for (let i = 0; i < 4; i++) l.push(...slice([[pillow(0.12, 0.024, 0.112, 0.75), 0xfffaf0], [cyl(0.031, 0.031, 0.029), 0xffad12], [cyl(0.02, 0.02, 0.031), 0xffc93a]], -0.163 + i * 0.109, 0, 0.09 + i * 0.01, 0.62, -0.05));
  return l;
}
function onion() {
  const l = [[pillow(0.36, 0.022, 0.18, 0.5).translate(0, 0, -0.05), 0xd9c4d8]];
  for (let i = 0; i < 4; i++) for (const [R, c] of [[0.066, 0x8e2c74], [0.047, 0xf3e6f0], [0.029, 0xb0569a]]) l.push(...slice([[new THREE.TorusGeometry(R, 0.0068, 6, 28).rotateX(Math.PI / 2), c]], -0.155 + i * 0.105, (i % 2) * 0.004, 0.096 + (i % 2) * 0.016, 0.55));
  return l;
}
function pickle() {
  const body = warp(new THREE.CapsuleGeometry(0.036, 0.4, 10, 32).rotateZ(Math.PI / 2), (x, y, z) => [x, y + 0.012 * (x / 0.22) ** 2, z]);
  const l = [[body.translate(0, -0.002, 0.11), 0x6d8a1e], [pillow(0.4, 0.04, 0.2, 0.5).translate(0, 0, -0.03), 0x4e6414]];
  for (let i = 0; i < 44; i++) { const x = -0.2 + 0.4 * ((i * 0.7549) % 1), a = -0.9 + 2 * ((i * 0.5698) % 1); l.push([ball(0.0058, x, -0.002 + 0.012 * (x / 0.22) ** 2 + 0.036 * Math.sin(a), 0.11 + 0.036 * Math.cos(a), 1.3, 1, 1, 6), 0x93ab34]); }
  return l;
}
export const KINDS = { B: [bread, 0.07, 0.9], L: [lettuce, 0.048, 0.45], T: [tomato, 0.058, 0.3], C: [cheese, 0.034, 0.5], H: [ham, 0.05, 0.5], U: [cucumber, 0.048, 0.4], E: [egg, 0.05, 0.45], O: [onion, 0.042, 0.4], P: [pickle, 0.066, 0.3] };
export const layer = (u, k, i) => still(u, KINDS[k][0](), `layer${i}`, { glow: 0.22, roughness: KINDS[k][2] });

// middle of the olive at the origin; the stick goes down 0.075 and stands out 0.05 above (pinched there)
export const olive = (u) => still(u, [
  [ball(0.033, 0, 0, 0, 1, 1.18, 1), 0x7d9a1c], [ball(0.013, 0, 0.001, 0.028, 1, 1.15, 0.6), 0xd8301c],
  [cyl(0.0048, 0.0048, 0.14, 0, -0.01, 0, 10), 0xe6c488], [ball(0.012, 0, 0.066, 0), 0xc8321e],
], 'olive', { glow: 0.3, roughness: 0.3 });

export function board(u) {
  return solid(u, mat.wood(u, 0xb97b42, { along: 'x' }), 'board', rbox(0.72, 0.045, 0.46, 0.018), rbox(0.14, 0.045, 0.1, 0.02).translate(0.41, 0, 0));
}
export const tableTop = (u) => solid(u, mat.wood(u, 0x5a3418, { along: 'x' }), 'table', rbox(1.25, 0.06, 0.66, 0.012));
export function wall(u) {
  const g = new THREE.Group(); g.name = 'wall';
  g.add(solid(u, mat.plaster(u, 0x24483a), 'plaster', rbox(1.34, 1.42, 0.02, 0.008).translate(0.06, 0.71, 0)));
  return g;
}
export const crumbs = (u) => still(u, Array.from({ length: 14 }, (_, i) => [ball(0.006 + 0.005 * rand(i, 1), -0.33 + 0.66 * rand(i, 2), 0.026, 0.14 + 0.07 * rand(i, 4), 1.2, 0.6, 1), 0xe7c687]), 'crumbs');
