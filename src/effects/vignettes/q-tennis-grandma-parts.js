// Props for テニス: red clay court with white lines, net, hedge, umpire chair and owl, rackets, ball, cup, visor, cardigan.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, tube } from './toy-people-kit.js';
import { many } from '../pieces/kit-things.js';
import { rand } from './timeline.js';

export const TILT = Math.atan(0.25);
export const floorY = z => 0.09 - 0.25 * z;          // plan height of the court at depth z
export const NET = { x0: 0.74, z0: -0.3, x1: 1.05, z1: 0.27 };
const WHITE = 0xf4f1e6;

export function court(u) {
  const g = new THREE.Group(); g.name = 'court';
  const line = (x0, z0, x1, z1) => [pillow(Math.abs(x1 - x0) + 0.018, 0.006, Math.abs(z1 - z0) + 0.018, 0.3).translate((x0 + x1) / 2, 0.001, (z0 + z1) / 2), WHITE];
  g.add(still(u, [[pillow(1.34, 0.05, 0.72, 0.16).translate(0.83, -0.025, -0.04), 0xc4552f],
    [pillow(1.16, 0.006, 0.56, 0.3).translate(0.84, -0.0005, 0), 0xd2623a],
    line(0.29, -0.26, 1.39, -0.26), line(0.29, 0.26, 1.39, 0.26), line(0.29, -0.19, 1.39, -0.19), line(0.29, 0.19, 1.39, 0.19),
    line(0.29, -0.26, 0.29, 0.26), line(1.39, -0.26, 1.39, 0.26),
    line(0.52, -0.19, 0.52, 0.19), line(1.16, -0.19, 1.16, 0.19), line(0.52, 0, 1.16, 0)], 'clay'));
  // the net, built along x and then turned
  const dx = NET.x1 - NET.x0, dz = NET.z1 - NET.z0, len = Math.hypot(dx, dz), H = 0.19, parts = [];
  for (let i = 0; i <= 24; i++) parts.push([G.cyl(0.0022, 0.0022, H - 0.02, -len / 2 + i * len / 24, H / 2 + 0.005, 0, 0, 0, 0, 5), 0x3a3a3c]);
  for (let j = 0; j < 6; j++) parts.push([G.cyl(0.0022, 0.0022, len, 0, 0.022 + j * 0.028, 0, 0, 0, Math.PI / 2, 5), 0x3a3a3c]);
  parts.push([pillow(len + 0.01, 0.03, 0.014, 0.35).translate(0, H, 0), WHITE], [pillow(0.022, H, 0.008, 0.4).translate(0, H / 2, 0), WHITE]);
  for (const s of [-1, 1]) parts.push([G.cyl(0.017, 0.017, H + 0.05, s * (len / 2 + 0.008), (H + 0.05) / 2, 0, 0, 0, 0, 16), 0x2c5a45],
    [ball(0.022, s * (len / 2 + 0.008), H + 0.052, 0, 1, 0.55, 1), 0x2c5a45]);
  const turn = -Math.atan2(dz, dx);
  for (const [geo] of parts) geo.rotateY(turn).translate((NET.x0 + NET.x1) / 2, 0, (NET.z0 + NET.z1) / 2);
  // the hedge's solid core stands behind the court, in the same mesh
  parts.push([pillow(1.16, 0.24, 0.1, 0.45).translate(0.94, 0.03, -0.45), 0x2e5a2c]);
  g.add(still(u, parts, 'net'));
  return g;
}

export function hedge(u) {
  const g = new THREE.Group(); g.name = 'hedge';
  const leaves = many([[new THREE.SphereGeometry(0.03 * u, 7, 5).scale(1, 0.75, 0.6), 0xffffff]], 260, 0.85);
  const col = [0x3f7a34, 0x56913c, 0x346b30, 0x6aa043];
  for (let i = 0; i < 260; i++) {
    const x = 0.36 + rand(i, 1) * 1.16, y = 0.02 + rand(i, 2) * 0.22;
    leaves.set(i, x * u, y * u, (-0.4 + 0.012 * rand(i, 3)) * u, 0.75 + rand(i, 4) * 0.6, rand(i, 5) * 3);
    leaves.setColorAt?.(i, new THREE.Color(col[i % 4]));
  }
  leaves.commit(); g.add(leaves); return g;
}

// the high chair, its owl: the head is its own group so it can turn
export function chair(u) {
  const g = new THREE.Group(); g.name = 'chair';
  const wood = 0x8a5a30, H = 0.43, parts = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([tube([[sx * 0.1, 0, sz * 0.06], [sx * 0.055, H, sz * 0.035]], 0.011), wood]);
  for (const y of [0.1, 0.2, 0.3]) { const w = 0.1 - y / H * 0.045; parts.push([G.cyl(0.007, 0.007, w * 2, 0, y, 0.06 - y / H * 0.025, 0, 0, Math.PI / 2, 8), wood]); }
  parts.push([pillow(0.15, 0.024, 0.1, 0.3).translate(0, H, 0), wood], [pillow(0.14, 0.11, 0.018, 0.3).translate(0, H + 0.09, -0.045), wood]);
  for (const s of [-1, 1]) parts.push([tube([[s * 0.07, H, 0.03], [s * 0.078, H + 0.06, 0.02], [s * 0.066, H + 0.065, -0.04]], 0.008), wood]);
  // owl body in a little dark blazer
  parts.push([ball(0.062, 0, H + 0.075, 0, 1, 1.15, 0.85), 0x34496b], [ball(0.035, 0, H + 0.08, 0.04, 0.8, 1.2, 0.5), 0xe9dcc0]);
  for (const s of [-1, 1]) parts.push([ball(0.022, s * 0.058, H + 0.07, 0.01, 0.6, 1.6, 0.9), 0x8d6a47], [ball(0.016, s * 0.024, H + 0.016, 0.05, 1, 0.6, 1.3), 0xe39a2c]);
  g.add(still(u, parts, 'seat'));
  const head = new THREE.Group(); head.name = 'owlhead'; head.position.set(0, (H + 0.195) * u, 0);
  const h = [[ball(0.072, 0, 0, 0, 1.08, 0.95, 0.95), 0x9a744e]];
  for (const s of [-1, 1]) h.push([ball(0.034, s * 0.031, 0.002, 0.052, 1, 1, 0.5), 0xf0e4c8], [ball(0.016, s * 0.031, 0.002, 0.07, 1, 1, 0.5), 0x1d1712],
    [ball(0.004, s * 0.031 + 0.005, 0.008, 0.079), 0xffffff], [G.torus(0.033, 0.0042, Math.PI * 2, s * 0.031, 0.002, 0.07, 0), 0xc9a040],
    [G.cyl(0, 0.014, 0.04, s * 0.06, 0.055, 0, 0, 0, -s * 0.5, 12), 0x7d5a38]);
  h.push([G.cyl(0, 0.011, 0.026, 0, -0.022, 0.072, Math.PI, 0, 0, 12), 0xe39a2c]);
  h.push([ball(0.055, 0, 0.052, -0.004, 1.05, 0.55, 1), WHITE], [ball(0.036, 0, 0.042, 0.05, 1.1, 0.18, 0.9), WHITE]);
  head.add(still(u, h, 'owlface')); g.add(head);
  return { group: g, head };
}

// racket: origin at the grip, head up +y; HEAD is the middle of the strings
export const HEAD = 0.175;
export function racket(u, { frame = 0xb67a3c, throat = 0x8a4a22, grip = 0x3b2a20 } = {}) {
  const parts = [[new THREE.TorusGeometry(0.062, 0.0095, 10, 40).scale(1, 1.28, 1).translate(0, HEAD, 0), frame],
    [G.cyl(0.013, 0.014, 0.085, 0, 0.005, 0, 0, 0, 0, 12), grip], [ball(0.017, 0, -0.04, 0, 1, 0.6, 1), grip],
    [tube([[0, 0.045, 0], [-0.008, 0.075, 0], [-0.038, 0.11, 0]], 0.008), throat], [tube([[0, 0.045, 0], [0.008, 0.075, 0], [0.038, 0.11, 0]], 0.008), throat]];
  for (let i = -3; i <= 3; i++) { const x = i * 0.016, h = 0.079 * Math.sqrt(1 - (x / 0.062) ** 2); parts.push([G.cyl(0.0014, 0.0014, h * 2, x, HEAD, 0, 0, 0, 0, 4), 0xf1ead2]); }
  for (let j = -4; j <= 4; j++) { const y = j * 0.016, w = 0.062 * Math.sqrt(1 - (y / 0.079) ** 2); parts.push([G.cyl(0.0014, 0.0014, w * 2, 0, HEAD + y, 0, 0, 0, Math.PI / 2, 4), 0xf1ead2]); }
  const m = still(u, parts, 'racket'); return m;
}

export function tennisBall(u) {
  const seam = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, b = 0.44 * Math.cos(2 * a), c = Math.PI / 2 - b;
    seam.push(new THREE.Vector3(Math.sin(c) * Math.cos(a), Math.cos(c), Math.sin(c) * Math.sin(a)).multiplyScalar(0.0425)); }
  return still(u, [[new THREE.SphereGeometry(0.042, 28, 20), 0xdcf22a],
    [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seam, true), 64, 0.0035, 6, true), 0xffffff]], 'ball', { glow: 0.35 });
}

export const teacup = u => still(u, [[G.lathe([[0.001, 0], [0.022, 0], [0.026, 0.012], [0.038, 0.052], [0.033, 0.052], [0.022, 0.02], [0.001, 0.018]]), WHITE],
  [G.torus(0.016, 0.0055, Math.PI * 2, 0.041, 0.03, 0, 0), WHITE], [G.cyl(0.033, 0.033, 0.003, 0, 0.045, 0, 0, 0, 0, 24), 0xa8621f],
  [G.torus(0.037, 0.0028, Math.PI * 2, 0, 0.052, 0, 0).rotateX(0), 0x2f6fb0]], 'teacup');
