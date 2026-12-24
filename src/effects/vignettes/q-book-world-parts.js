// Props of 文学: the library shelves, the reading desk, the great book and its turning page, and the cut-paper worlds.
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { rand } from './timeline.js';

const box = (w, h, d, x, y, z, r = 0.006) => rbox(w, h, d, r, r < 0.004 ? 1 : 2).translate(x, y, z);

// shelves going up into the dark: the higher a row, the darker its wood and books
export function library(u) {
  const g = new THREE.Group(); g.name = 'library';
  const wood = [], x0 = 0.34, x1 = 1.44, rows = [0.03, 0.23, 0.43, 0.63, 0.83, 1.03];
  const dim = (c, y) => new THREE.Color(c).multiplyScalar(Math.max(0.12, 1 - Math.max(0, y - 0.35) * 1.05)).getHex();
  rows.forEach((y) => wood.push([box(x1 - x0, 0.022, 0.09, (x0 + x1) / 2, y, -0.02), dim(0x7a4a26, y)], [box(x1 - x0, 0.19, 0.012, (x0 + x1) / 2, y + 0.1, -0.065, 0.003), dim(0x2c1a10, y)]));
  for (const x of [x0, 0.89, x1]) rows.forEach((y) => wood.push([box(0.035, 0.2, 0.11, x, y + 0.1, -0.012), dim(0x8a5a30, y)]));
  g.add(still(u, wood, 'shelf-wood', { glow: 0.22 }));
  const spots = [];
  rows.forEach((y, r) => {
    for (let x = x0 + 0.035, i = 0; x < x1 - 0.04; i++) {
      const w = 0.022 + 0.02 * rand(i, r), h = 0.11 + 0.055 * rand(i, r + 9);
      if (x < 0.89 + 0.02 && x + w > 0.89 - 0.02) { x = 0.912; continue; }
      spots.push({ x: x + w / 2, y: y + 0.011 + h / 2, w: w - 0.003, h, r, lean: rand(i, r + 20) > 0.93 ? 0.16 : 0 }); x += w;
    }
  });
  const geo = rbox(1, 1, 1, 0.14, 1), m = new THREE.Object3D(), c = new THREE.Color();
  const all = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.7, emissive: 0x140804 }), spots.length); all.name = 'shelf-books';
  const lit = spots.filter((s, i) => i % 4 === 1 && s.r >= 2);
  const glowing = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), lit.length); glowing.name = 'glowing-books';
  const place = (mesh, i, s, grow, z) => { m.position.set(s.x * u, s.y * u, z * u); m.scale.set(s.w * grow * u, s.h * u, 0.05 * u); m.rotation.z = s.lean; m.updateMatrix(); mesh.setMatrixAt(i, m.matrix); };
  spots.forEach((s, i) => { place(all, i, s, 1, -0.02 - 0.012 * rand(i, 4)); all.setColorAt(i, c.setHex(dim([0x8a2e26, 0x2e4a6a, 0x3a5a36, 0xa87a2e, 0x5a2c48, 0x7a5030, 0xb89a6a][Math.floor(rand(i, 5) * 7)], s.y - 0.05))); });
  lit.forEach((s, i) => { place(glowing, i, s, 1.08, 0.012); glowing.setColorAt(i, c.setHex([0xffc05a, 0xffd88a, 0xffa84a][i % 3])); });
  g.add(all, glowing);
  g.userData.glow = (k) => { glowing.material.opacity = 0.85 * k; glowing.visible = k > 0.01; };
  return g;
}

export function furniture(u, bx, by) {
  const g = new THREE.Group(); g.name = 'furniture';
  g.add(solid(u, mat.wood(u, 0x6a3c1c), 'desk', box(0.68, 0.035, 0.26, bx, by - 0.05, 0.02, 0.012),
    lathe([[0.001, 0], [0.085, 0], [0.08, 0.018], [0.035, 0.035], [0.028, 0.1], [0.045, 0.16], [0.026, 0.23], [0.05, by - 0.07], [0.001, by - 0.06]]).translate(bx, 0.01, 0), box(0.34, 0.03, 0.2, bx, 0.025, 0),
    lathe([[0.001, 0.21], [0.1, 0.21], [0.105, 0.232], [0.001, 0.24]]).translate(0.4, 0, -0.01), ...[0, 1, 2].map((i) => tube([[0.4 + 0.05 * Math.sin(i * 2.1), 0.22, -0.01 + 0.05 * Math.cos(i * 2.1)], [0.4 + 0.1 * Math.sin(i * 2.1), 0.01, -0.01 + 0.09 * Math.cos(i * 2.1)]], 0.014, 8))));
  g.add(solid(u, mat.wood(u, 0x3a2416), 'floor', box(1.3, 0.03, 0.62, 0.8, -0.005, -0.12, 0.008)));
  return g;
}

const humpY = (x, W) => 0.012 + 0.022 * Math.sin(Math.min(1, x / W) * Math.PI * 0.78) ** 0.7;
function pageGeo(W, D, side, lift = 0) {
  const geo = new THREE.BoxGeometry(W, 0.006, D, 20, 1, 2).translate(W / 2, 0, 0), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, side * p.getX(i), p.getY(i) + humpY(p.getX(i), W) + lift, p.getZ(i));
  if (side < 0) { const ix = geo.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]]; }
  geo.computeVertexNormals(); return geo;
}
// the great book (middle of its spine at the origin), and one loose page hinged on the spine
export function greatBook(u) {
  const g = new THREE.Group(); g.name = 'great-book';
  const list = [[box(0.76, 0.022, 0.29, 0, -0.012, 0, 0.01), 0x6e2a1e], [box(0.05, 0.026, 0.29, 0, -0.012, 0, 0.012), 0x4a1a12]];
  for (const s of [-1, 1]) {
    for (const z of [-1, 1]) list.push([box(0.052, 0.027, 0.052, s * 0.358, -0.012, z * 0.122, 0.008), 0xd8a840]);
    for (let i = 0; i < 4; i++) list.push([pageGeo(0.355 - i * 0.004, 0.262 - i * 0.003, s, -0.001 - i * 0.006), i % 2 ? 0xdcc9a0 : 0xf6ead0]);
  }
  list.push([tube([[0.01, 0.022, -0.12], [0.015, 0.024, 0.06], [0.03, 0.016, 0.14], [0.04, -0.05, 0.152], [0.036, -0.14, 0.155]], 0.007, 30), 0xc8202c]);
  g.add(still(u, list, 'book', { glow: 0.28 }));
  const page = still(u, [[pageGeo(0.345, 0.255, 1, 0.004), 0xfff4dc]], 'turning-page', { glow: 0.4 }); g.add(page);
  return { group: g, page };
}

// ---- cut paper: flat bevelled shapes, one mesh per world, lit warm from within ----
const PAPER = 0xfff4de, CREAM = 0xf6dcae, BLUE = 0xc6deee, ROSE = 0xf0b8a0, GOLD = 0xf2c468, INK = 0x9a7450;
function cut(list, pts, z, c, t = 0.008) {                        // pts: [x, y] corners, or [cx, cy, x, y] for a curve to (x, y)
  const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) if (p.length === 4) s.quadraticCurveTo(...p); else s.lineTo(...p);
  list.push([new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: 8 }).translate(0, 0, z), c]);
}
const dot = (list, x, y, z, r, c) => list.push([ball(r, x, y, z, 1, 1, 0.5, 10), c]);
const bar = (list, a, b, z, w, c) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * w / 2, ny = dx / L * w / 2; cut(list, [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], z, c, 0.005); };
const waves = (list, y, z, c, shift) => {
  const pts = [[-0.27, 0], [-0.27, y]];
  for (let i = 0; i < 6; i++) { const x = -0.27 + i * 0.09 + shift; pts.push([x + 0.05, y + 0.05, x + 0.062, y + 0.022], [x + 0.07, y - 0.008, x + 0.09, y]); }
  pts.push([0.29, 0]); cut(list, pts, z, c);
};
const paper = (u, list, name) => still(u, list, name, { glow: 0.62, roughness: 0.9 });

function shipShapes(l) {
  cut(l, [[-0.15, 0.2], [-0.19, 0.225], [-0.16, 0.14, -0.1, 0.12], [0.1, 0.12], [0.15, 0.14, 0.18, 0.215], [0.1, 0.19], [-0.08, 0.185]], 0, CREAM, 0.022);
  for (const x of [-0.11, -0.055, 0, 0.055, 0.11]) dot(l, x, 0.155, 0.027, 0.009, INK);
  bar(l, [-0.06, 0.18], [-0.06, 0.43], -0.004, 0.009, INK); bar(l, [0.06, 0.18], [0.06, 0.48], -0.004, 0.009, INK); bar(l, [0.13, 0.19], [0.23, 0.27], 0, 0.006, INK);
  const sail = (x, y, w, h) => cut(l, [[x - w / 2, y], [x, y + 0.028, x + w / 2, y], [x + w / 2 + 0.035, y + h / 2, x + w * 0.4, y + h], [x, y + h + 0.015, x - w * 0.4, y + h], [x - w / 2 + 0.03, y + h / 2, x - w / 2, y]], 0.006, PAPER);
  sail(-0.062, 0.225, 0.1, 0.09); sail(-0.062, 0.33, 0.08, 0.065); sail(0.062, 0.22, 0.12, 0.11); sail(0.062, 0.35, 0.095, 0.08);
  cut(l, [[0.085, 0.22], [0.13, 0.3, 0.22, 0.272], [0.15, 0.245, 0.14, 0.215]], -0.008, PAPER);
  cut(l, [[0.065, 0.475], [0.11, 0.49, 0.15, 0.465], [0.11, 0.462, 0.065, 0.445]], 0, ROSE);
}
export function ship(u) { const l = []; shipShapes(l); return paper(u, l, 'paper-ship'); }
export function sea(u) {
  const g = new THREE.Group(); g.name = 'world-sea';
  const l = []; shipShapes(l); waves(l, 0.14, -0.035, BLUE, 0.035); waves(l, 0.112, 0.03, PAPER, 0);
  // the whale under the sea: in front of the last wave
  cut(l, [[-0.13, 0.04], [-0.14, 0.11, -0.04, 0.11], [0.07, 0.11, 0.11, 0.06], [0.14, 0.055, 0.17, 0.085], [0.165, 0.11, 0.135, 0.13], [0.18, 0.122, 0.196, 0.104], [0.212, 0.13, 0.25, 0.128], [0.222, 0.108, 0.206, 0.086], [0.17, 0.02, 0.08, 0.022], [-0.04, -0.01, -0.13, 0.04]], 0.05, 0x8fbcdc, 0.014);
  dot(l, -0.09, 0.066, 0.067, 0.008, 0x3a3040); bar(l, [-0.13, 0.043], [-0.055, 0.038], 0.064, 0.004, INK);
  for (let i = 0; i < 4; i++) bar(l, [-0.08 + i * 0.035, 0.018], [-0.02 + i * 0.035, 0.03], 0.064, 0.003, PAPER);
  for (const [x, y] of [[-0.11, 0.135], [-0.08, 0.15], [-0.055, 0.137]]) { bar(l, [-0.082, 0.108], [x, y], 0.055, 0.004, PAPER); dot(l, x, y, 0.06, 0.007, PAPER); }
  g.add(paper(u, l, 'paper-sea'));
  return g;
}
export function knight(u) {
  const g = new THREE.Group(); g.name = 'world-knight';
  const l = [];
  cut(l, [[-0.3, 0], [-0.3, 0.05], [-0.15, 0.1, 0, 0.045], [0.15, 0.1, 0.3, 0.05], [0.3, 0]], -0.04, CREAM);
  // the windmill
  cut(l, [[0.07, 0.04], [0.105, 0.3], [0.19, 0.3], [0.23, 0.04]], -0.022, PAPER, 0.014);
  cut(l, [[0.09, 0.295], [0.11, 0.37, 0.148, 0.39], [0.19, 0.37, 0.205, 0.295]], -0.02, ROSE, 0.018);
  cut(l, [[0.13, 0.05], [0.13, 0.11], [0.15, 0.14, 0.17, 0.11], [0.17, 0.05]], -0.004, INK, 0.003); dot(l, 0.147, 0.2, -0.004, 0.015, INK);
  // the horse, stepping, facing left; its rider with lance and plume
  cut(l, [[-0.19, 0.245], [-0.235, 0.19], [-0.215, 0.165, -0.185, 0.19], [-0.15, 0.2], [-0.14, 0.15, -0.12, 0.13], [-0.03, 0.11, 0.025, 0.14], [0.06, 0.17, 0.045, 0.2], [0.02, 0.225, -0.05, 0.215], [-0.09, 0.21], [-0.11, 0.27, -0.155, 0.29], [-0.165, 0.318], [-0.175, 0.285]], 0.012, PAPER, 0.018);
  for (const [a, b, c] of [[[-0.11, 0.145], [-0.165, 0.11], [-0.155, 0.06]], [[-0.085, 0.14], [-0.085, 0.085], [-0.095, 0.035]], [[0.0, 0.14], [-0.012, 0.085], [0.0, 0.035]], [[0.035, 0.155], [0.07, 0.1], [0.055, 0.04]]]) { bar(l, a, b, 0.015, 0.024, PAPER); bar(l, b, c, 0.017, 0.016, PAPER); dot(l, c[0], c[1], 0.022, 0.013, INK); }
  cut(l, [[0.045, 0.2], [0.11, 0.21, 0.105, 0.09], [0.085, 0.15, 0.04, 0.165]], 0.006, CREAM);
  dot(l, -0.19, 0.255, 0.034, 0.006, 0x3a3040); bar(l, [-0.225, 0.19], [-0.1, 0.26], 0.034, 0.004, INK);
  cut(l, [[-0.075, 0.19], [-0.05, 0.245, 0.0, 0.19], [-0.02, 0.165, -0.065, 0.17]], 0.033, ROSE, 0.004);
  cut(l, [[-0.07, 0.215], [-0.085, 0.31], [-0.04, 0.33, 0.0, 0.305], [-0.01, 0.215]], 0.036, CREAM, 0.012);
  bar(l, [-0.03, 0.22], [-0.07, 0.14], 0.05, 0.022, CREAM);
  dot(l, -0.045, 0.355, 0.046, 0.033, PAPER); bar(l, [-0.075, 0.355], [-0.035, 0.355], 0.062, 0.008, INK);
  cut(l, [[-0.045, 0.385], [0.01, 0.45, 0.06, 0.39], [0.015, 0.405, -0.02, 0.378]], 0.04, ROSE);
  bar(l, [0.015, 0.22], [-0.21, 0.45], 0.056, 0.009, GOLD); cut(l, [[-0.198, 0.444], [-0.232, 0.474], [-0.218, 0.428]], 0.056, GOLD);
  bar(l, [-0.06, 0.295], [-0.055, 0.255], 0.062, 0.018, PAPER);
  g.add(paper(u, l, 'paper-knight'));
  const sails = new THREE.Group(); sails.name = 'mill-sails'; sails.position.set(0.148 * u, 0.315 * u, 0.012 * u); g.add(sails);
  const s = [];
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + 0.5, c = Math.cos(a), n = Math.sin(a), P = (r, q) => [c * r - n * q, n * r + c * q];
    bar(s, [0, 0], P(0.15, 0), 0.004, 0.008, INK); cut(s, [P(0.04, 0.004), P(0.148, 0.004), P(0.142, 0.042), P(0.045, 0.034)], 0, PAPER, 0.004);
    for (const r of [0.07, 0.1, 0.13]) bar(s, P(r, 0.004), P(r, 0.038), 0.005, 0.003, INK);
  }
  dot(s, 0, 0, 0.016, 0.014, GOLD); sails.add(paper(u, s, 'paper-sails'));
  return g;
}
export function town(u) {
  const g = new THREE.Group(); g.name = 'world-town';
  const l = [];
  const house = (x, w, h, z, c) => {
    cut(l, [[x - w / 2, 0.02], [x - w / 2, h], [x + w / 2, h], [x + w / 2, 0.02]], z, c);
    cut(l, [[x - w / 2 - 0.018, h - 0.004], [x, h + w * 0.75], [x + w / 2 + 0.018, h - 0.004]], z + 0.004, BLUE);
    cut(l, [[x - w * 0.3, h + w * 0.45], [x, h + w * 0.77], [x + w * 0.3, h + w * 0.45], [x, h + w * 0.55, x - w * 0.3, h + w * 0.45]], z + 0.012, PAPER, 0.004);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const X = x - w * 0.2 + i * w * 0.4, Y = h - 0.05 - j * 0.065; if (Y > 0.11) cut(l, [[X - 0.013, Y - 0.018], [X - 0.013, Y + 0.018], [X + 0.013, Y + 0.018], [X + 0.013, Y - 0.018]], z + 0.011, 0xffa83a, 0.002); }
  };
  house(-0.19, 0.11, 0.27, -0.045, CREAM); house(-0.075, 0.1, 0.36, -0.06, PAPER); house(0.2, 0.11, 0.3, -0.05, CREAM);
  // the arched bridge with its rail
  cut(l, [[-0.27, 0], [-0.27, 0.08], [0, 0.175, 0.27, 0.08], [0.27, 0], [0.18, 0], [0.12, 0.09, 0, 0.095], [-0.12, 0.09, -0.18, 0]], 0.01, PAPER, 0.02);
  for (let i = 0; i < 11; i++) { const x = -0.25 + i * 0.05, y = 0.08 + 0.047 * (1 - (x / 0.27) ** 2); bar(l, [x, y], [x, y + 0.04], 0.034, 0.005, CREAM); if (i < 10) { const X = x + 0.05; bar(l, [x, y + 0.04], [X, 0.12 + 0.047 * (1 - (X / 0.27) ** 2)], 0.034, 0.007, CREAM); } }
  // two lovers under one umbrella, the lantern beside them
  cut(l, [[-0.045, 0.125], [-0.035, 0.22, -0.012, 0.245], [0.012, 0.22, 0.012, 0.128]], 0.042, ROSE); dot(l, -0.012, 0.268, 0.052, 0.024, ROSE);
  cut(l, [[0.012, 0.128], [0.012, 0.25, 0.04, 0.27], [0.068, 0.25, 0.064, 0.125]], 0.04, BLUE); dot(l, 0.038, 0.294, 0.05, 0.026, BLUE);
  bar(l, [0.012, 0.21], [0.012, 0.36], 0.062, 0.005, INK);
  cut(l, [[-0.075, 0.33], [-0.065, 0.405, 0.012, 0.41], [0.09, 0.405, 0.1, 0.33], [0.078, 0.35, 0.056, 0.33], [0.034, 0.35, 0.012, 0.33], [-0.01, 0.35, -0.032, 0.33], [-0.054, 0.35, -0.075, 0.33]], 0.052, 0xe88a72);
  dot(l, 0.012, 0.413, 0.058, 0.008, INK);
  bar(l, [0.135, 0.11], [0.135, 0.35], 0.04, 0.009, INK); bar(l, [0.135, 0.345], [0.105, 0.33], 0.04, 0.006, INK);
  g.add(paper(u, l, 'paper-town'));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.023 * u, 16, 12).scale(1, 1.2, 1), new THREE.MeshBasicMaterial({ color: 0xffb43c })); lamp.name = 'paper-lantern'; lamp.position.set(0.105 * u, 0.3 * u, 0.048 * u); g.add(lamp);
  return g;
}
