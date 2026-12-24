// Props of q-stamp-boss: the office (window, towers, floor, small desks), the head's big desk and chair, sheets, seal, lunch.
import * as THREE from 'three';
import { still, pillow, ball } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

export const SLOPE = -0.8, DESK = 0.35;                          // how the desk's stamping board leans back; desk top height
const box = (w, h, d, x, y, z, c) => [pillow(w, h, d, 0.12).translate(x, y, z), c];
const plain = (w, h, d, x, y, z, c) => [new THREE.BoxGeometry(w, h, d).translate(x, y, z), c];

export function office(u) {
  const list = [
    box(1.3, 0.03, 0.76, 0.85, -0.018, -0.03, 0xb9a68c),                      // floor
    plain(0.26, 1.16, 0.02, 0.48, 0.57, -0.42, 0xd9d2c4),                     // the wall left of the window
    plain(0.92, 0.2, 0.02, 1.05, 0.1, -0.42, 0xd9d2c4),
    plain(0.9, 0.96, 0.01, 1.05, 0.68, -0.44, 0x9fd4f2),                      // the sky outside
  ];
  [[0.69, 0.56, 0.12, 0x6f8fae], [0.82, 0.8, 0.11, 0x54708f], [0.95, 0.5, 0.13, 0x86a4bd], [1.09, 0.7, 0.11, 0x6f8fae], [1.23, 0.92, 0.12, 0x54708f], [1.37, 0.62, 0.14, 0x86a4bd]].forEach(([x, h, w, c], i) => {
    list.push(plain(w, h, 0.008, x, 0.2 + h / 2, -0.43 + 0.002 * (i % 2), c));
    for (let r = 0; r < Math.floor((h - 0.06) / 0.07); r++) for (let k = -1; k <= 1; k++) list.push(plain(w * 0.17, 0.028, 0.004, x + k * w * 0.27, 0.27 + r * 0.07, -0.42, (r + k + i) % 4 ? 0xd8ecf8 : 0xffe9a8));
  });
  for (const x of [0.6, 0.9, 1.2, 1.5]) list.push(box(0.022, 0.97, 0.03, x, 0.68, -0.405, 0xf7f5ef));
  for (const y of [0.2, 0.68, 1.16]) list.push(box(0.92, 0.024, 0.03, 1.05, y, -0.405, 0xf7f5ef));
  for (const x of [0.33, 0.6]) {                                              // the rows of small desks
    list.push(box(0.21, 0.022, 0.14, x, 0.24, -0.29, 0xc99a66), box(0.018, 0.23, 0.12, x - 0.09, 0.115, -0.29, 0x8d8f96), box(0.018, 0.23, 0.12, x + 0.09, 0.115, -0.29, 0x8d8f96),
      box(0.12, 0.085, 0.014, x, 0.33, -0.32, 0x2c3440), box(0.1, 0.066, 0.004, x, 0.33, -0.311, 0x6fc0d8), box(0.02, 0.04, 0.012, x, 0.268, -0.32, 0x2c3440));
  }
  return still(u, list, 'office', { glow: 0.32 });
}
// the head's desk (middle of its top at the origin's x, z) with a high chair behind it
export function bossDesk(u) {
  const wood = 0x8a4f2b, dark = 0x6c3b20;
  const g = new THREE.Group(); g.name = 'bossdesk';
  g.add(still(u, [
    box(0.6, 0.035, 0.24, 0, DESK - 0.018, 0, wood), box(0.56, DESK - 0.035, 0.03, 0, (DESK - 0.035) / 2, 0.09, dark),
    box(0.44, 0.19, 0.008, 0, 0.17, 0.108, wood), box(0.035, DESK - 0.035, 0.2, -0.27, (DESK - 0.035) / 2, -0.01, dark), box(0.035, DESK - 0.035, 0.2, 0.27, (DESK - 0.035) / 2, -0.01, dark),
    [pillow(0.26, 0.42, 0.05, 0.35).translate(0.08, 0.53, -0.29), 0x3b2b2e],
    box(0.1, 0.03, 0.04, 0.2, DESK + 0.015, 0.07, 0xd2b15a),                  // the name block, blank
    [G.cyl(0.018, 0.016, 0.05, 0.25, DESK + 0.026, -0.05, 0, 0, 0, 20), 0xf2efe6],
  ], 'desk', { glow: 0.25, roughness: 0.55 }));
  const board = still(u, [box(0.17, 0.19, 0.012, 0, 0, -0.008, 0x2f5a45)], 'blotter');
  board.position.set(-0.17 * u, (DESK + 0.055) * u, 0.03 * u); board.rotation.x = SLOPE; g.add(board);
  return g;
}
export function inkpad(u) {
  return still(u, [[G.cyl(0.05, 0.052, 0.024, 0, 0.012, 0, 0, 0, 0, 30), 0x23252c], [G.cyl(0.039, 0.039, 0.006, 0, 0.026, 0, 0, 0, 0, 30), 0xe0202a]], 'inkpad');
}
// the seal: its stamping face at y = -0.07, the hand holds it at the origin
export function seal(u) {
  return still(u, [[G.cyl(0.022, 0.022, 0.12, 0, -0.004, 0, 0, 0, 0, 22), 0xf0d9a8], [ball(0.025, 0, 0.058, 0, 1, 0.7, 1), 0x8a4f2b],
    [G.cyl(0.026, 0.026, 0.018, 0, -0.061, 0, 0, 0, 0, 22), 0xd91f28]], 'seal', { glow: 0.3, roughness: 0.45 });
}
const redMark = (u, r) => still(u, [[new THREE.TorusGeometry(r, r * 0.2, 8, 30), 0xe0141e], [new THREE.CircleGeometry(r * 0.55, 24).translate(0, 0, 0.001), 0xe0141e]], 'mark', { glow: 0.45 });
// a sheet of paper (facing +z); mark: the red round, shown when stamped
export function sheet(u) {
  const g = new THREE.Group(); g.name = 'sheet';
  const list = [box(0.13, 0.165, 0.007, 0, 0, 0, 0xfdfcf7)];
  for (let i = 0; i < 4; i++) list.push(plain(i === 3 ? 0.05 : 0.09, 0.006, 0.002, i === 3 ? -0.02 : 0, 0.058 - i * 0.022, 0.0045, 0x9aa3b4));
  g.add(still(u, list, 'paper', { glow: 0.3 }));
  const mark = redMark(u, 0.028); mark.position.set(0.02 * u, -0.038 * u, 0.007 * u); g.add(mark);
  return { group: g, mark };
}
// lunch: a tray with a rice ball in its paper wrap
export function lunch(u) {
  const g = new THREE.Group(); g.name = 'lunch';
  const tri = new THREE.Shape(); tri.moveTo(-0.055, -0.035); tri.quadraticCurveTo(0, -0.05, 0.055, -0.035); tri.quadraticCurveTo(0.072, -0.02, 0.022, 0.055); tri.quadraticCurveTo(0, 0.075, -0.022, 0.055); tri.quadraticCurveTo(-0.072, -0.02, -0.055, -0.035);
  g.add(still(u, [box(0.17, 0.016, 0.1, 0, -0.058, 0, 0x3a2a26), [G.slab(tri, 0.045, 0.012), 0xfaf8f0], box(0.062, 0.05, 0.066, 0, -0.022, 0, 0x1f3a2a)], 'onigiri', { glow: 0.3 }));
  const mark = redMark(u, 0.022); mark.position.set(0.002 * u, 0.022 * u, 0.038 * u); g.add(mark);
  return { group: g, mark };
}
