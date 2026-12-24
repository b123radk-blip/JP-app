// Props of the New Year morning: the room with its open door, the first sun over snow hills, the offering, the pine and
// bamboo, the clay grill and the rice cakes. All in units of u.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { mat, rbox, solid, glow } from './scene-kit.js';
import { rand } from './timeline.js';

const at = (g, x, y, z) => g.translate(x, y, z);

// the room: tatami, the alcove at the left, a post, the lintel, one paper door pushed aside. Plan x from the word, in u.
export function house(u) {
  const g = new THREE.Group(); g.name = 'house';
  const wood = mat.wood(u, 0x5a3720, { along: 'y' }), woodX = mat.wood(u, 0x5a3720), plaster = mat.plaster(u, 0x8f7658);
  g.add(solid(u, plaster, 'alcove-wall', at(rbox(0.5, 0.98, 0.02, 0.004), 0.39, 0.49, -0.39)));
  g.add(solid(u, wood, 'posts', at(rbox(0.05, 1.0, 0.05, 0.012), 0.655, 0.5, -0.37), at(rbox(0.035, 1.0, 0.04, 0.008), 0.14, 0.5, -0.37)));
  const beams = [at(rbox(1.3, 0.055, 0.055, 0.01), 0.785, 1.005, -0.37), at(rbox(0.76, 0.03, 0.05, 0.006), 1.04, 0.095, -0.37), at(rbox(0.49, 0.06, 0.24, 0.012), 0.39, 0.065, -0.27)];
      // the paper door, slid to the right: paper and its lattice
  const paper = new THREE.MeshStandardMaterial({ color: 0xf3ead6, emissive: 0xf3ead6, emissiveIntensity: 0.28, roughness: 0.9 });
  g.add(solid(u, paper, 'door-paper', at(rbox(0.13, 0.88, 0.008, 0.002), 1.375, 0.54, -0.362)));
  const bars = [at(rbox(0.02, 0.9, 0.018, 0.003), 1.305, 0.54, -0.355), at(rbox(0.012, 0.9, 0.012, 0.002), 1.375, 0.54, -0.354), at(rbox(0.02, 0.9, 0.018, 0.003), 1.445, 0.54, -0.355)];
  for (let i = 0; i < 6; i++) bars.push(at(rbox(0.14, 0.011, 0.012, 0.002), 1.375, 0.1 + i * 0.176, -0.354));
  g.add(solid(u, woodX, 'beams-and-door-lattice', ...beams, ...bars));
  return g;
}

export function tatami(u) {
  const g = new THREE.Group(); g.name = 'tatami';
  g.add(still(u, [[at(rbox(1.32, 0.05, 0.72, 0.006), 0.79, -0.028, 0), 0x9d9a5c], ...[-0.13, 0.355].map((z) => [at(rbox(1.32, 0.008, 0.026, 0.002), 0.79, -0.001, z), 0x2f3b30])], 'mat', { glow: 0.16 }));
  return g;
}

// the view through the door: a morning sky, two ranges of snow hills with dark trees, the red sun
export function view(u) {
  const g = new THREE.Group(); g.name = 'view';
  const sky = new THREE.PlaneGeometry(0.82, 0.96, 1, 24), p = sky.attributes.position, col = [];
  const stops = [[0, 0xf7b27a], [0.42, 0xfbc58d], [0.6, 0xf3b7a0], [0.8, 0xa7a3c4], [1, 0x6d7eac]].map(([y, c]) => [y, new THREE.Color(c)]);
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.96 + 0.5; let k = 1; while (k < stops.length - 1 && stops[k][0] < y) k++; const [a, ca] = stops[k - 1], [b, cb] = stops[k], c = ca.clone().lerp(cb, Math.min(1, Math.max(0, (y - a) / (b - a)))); col.push(c.r, c.g, c.b); }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); sky.translate(1.04, 0.56, -0.47).scale(u, u, u);
  const s = new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true })); s.name = 'sky'; g.add(s);
  const land = [];
  const hill = (color, z, pts) => {
    const sh = new THREE.Shape(); sh.moveTo(0.62, 0.08); sh.lineTo(pts[0][0], pts[0][1]); sh.splineThru(pts.slice(1).map((q) => new THREE.Vector2(...q))); sh.lineTo(1.46, 0.08);
    land.push([new THREE.ShapeGeometry(sh, 40).translate(0, 0, z), color]);
  };
  hill(0xb9c2dc, -0.45, [[0.62, 0.43], [0.76, 0.55], [0.88, 0.47], [1.02, 0.46], [1.2, 0.59], [1.34, 0.5], [1.46, 0.53]]);
  hill(0xeef1f8, -0.43, [[0.62, 0.3], [0.8, 0.37], [0.98, 0.29], [1.14, 0.33], [1.3, 0.42], [1.46, 0.36]]);
  hill(0xd5def0, -0.42, [[0.62, 0.2], [0.85, 0.23], [1.1, 0.18], [1.46, 0.23]]);
  const trees = [];
  for (const [x, y, h] of [[0.71, 0.33, 0.1], [0.76, 0.34, 0.07], [1.27, 0.39, 0.11], [1.22, 0.36, 0.07]]) for (let i = 0; i < 3; i++) trees.push([G.cyl(0.001, h * (0.34 - i * 0.07), h * 0.5, x, y + h * (0.1 + i * 0.27), -0.415, 0, 0, 0, 14), 0x2c4a4a]);
  g.add(still(u, trees, 'trees'));
  const hills = still(u, land, 'snow-hills'); hills.material = new THREE.MeshBasicMaterial({ vertexColors: true }); g.add(hills);
  return g;
}
export function sun(u) {
  const g = new THREE.Group(); g.name = 'sun';
  const d = new THREE.Mesh(new THREE.CircleGeometry(0.11 * u, 48), new THREE.MeshBasicMaterial({ color: 0xe5361f })); d.name = 'sun-disc'; g.add(d);
  const h = glow(u, { color: 0xff8a4a, w: 0.5, power: 2.2 }); h.position.z = 0.001 * u; g.add(h); g.userData.glow = h;
  return g;
}

// the offering: a wooden stand, white paper with a red edge, two round cakes and a small orange with its leaf
export function offering(u) {
  const g = new THREE.Group(); g.name = 'offering';
  g.add(solid(u, mat.wood(u, 0xd2ab72), 'stand', at(rbox(0.17, 0.085, 0.13, 0.008), 0, 0.043, 0), at(rbox(0.27, 0.022, 0.18, 0.006), 0, 0.097, 0), at(rbox(0.27, 0.022, 0.012, 0.004), 0, 0.117, 0.085), at(rbox(0.012, 0.022, 0.18, 0.004), -0.13, 0.117, 0), at(rbox(0.012, 0.022, 0.18, 0.004), 0.13, 0.117, 0)));
  const red = [], white = [];
  red.push([at(G.cyl(0.02, 0.02, 0.008, 0, 0, 0, 0, 0, 0, 16), 0, 0.045, 0.067), 0x3a2414]);
  const tri = (w, h, c, z) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(0, -h); return [new THREE.ShapeGeometry(s).translate(0, 0.122, z), c]; };
  white.push(tri(0.075, 0.075, 0xc8322a, 0.095), tri(0.06, 0.058, 0xfbf7ee, 0.097), [at(rbox(0.2, 0.006, 0.17, 0.001), 0, 0.111, 0.005), 0xfbf7ee]);
  const cake = (r, h, y) => lathe([[0, 0], [r * 0.82, 0], [r * 0.98, h * 0.2], [r, h * 0.45], [r * 0.9, h * 0.72], [r * 0.64, h * 0.92], [r * 0.3, h], [0, h]], 1, 40).translate(0, y, 0);
  const top = [...red, ...white, [cake(0.125, 0.092, 0.112), 0xf6f1e6], [cake(0.09, 0.075, 0.2), 0xfbf7ee]];
  top.push([ball(0.047, 0, 0.314, 0, 1, 0.86, 1), 0xf28a1c], [G.cyl(0.006, 0.008, 0.02, 0, 0.358, 0, 0, 0, 0, 10), 0x5a4420]);
  const leaf = new THREE.Shape(); leaf.moveTo(0, 0); leaf.quadraticCurveTo(0.035, 0.038, 0.085, 0.012); leaf.quadraticCurveTo(0.04, -0.025, 0, 0);
  const lg = new THREE.ExtrudeGeometry(leaf, { depth: 0.003, bevelEnabled: false, curveSegments: 16 }).rotateX(-0.35).rotateZ(0.3).translate(0.004, 0.357, 0.008);
  top.push([lg.index ? lg : lg.setIndex([...Array(lg.attributes.position.count).keys()]), 0x2f7a2c]);
  g.add(still(u, top, 'round-cakes-and-orange', { glow: 0.24 }));
  return g;
}

const needle = (a, b, r) => new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b)), 1, r, 4, false);
// pine and three cut bamboo stems in a straw-bound pot
export function kadomatsu(u) {
  const g = new THREE.Group(); g.name = 'kadomatsu';
  const straw = [[lathe([[0, 0], [0.072, 0], [0.078, 0.02], [0.068, 0.13], [0.074, 0.15], [0.058, 0.155], [0, 0.15]], 1, 32), 0xc9a355]];
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; straw.push([tube([[Math.cos(a) * 0.078, 0.012, Math.sin(a) * 0.078], [Math.cos(a) * 0.07, 0.14, Math.sin(a) * 0.07]], 0.004, 4), i % 2 ? 0xd9b96c : 0xb58f45]); }
  for (const y of [0.035, 0.075, 0.115]) straw.push([ring(0.079 - y * 0.06, 0.006, 0, y, 0), 0x6b4a22]);
  const bam = [], cane = (x, z, h) => {
    const r = 0.027, c = new THREE.CylinderGeometry(r, r, h, 24, 1, true), p = c.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + p.getZ(i) * 1.5);      // the slanting cut, facing the room
    c.translate(x, 0.12 + h / 2, z); bam.push([c, 0x5f8f3a]);
    const cut = new THREE.CircleGeometry(r, 24).rotateX(-Math.PI / 2), q = cut.attributes.position;
    for (let i = 0; i < q.count; i++) q.setY(i, q.getZ(i) * 1.5); bam.push([cut.translate(x, 0.12 + h - 0.001, z), 0xe8d9a0]);
    for (const y of [h * 0.35, h * 0.72]) bam.push([ring(r + 0.001, 0.004, x, 0.12 + y, z), 0xb7c870]);
  };
  cane(-0.012, -0.03, 0.47); cane(-0.038, 0.012, 0.37); cane(0.034, 0.006, 0.3);
  const pine = [];
  [[-0.075, 0.2, 0.05], [0.07, 0.19, 0.055], [0.0, 0.215, 0.075], [-0.04, 0.27, 0.04], [0.08, 0.27, 0.015]].forEach(([x, y, z], k) => {
    pine.push([tube([[0, 0.14, 0], [x * 0.7, y - 0.03, z * 0.7], [x, y, z]], 0.006), 0x5a3a22]);
    for (let i = 0; i < 44; i++) { const a = rand(i + k * 50, 1) * 6.283, b = rand(i + k * 50, 2) * 1.3 - 0.25, l = 0.05 + 0.02 * rand(i, 3 + k);
      pine.push([needle([x, y, z], [x + Math.cos(a) * Math.cos(b) * l, y + Math.sin(b) * l, z + Math.sin(a) * Math.cos(b) * l], 0.0026), i % 3 ? 0x2d6a37 : 0x3f8a46]); }
  });
  g.add(still(u, [...straw, ...bam, ...pine], 'pine-bamboo-pot', { glow: 0.17 }));
  return g;
}

export const NET_Y = 0.222;
// the round clay charcoal grill with its coals and wire net
export function grill(u) {
  const g = new THREE.Group(); g.name = 'grill';
  const clay = [[lathe([[0, 0], [0.205, 0], [0.225, 0.015], [0.262, 0.16], [0.275, 0.19], [0.272, 0.212], [0.255, 0.218], [0.232, 0.208], [0.22, 0.17], [0, 0.16]], 1, 56), 0xb79b7c]];
  for (const [r, y] of [[0.234, 0.045], [0.268, 0.177]]) clay.push([ring(r, 0.006, 0, y, 0), 0x3b332e]);
  clay.push([at(pillow(0.11, 0.065, 0.03, 0.4), 0, 0.075, 0.232), 0x3b332e], [at(pillow(0.085, 0.043, 0.03, 0.4), 0, 0.075, 0.238), 0x120c0a]);
  const black = [], hot = [];
  for (let i = 0; i < 46; i++) {
    const a = i * 2.399, r = 0.205 * Math.sqrt((i + 0.5) / 46), x = Math.cos(a) * r, z = Math.sin(a) * r, s = 0.026 + 0.014 * rand(i, 1);
    (rand(i, 2) < 0.55 ? hot : black).push(ball(s, x, 0.178 + 0.012 * rand(i, 3), z, 1.25, 0.6, 1));
  }
  const ember = new THREE.MeshBasicMaterial({ color: 0xff6a1e }), hm = still(u, hot.map((q) => [q, 0xffffff]), 'embers'); hm.material = ember; g.add(hm); g.userData.ember = ember;
  const wires = [[ring(0.252, 0.008, 0, NET_Y, 0), 0x4a4642]];
  for (let i = -5; i <= 5; i++) { const o = i * 0.043, l = Math.sqrt(0.252 ** 2 - o * o); wires.push([G.cyl(0.0032, 0.0032, l * 2, o, NET_Y, 0, Math.PI / 2, 0, 0, 8), 0x8d867d], [G.cyl(0.0032, 0.0032, l * 2, 0, NET_Y - 0.004, o, 0, 0, Math.PI / 2, 8), 0x8d867d]); }
  g.add(still(u, [...clay, ...black.map((q) => [q, 0x1b1412]), ...wires], 'clay-coals-net', { glow: 0.15 }));
  const heat = glow(u, { color: 0xff6a20, w: 0.62, h: 0.24 }); heat.position.set(0, 0.22 * u, 0.02 * u); g.add(heat); g.userData.heat = heat;
  return g;
}

export const CAKE = { w: 0.135, h: 0.056, d: 0.11 };
// one square rice cake: the block, golden grill stripes on the side it lay on, and a balloon that can swell out of its top
export function cake(u, k, { striped = false, swells = false } = {}) {
  const g = new THREE.Group(); g.name = `mochi-${k}`;
  g.add(still(u, [[pillow(CAKE.w, CAKE.h, CAKE.d, 0.2), 0xf4efe0]], `mochi-block-${k}`, { glow: 0.24 }));
  let s = null;
  if (striped) {
    const stripes = [];
    for (let i = -1; i <= 1; i++) stripes.push([at(pillow(0.024, 0.008, CAKE.d * 0.86, 0.6), i * 0.04, -CAKE.h / 2 + 0.001, 0), 0xc47a20], [at(pillow(0.012, 0.009, CAKE.d * 0.66, 0.6), i * 0.04 + 0.002, -CAKE.h / 2, 0.004), 0x74400f]);
    s = still(u, stripes, `mochi-stripes-${k}`, { glow: 0.2 }); s.material = s.material.clone(); s.material.transparent = true; g.add(s);
  }
  g.userData = { stripes: s };
  if (!swells) return g;
  const puff = new THREE.Group(); puff.name = `puff-${k}`; g.add(puff);
  const R = 0.092, bag = new THREE.SphereGeometry(R, 40, 30), p = bag.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / R, y = p.getY(i) / R, z = p.getZ(i) / R, f = 1 + 0.06 * Math.sin(x * 3.1 + k) * Math.cos(z * 2.7) + 0.04 * Math.sin(y * 4 + x * 2); p.setXYZ(i, x * R * f * 1.06, y * R * f * 0.92, z * R * f); }
  bag.computeVertexNormals();
  const skin = new THREE.SphereGeometry(R * 1.05, 32, 10, 0, Math.PI * 2, 0, 0.62), q = skin.attributes.position;
  for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)); if (q.getY(i) < R * 0.93) q.setY(i, q.getY(i) + R * 0.09 * Math.sin(a * 7 + k)); q.setX(i, q.getX(i) * 1.06); q.setY(i, q.getY(i) * 0.93); }
  skin.computeVertexNormals();
  puff.add(still(u, [[bag, 0xfcf8ee], [skin, 0xd99a45], [ball(R * 0.22, R * 0.1, R * 0.97, R * 0.12, 1.3, 0.22, 1), 0x9a5a1c]], `balloon-${k}`, { glow: 0.28 }));
  g.userData = { stripes: s, puff, R };
  return g;
}

// the long white thread of pulled rice cake: two tapering halves, thin in the middle
export function thread(u) {
  const g = new THREE.Group(); g.name = 'thread';
  const half = () => still(u, [[lathe([[0, 0], [0.04, 0], [0.021, 0.1], [0.012, 0.3], [0.008, 0.65], [0.008, 1], [0, 1]], 1, 20), 0xfbf7ea]], 'thread-half', { glow: 0.3 });
  g.userData.a = half(); g.userData.b = half(); g.add(g.userData.a, g.userData.b);
  return g;
}
