// Props of q-lower-the-hoop: the back yard, the post and crank, the sliding hoop, its pale outline, ball, stool and mug.
import * as THREE from 'three';
import { still, pillow, ball, tube, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

export const RING = 0.125, BALL = 0.096;

export function yard(u) {
  const list = [[pillow(1.34, 0.05, 0.74, 0.14).translate(0.87, -0.03, -0.02), 0x66b24a]];
  for (let i = 0; i < 90; i++) {                                 // tufts of grass
    const x = 0.24 + ((i * 0.7549) % 1) * 1.26, z = -0.34 + ((i * 0.5698) % 1) * 0.64;
    list.push([new THREE.ConeGeometry(0.006, 0.028 + 0.014 * ((i * 0.317) % 1), 5).translate(x, 0.008, z), i % 3 ? 0x559c3c : 0x7cc558]);
  }
  for (let i = 0; i < 14; i++) {                                  // the garden fence
    const x = 0.36 + i * 0.082;
    list.push([new THREE.CapsuleGeometry(0.03, 0.17, 3, 12).scale(1, 1, 0.4).translate(x, 0.11, -0.36), 0xd9a86c]);
  }
  list.push([pillow(1.14, 0.028, 0.016, 0.2).translate(0.9, 0.16, -0.378), 0xb98650]);
  // the tree whose branch the ring was level with
  list.push([tube([[1.47, 0, -0.3], [1.45, 0.5, -0.3], [1.44, 0.82, -0.28], [1.43, 1.05, -0.3]], 0.04), 0x7a5436],
    [tube([[1.44, 0.82, -0.28], [1.32, 0.9, -0.22], [1.18, 0.915, -0.19], [1.08, 0.94, -0.18]], 0.019), 0x7a5436]);
  [[1.43, 1.08, -0.3, 0.13], [1.34, 1.0, -0.31, 0.09], [1.1, 0.96, -0.18, 0.05], [1.19, 0.945, -0.2, 0.038], [1.46, 0.92, -0.33, 0.09]]
    .forEach(([x, y, z, r], i) => list.push([ball(r, x, y, z, 1.15, 0.8, 0.8), i % 2 ? 0x4d9a44 : 0x60ad4c]));
  return still(u, list, 'yard');
}
// the post (its foot at the origin)
export function post(u) {
  return still(u, [
    [G.cyl(0.022, 0.022, 1.1, 0, 0.55, 0, 0, 0, 0, 20), 0x8d99a6], [G.cyl(0.07, 0.085, 0.035, 0, 0.018, 0, 0, 0, 0, 30), 0x565f6b],
    [ball(0.026, 0, 1.1, 0), 0x565f6b],
    ...Array.from({ length: 11 }, (_, i) => [pillow(0.016, 0.016, 0.03, 0.3).translate(-0.022, 0.46 + i * 0.05, 0.008), 0x3e464f]),   // ratchet teeth
  ], 'post', { glow: 0.22, roughness: 0.45 });
}
// the big crank wheel on its axle, turning about z (origin at the hub)
export function crank(u) {
  const list = [[new THREE.TorusGeometry(0.066, 0.011, 10, 40), 0x2f353d], [G.cyl(0.022, 0.022, 0.05, 0, 0, -0.01, Math.PI / 2, 0, 0, 20), 0xd63a30]];
  for (let i = 0; i < 3; i++) list.push([pillow(0.13, 0.014, 0.014, 0.4).rotateZ((i * Math.PI) / 3), 0x6b7480]);
  list.push([G.cyl(0.015, 0.015, 0.055, 0.066, 0, 0.028, Math.PI / 2, 0, 0, 16), 0xd63a30], [ball(0.018, 0.066, 0, 0.058), 0xd63a30]);
  return still(u, list, 'crank', { glow: 0.3, roughness: 0.4 });
}
// board, ring and sliding sleeve. Origin = the ring's middle; the board is behind it (-z), the post behind the board
export function hoop(u) {
  const g = new THREE.Group(); g.name = 'hoop';
  const red = 0xd8322c, list = [
    [pillow(0.37, 0.25, 0.022, 0.12).translate(0, 0.075, -0.152), 0xf6f4ee],
    [pillow(0.37, 0.018, 0.03, 0.4).translate(0, 0.198, -0.15), red], [pillow(0.37, 0.018, 0.03, 0.4).translate(0, -0.048, -0.15), red],
    [pillow(0.018, 0.25, 0.03, 0.4).translate(-0.178, 0.075, -0.15), red], [pillow(0.018, 0.25, 0.03, 0.4).translate(0.178, 0.075, -0.15), red],
    [pillow(0.14, 0.012, 0.008, 0.4).translate(0, 0.108, -0.138), red], [pillow(0.14, 0.012, 0.008, 0.4).translate(0, 0.012, -0.138), red],
    [pillow(0.012, 0.108, 0.008, 0.4).translate(-0.064, 0.06, -0.138), red], [pillow(0.012, 0.108, 0.008, 0.4).translate(0.064, 0.06, -0.138), red],
    [new THREE.TorusGeometry(RING, 0.0115, 10, 48).rotateX(Math.PI / 2), 0xff7a1a],
    [pillow(0.06, 0.02, 0.04, 0.3).translate(0, -0.004, -0.135), 0xff7a1a],
    [G.cyl(0.033, 0.033, 0.15, 0, 0.04, -0.222, 0, 0, 0, 22), 0x39424e],
    [G.cyl(0.036, 0.036, 0.018, 0, 0.11, -0.222, 0, 0, 0, 22), 0xf2b632], [G.cyl(0.036, 0.036, 0.018, 0, -0.03, -0.222, 0, 0, 0, 22), 0xf2b632],
    [pillow(0.04, 0.05, 0.07, 0.3).translate(0, 0.045, -0.185), 0x39424e],
  ];
  g.add(still(u, list, 'board', { glow: 0.3, roughness: 0.5 }));
  const net = [], N = 12, at = (i, k) => { const a = ((i + k * 0.5) / N) * Math.PI * 2, r = RING * (1 - 0.34 * (k / 3) + 0.04 * (k === 3)); return [r * Math.sin(a), -0.045 * k, r * Math.cos(a)]; };
  for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) for (const d of [0, -1]) net.push([tube([at(i, k), at(i + d + (k % 1), k + 1)], 0.0036, 3), 0xffffff]);
  net.push([new THREE.TorusGeometry(RING * 0.7, 0.0038, 6, 36).rotateX(Math.PI / 2).translate(0, -0.135, 0), 0xffffff]);
  const mesh = still(u, net, 'net', { glow: 0.55 }); g.add(mesh);
  return { group: g, net: mesh };
}
// where the hoop used to be: a pale dashed outline
export function ghost(u) {
  const list = [], dash = (x, y, z, w, h, d) => list.push([new THREE.BoxGeometry(w, h, d).translate(x, y, z), 0xffffff]);
  for (let i = 0; i < 7; i++) { const x = -0.156 + i * 0.052; dash(x, 0.2, -0.14, 0.032, 0.012, 0.01); dash(x, -0.05, -0.14, 0.032, 0.012, 0.01); }
  for (let i = 0; i < 5; i++) { const y = -0.02 + i * 0.048; dash(-0.182, y, -0.14, 0.012, 0.03, 0.01); dash(0.182, y, -0.14, 0.012, 0.03, 0.01); }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; list.push([new THREE.TorusGeometry(RING, 0.0075, 6, 6, 0.24).rotateZ(a).rotateX(Math.PI / 2), 0xffffff]); }
  const mesh = still(u, list, 'ghost');
  mesh.material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false });
  return { group: mesh, material: mesh.material };
}
export function basketball(u) {
  const R = BALL, seam = () => new THREE.TorusGeometry(R * 0.995, 0.0045, 6, 48);
  return still(u, [[new THREE.SphereGeometry(R, 36, 26), 0xf07a1c], [seam(), 0x2b1a12], [seam().rotateX(Math.PI / 2), 0x2b1a12], [seam().rotateY(Math.PI / 2), 0x2b1a12]], 'ball', { glow: 0.3, roughness: 0.6 });
}
export function stool(u) {
  return still(u, [[G.cyl(0.075, 0.075, 0.022, 0, 0.31, 0, 0, 0, 0, 32), 0xb07a46],
    ...[0, 1, 2].map((i) => { const a = i * 2.094 + 0.5; return [tube([[0.04 * Math.sin(a), 0.3, 0.04 * Math.cos(a)], [0.07 * Math.sin(a), 0, 0.07 * Math.cos(a)]], 0.009, 4), 0x8d5d33]; })], 'stool');
}
export function mug(u) {
  return still(u, [[lathe([[0, -0.033], [0.03, -0.033], [0.033, 0.033], [0.027, 0.035], [0.025, -0.02], [0, -0.022]]), 0x2e6fb0],
    [G.cyl(0.026, 0.026, 0.004, 0, 0.022, 0, 0, 0, 0, 24), 0x5a3418], [new THREE.TorusGeometry(0.018, 0.006, 8, 20).translate(0.035, 0, 0), 0x2e6fb0]], 'mug');
}
