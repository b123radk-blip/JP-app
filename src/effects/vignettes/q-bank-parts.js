// Props of the 銀行 scene: the bank front (step, columns, pediment), the counter, the money, the bag and the round vault.
import * as THREE from 'three';
import { still, pillow, ball, ring, lathe, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

const STONE = 0xf6ecd6, SHADE = 0xdccba6, GOLD = 0xffc425, GOLD2 = 0xe09a10, NOTE = 0x3fae5a, NOTE2 = 0xbfe8ae, BAND = 0xfff3cf;
const STEEL = 0xb9c6d4, STEEL2 = 0x7f8fa3, DARK = 0x3a4252;
const cyl = (r0, r1, h, x, y, z, seg = 40) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
const disc = (r, h, x, y, z, seg = 48) => new THREE.CylinderGeometry(r, r, h, seg).rotateX(Math.PI / 2).translate(x, y, z);
const tor = (R, r, x, y, z) => new THREE.TorusGeometry(R, r, 10, 48).translate(x, y, z);
const box = (w, h, d, x, y, z, e = 0.2) => pillow(w, h, d, e).translate(x, y, z);

// a banded stack of banknotes, its bottom middle at (x, y, z): layered green notes, a cream band, a pale oval on top
export function stack(x, y, z, s = 1) {
  const w = 0.13 * s, h = 0.056 * s, d = 0.075 * s, out = [];
  for (let i = 0; i < 4; i++) out.push([box(w, h * 0.27, d, x + (i % 2 ? 0.003 : -0.003), y + h * (0.125 + 0.25 * i), z), i % 2 ? NOTE2 : NOTE]);
  out.push([box(w * 0.94, h * 0.14, d * 0.9, x, y + h * 0.99, z), NOTE], [ball(0.018 * s, x - w * 0.29, y + h * 1.04, z, 1, 0.25, 1.1), NOTE2],
    [ball(0.018 * s, x + w * 0.29, y + h * 1.04, z, 1, 0.25, 1.1), NOTE2], [box(w * 0.24, h * 1.16, d * 1.07, x, y + h * 0.54, z), BAND]);
  return out;
}
export function coins(x, y, z, n, r = 0.033) {
  const out = [];
  for (let i = 0; i < n; i++) { const cx = x + (i % 2 ? 0.003 : -0.003), cy = y + 0.008 + 0.016 * i; out.push([cyl(r, r, 0.012, cx, cy, z, 28), GOLD], [cyl(r * 0.9, r * 0.9, 0.005, cx, cy + 0.007, z, 28), GOLD2]); }
  out.push([ring(r * 0.55, 0.004, x, y + 0.016 * n + 0.004, z), 0xffe27a]);
  return out;
}

function column(x, z) {
  const out = [[box(0.17, 0.05, 0.15, x, 0.07, z), SHADE], [ring(0.058, 0.02, x, 0.11, z), STONE], [cyl(0.052, 0.06, 0.74, x, 0.49, z), STONE],
    [ring(0.052, 0.017, x, 0.86, z), STONE], [box(0.17, 0.055, 0.15, x, 0.905, z), STONE]];
  for (let i = -2; i <= 2; i++) { const a = i * 0.5; out.push([tube([[x + Math.sin(a) * 0.058, 0.14, z + Math.cos(a) * 0.058], [x + Math.sin(a) * 0.051, 0.83, z + Math.cos(a) * 0.051]], 0.006), SHADE]); }
  for (const s of [-1, 1]) out.push([tor(0.022, 0.01, x + s * 0.058, 0.867, z + 0.055), SHADE]);
  return out;
}

export function building(u) {
  const tri = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); return s; };
  return still(u, [
    [box(1.34, 0.045, 0.66, 0.81, 0.022, -0.14, 0.15), SHADE], [box(1.26, 0.03, 0.58, 0.81, 0.044, -0.16, 0.15), STONE],
    [box(1.14, 0.9, 0.04, 0.81, 0.49, -0.435, 0.08), 0x8c3f52], [box(1.14, 0.2, 0.02, 0.81, 0.16, -0.415, 0.1), 0x6e2f40],
    [box(1.14, 0.022, 0.025, 0.81, 0.27, -0.41, 0.3), GOLD],
    ...column(0.24, -0.06), ...column(1.41, -0.06),
    [box(1.34, 0.075, 0.2, 0.815, 0.965, -0.08, 0.15), STONE], [box(1.36, 0.022, 0.22, 0.815, 1.008, -0.08, 0.3), SHADE],
    [G.slab(tri(1.3, 0.21), 0.1, 0.012).translate(0.815, 1.018, -0.14), STONE], [G.slab(tri(0.98, 0.14), 0.02, 0.006).translate(0.815, 1.038, -0.025), SHADE],
    [tube([[0.165, 1.025, -0.02], [0.815, 1.235, -0.02], [1.465, 1.025, -0.02]].slice(0, 2), 0.016), STONE], [tube([[0.815, 1.235, -0.02], [1.465, 1.025, -0.02]], 0.016), STONE],
    [disc(0.052, 0.022, 0.815, 1.09, -0.005), GOLD], [tor(0.036, 0.007, 0.815, 1.09, 0.008), GOLD2], [ball(0.016, 0.815, 1.09, 0.008, 1, 1, 0.5), 0xffe27a],
  ], 'bank-front', { glow: 0.22 });
}

export const TOP = 0.355;
export function counter(u) {
  const out = [[box(0.7, 0.28, 0.17, 0.95, 0.19, 0.07, 0.12), 0xa8622f], [box(0.75, 0.04, 0.23, 0.95, TOP - 0.02, 0.07, 0.2), 0xf3e3c3], [box(0.72, 0.03, 0.19, 0.95, 0.075, 0.07, 0.25), 0x6d3a1c]];
  for (const x of [0.74, 0.95, 1.16]) out.push([box(0.17, 0.17, 0.02, x, 0.2, 0.157, 0.18), 0xc47a3c], [ball(0.022, x, 0.2, 0.17, 1, 1, 0.45), GOLD]);
  out.push(...coins(1.01, TOP, 0.1, 3), ...coins(1.085, TOP, 0.07, 5), ...coins(1.15, TOP, 0.12, 4), ...stack(1.24, TOP, 0.06), ...stack(1.235, TOP + 0.057, 0.063, 0.95));
  return still(u, out, 'counter', { glow: 0.25 });
}

export function moneyStack(u) { return still(u, stack(0, -0.034, 0, 1.15), 'travel-stack', { glow: 0.3 }); }

// the customer's bag: an open leather satchel, its bottom middle at the origin
export function satchel(u) {
  return still(u, [[box(0.17, 0.11, 0.11, 0, 0.055, 0, 0.4), 0xd9662b], [ring(0.068, 0.011, 0, 0.108, 0, 0.62), 0xa84a1c],
    [ball(0.06, 0, 0.108, 0, 1.1, 0.12, 0.6), 0x55240f], [box(0.035, 0.035, 0.014, 0, 0.07, 0.058, 0.4), GOLD],
    [tube([[-0.06, 0.1, -0.045], [-0.04, 0.17, -0.06], [0.04, 0.17, -0.06], [0.06, 0.1, -0.045]], 0.011), 0xa84a1c],
    ...coins(-0.045, 0.085, 0, 2, 0.024)], 'satchel', { glow: 0.25 });
}

export const VAULT = { x: 1.08, y: 0.655, r: 0.22, hinge: 1.315 };
// the fixed part: the thick rim on the wall, the dark inside with two shelves of money, the hinge posts
export function vaultFrame(u) {
  const { x, y, r, hinge } = VAULT, out = [[disc(r + 0.035, 0.02, x, y, -0.418), STEEL2], [disc(r, 0.02, x, y, -0.41), 0x232a3a],
    [tor(r + 0.012, 0.028, x, y, -0.39), STEEL],
    [box(0.38, 0.014, 0.05, x, y - 0.11, -0.385), STEEL2], [box(0.4, 0.014, 0.05, x, y + 0.02, -0.385), STEEL2],
    ...stack(x - 0.07, y + 0.027, -0.375, 0.9), ...stack(x + 0.065, y + 0.027, -0.375, 0.9), ...stack(x + 0.0, y + 0.082, -0.378, 0.85),
    ...coins(x + 0.055, y - 0.103, -0.37, 4, 0.028), ...coins(x + 0.115, y - 0.103, -0.375, 3, 0.028),
    [box(0.05, 0.3, 0.05, hinge + 0.012, y, -0.35), STEEL2]];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; out.push([ball(0.01, x + Math.cos(a) * (r + 0.03), y + Math.sin(a) * (r + 0.03), -0.37), DARK]); }
  return still(u, out, 'vault-frame', { glow: 0.3 });
}
// the swinging door, origin at its hinge; the spoked wheel is its own group so it can spin
export function vaultDoor(u) {
  const { r } = VAULT, door = new THREE.Group(); door.name = 'vault-door';
  const slab = [[disc(r, 0.05, -r - 0.012, 0, 0), STEEL], [tor(r - 0.022, 0.018, -r - 0.012, 0, 0.024), STEEL2], [disc(r - 0.06, 0.012, -r - 0.012, 0, 0.028), 0xd5dfea],
    [box(0.07, 0.045, 0.035, -0.02, 0.1, 0.02), STEEL2], [box(0.07, 0.045, 0.035, -0.02, -0.1, 0.02), STEEL2]];
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.3; slab.push([ball(0.016, -r - 0.012 + Math.cos(a) * (r - 0.045), Math.sin(a) * (r - 0.045), 0.033, 1, 1, 0.7), DARK]); }
  door.add(still(u, slab, 'vault-slab', { glow: 0.3, roughness: 0.45 }));
  const spokes = [[tor(0.095, 0.017, 0, 0, 0.03), GOLD], [disc(0.032, 0.05, 0, 0, 0.022), GOLD2], [ball(0.022, 0, 0, 0.048, 1, 1, 0.7), GOLD]];
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); spokes.push([tube([[0, 0, 0.03], [c * 0.13, s * 0.13, 0.03]], 0.011), GOLD], [ball(0.022, c * 0.135, s * 0.135, 0.03), GOLD]); }
  const wheel = still(u, spokes, 'vault-wheel', { glow: 0.3, roughness: 0.4 }); wheel.position.set((-r - 0.012) * u, 0, 0.028 * u); door.add(wheel);
  door.userData.wheel = wheel;
  return door;
}
