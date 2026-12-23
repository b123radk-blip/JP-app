// どこ's furniture: the tall bookcase with its books, a little cupboard with a swinging door, a floor vase.
import * as THREE from 'three';
import { mat, solid, rbox } from './scene-kit.js';
import { still } from './toy-people-kit.js';
import { rand } from './timeline.js';

// top board's upper face at y = h
export function bookcase(u, { w = 0.38, h = 0.82, d = 0.17 } = {}) {
  const g = new THREE.Group(); g.name = 'bookcase';
  const shelves = [0.04, 0.245, 0.45, 0.655, h - 0.018];
  g.add(solid(u, mat.wood(u, 0x5a321c, { along: 'y' }), 'case-sides', rbox(0.03, h, d, 0.007).translate(-w / 2 + 0.015, h / 2, 0), rbox(0.03, h, d, 0.007).translate(w / 2 - 0.015, h / 2, 0), rbox(w - 0.02, h - 0.02, 0.01, 0.003).translate(0, h / 2, -d / 2 + 0.008)));
  g.add(solid(u, mat.wood(u, 0x6e4024), 'case-boards', ...shelves.map((y) => rbox(w - 0.02, 0.022, d, 0.005).translate(0, y, 0)), rbox(w + 0.04, 0.03, d + 0.025, 0.008).translate(0, h - 0.015, 0)));
  const books = [], cols = [0x8c2f2a, 0x2f5a6a, 0xc0903c, 0x3f5a38, 0xd8cbb0, 0x5a3a62];
  shelves.slice(0, 4).forEach((y, s) => { let x = -w / 2 + 0.036, i = 0;
    while (x < w / 2 - 0.06) { const bw = 0.018 + 0.018 * rand(i, s), bh = 0.1 + 0.055 * rand(i, s + 7); if (rand(i, s + 13) > 0.14) books.push([rbox(bw, bh, d * 0.7, 0.004).translate(x + bw / 2, y + 0.011 + bh / 2, 0.012), cols[Math.floor(rand(i, s + 3) * cols.length)]]); x += bw + 0.003; i++; } });
  g.add(still(u, books, 'books', { glow: 0.2 }));
  return g;
}

// a low cupboard, open front; door: a group hinged on its left edge
export function cupboard(u, { w = 0.22, h = 0.34, d = 0.15 } = {}) {
  const g = new THREE.Group(), wood = mat.wood(u, 0x8a5a30, { along: 'y' }); g.name = 'cupboard';
  g.add(solid(u, wood, 'cupboard-body', rbox(0.022, h - 0.04, d, 0.006).translate(-w / 2, h / 2, 0), rbox(0.022, h - 0.04, d, 0.006).translate(w / 2, h / 2, 0), rbox(w + 0.04, 0.028, d + 0.02, 0.008).translate(0, h, 0), rbox(w, 0.024, d, 0.006).translate(0, 0.04, 0),
    rbox(w, h - 0.04, 0.01, 0.003).translate(0, h / 2, -d / 2), ...[-1, 1].map((s) => rbox(0.03, 0.04, d * 0.8, 0.006).translate(s * w * 0.42, 0.018, 0))));
  g.add(still(u, [[rbox(w - 0.02, 0.012, d - 0.02, 0.003).translate(0, h * 0.52, 0), 0x6a4020], [rbox(0.05, 0.075, 0.05, 0.02).translate(-0.04, h * 0.52 + 0.044, 0), 0xd8d0c0], [rbox(0.06, 0.05, 0.06, 0.02).translate(0.045, h * 0.52 + 0.03, 0), 0x7a98a8]], 'cupboard-things'));
  const door = new THREE.Group(); door.name = 'door'; door.position.set(-w / 2 * u, 0, (d / 2 + 0.006) * u);
  door.add(solid(u, mat.wood(u, 0xa06c3a, { along: 'y' }), 'door-leaf', rbox(w, h - 0.06, 0.016, 0.006).translate(w / 2, h / 2 + 0.008, 0), rbox(w - 0.07, h - 0.14, 0.012, 0.006).translate(w / 2, h / 2 + 0.008, 0.008)),
    solid(u, mat.metal(0xd8b060), 'door-knob', new THREE.SphereGeometry(0.014, 16, 12).translate(w - 0.028, h / 2 + 0.01, 0.022)));
  g.add(door);
  return { group: g, door };
}

export function vase(u) {
  const pts = [[0.001, 0], [0.04, 0], [0.066, 0.05], [0.07, 0.11], [0.05, 0.17], [0.03, 0.205], [0.032, 0.235], [0.046, 0.26], [0.039, 0.262], [0.026, 0.235], [0.001, 0.2]].map(([r, y]) => new THREE.Vector2(r, y));
  return solid(u, mat.china(0x2f6a78), 'vase', new THREE.LatheGeometry(pts, 40));
}
