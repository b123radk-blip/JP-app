// そちら: the evening landscape. Two little hills with a house each, a stream with a stone bridge, the road between them,
// and what the man takes along. Plan units.
import * as THREE from 'three';
import { still, pillow, ball, ring, lathe, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

export const HILLS = [{ x: 0.42, z: 0.08, rx: 0.3, rz: 0.3, h: 0.15 }, { x: 1.18, z: -0.24, rx: 0.3, rz: 0.36, h: 0.45 }];
export const BRIDGE = { x0: 0.69, x1: 0.95, h: 0.13, z: 0.17 };
export function height(x, z) {
  let y = 0.02;
  for (const k of HILLS) y = Math.max(y, k.h * Math.sqrt(Math.max(0, 1 - ((x - k.x) / k.rx) ** 2 - ((z - k.z) / k.rz) ** 2)));
  if (x > BRIDGE.x0 && x < BRIDGE.x1 && Math.abs(z - BRIDGE.z) < 0.09) y = Math.max(y, 0.05 + (BRIDGE.h - 0.05) * Math.sin(Math.PI * (x - BRIDGE.x0) / (BRIDGE.x1 - BRIDGE.x0)) ** 0.7);
  return y;
}
export const ROAD = [[0.53, 0.2], [0.63, 0.19], [0.73, 0.17], [0.82, 0.17], [0.92, 0.17], [1.01, 0.12], [1.05, 0.04], [1.02, -0.02], [1.1, -0.09]];
const box = (w, h, d, x, y, z, r = 0.008) => rbox(w, h, d, r).translate(x, y, z);
const gable = (w, h, d, x, y, z) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }).translate(x, y, z - d / 2);
};
const slab = (x0, y0, x1, y1, d, z) => box(Math.hypot(x1 - x0, y1 - y0), 0.035, d, 0, 0, 0, 0.012).rotateZ(Math.atan2(y1 - y0, x1 - x0)).translate((x0 + x1) / 2, (y0 + y1) / 2, z);

// a house front with one opening, a gabled roof and a chimney; lit inside
function house(u, { x0, x1, base, top, roof, z, hole, wall, tiles, warm }) {
  const g = new THREE.Group(); g.name = 'house';
  const [a, b, c, d] = hole, w = x1 - x0, cx = (x0 + x1) / 2, walls = [];
  const pane = (l, r, lo, hi) => { if (r - l > 0.002 && hi - lo > 0.002) walls.push(box(r - l, hi - lo, 0.04, (l + r) / 2, (lo + hi) / 2, z)); };
  pane(x0, a, base, top); pane(b, x1, base, top); pane(a, b, base, c); pane(a, b, d, top);
  walls.push(gable(w - 0.02, roof - top - 0.02, 0.03, cx, top - 0.004, z));
  g.add(solid(u, mat.plaster(u, wall), 'walls', ...walls));
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: tiles, roughness: 0.6 }), 'roof', slab(x0 - 0.04, top - 0.02, cx + 0.006, roof, 0.12, z), slab(cx - 0.006, roof, x1 + 0.04, top - 0.02, 0.12, z), box(0.045, 0.1, 0.045, x0 + w * 0.2, top + (roof - top) * 0.55, z - 0.02)));
  const p = new THREE.PlaneGeometry(b - a + 0.03, d - c + 0.03).translate((a + b) / 2, (c + d) / 2, z - 0.09).scale(u, u, u);
  const lit = new THREE.Mesh(p, new THREE.MeshBasicMaterial({ color: warm })); lit.name = 'lit'; g.add(lit);
  g.add(still(u, [[box(0.022, d - c, 0.03, a - 0.008, (c + d) / 2, z + 0.016), 0x6b4128], [box(0.022, d - c, 0.03, b + 0.008, (c + d) / 2, z + 0.016), 0x6b4128], [box(b - a + 0.06, 0.028, 0.045, (a + b) / 2, d + 0.01, z + 0.018), 0x6b4128], [box(b - a + 0.07, 0.022, 0.06, (a + b) / 2, c - 0.008, z + 0.022), 0x8a7a66]], 'frame', { glow: 0.15 }));
  return g;
}
export const houses = (u) => {
  const near = house(u, { x0: 0.2, x1: 0.65, base: 0.1, top: 0.86, roof: 1.08, z: 0.04, hole: [0.4, 0.61, 0.13, 0.81], wall: 0x7d8fa6, tiles: 0x3a2b45, warm: 0x93572c });
  const far = house(u, { x0: 1.0, x1: 1.36, base: 0.38, top: 0.85, roof: 1.04, z: -0.17, hole: [1.055, 1.305, 0.53, 0.81], wall: 0xf0dcc0, tiles: 0xb0432e, warm: 0xffdc8c });
  far.getObjectByName('frame').removeFromParent();
  far.add(still(u, [[box(0.022, 0.28, 0.03, 1.047, 0.67, -0.154), 0x6b4128], [box(0.022, 0.28, 0.03, 1.313, 0.67, -0.154), 0x6b4128], [box(0.31, 0.028, 0.045, 1.18, 0.82, -0.152), 0x6b4128], [box(0.32, 0.022, 0.06, 1.18, 0.522, -0.148), 0x8a7a66], [box(0.04, 0.29, 0.015, 1.035, 0.67, -0.14), 0x3d6b5c], [box(0.04, 0.29, 0.015, 1.325, 0.67, -0.14), 0x3d6b5c], ...[1.08, 1.13, 1.23, 1.28].map((x) => [ball(0.022, x, 0.53, -0.11), 0xd8435a])], 'shutters', { glow: 0.2 }));
  return [near, far];
};

export function land(u) {
  const g = new THREE.Group(); g.name = 'land';
  const domes = HILLS.map((k) => new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(k.rx, k.h, k.rz).translate(k.x, 0, k.z));
  const bed = box(1.2, 0.02, 0.62, 0.82, 0.008, 0.02, 0.009);
  g.add(solid(u, mat.cloth(u, 0x2f5a52), 'hills', ...domes, bed));
  const stream = [[box(0.13, 0.008, 0.46, 0.81, 0.021, 0.14, 0.003), 0x3b6fae], ...[0.02, 0.11, 0.27, 0.33].map((z, i) => [box(0.05, 0.004, 0.008, 0.79 + (i % 2) * 0.04, 0.027, z, 0.002), 0xbfe0ff])];
  // the bridge: an arched deck with a rail and posts
  const br = [], { x0, x1, z } = BRIDGE, at = (f) => [x0 + (x1 - x0) * f, height(x0 + 0.001 + (x1 - x0 - 0.002) * f, z)];
  for (let i = 0; i < 10; i++) { const [ax, ay] = at(i / 10), [bx, by] = at((i + 1) / 10); for (const dz of [-0.07, 0.075]) br.push([slab(ax, ay - 0.022, bx + 0.004, by - 0.022, 0.03, z + dz), 0xa89a8c]); br.push([slab(ax, ay - 0.022, bx + 0.004, by - 0.022, 0.13, z), 0x8d8078]); }
  for (const f of [0.02, 0.33, 0.67, 0.98]) for (const dz of [-0.08, 0.085]) { const [px, py] = at(f); br.push([G.capsule(0.008, 0.055, px, py + 0.02, z + dz, 0), 0xc9b9a4]); }
  for (const dz of [-0.08, 0.085]) br.push([tube([0.02, 0.33, 0.5, 0.67, 0.98].map((f) => { const [px, py] = at(f); return [px, py + 0.055, z + dz]; }), 0.007), 0xc9b9a4]);
    // the road, a ribbon lying on whatever is under it
  const curve = new THREE.CatmullRomCurve3(ROAD.map(([x, rz]) => new THREE.Vector3(x, 0, rz))), pts = [], pos = [], idx = [];
  for (let i = 0; i <= 60; i++) {
    const p = curve.getPoint(i / 60), d = curve.getTangent(i / 60), l = Math.hypot(d.x, d.z);
    for (const s of [-1, 1]) { const x = p.x - (s * d.z / l) * 0.045, rz = p.z + (s * d.x / l) * 0.045; pos.push(x, height(x, rz) + 0.008, rz); }
    pts.push([p.x, height(p.x, p.z) + 0.012, p.z]);
    if (i) { const a = 2 * i - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setIndex(idx); rg.computeVertexNormals(); rg.scale(u, u, u);
  const road = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: 0xbdac94, roughness: 0.9, side: THREE.DoubleSide, emissive: 0x2a241c })); road.name = 'road'; g.add(road);
  // round trees and tufts
  const green = [];
  for (const [x, y, rz, r] of [[0.72, 0.13, -0.2, 0.075], [0.82, 0.17, -0.24, 0.095], [0.93, 0.12, -0.2, 0.06]]) green.push([G.capsule(0.012, y, x, y / 2, rz, 0), 0x3a2a22], [ball(r, x, y + 0.05, rz, 1, 1.3, 1), 0x1f4a48], [ball(r * 0.65, x + r * 0.5, y + 0.02, rz + 0.02), 0x27564e]);
  g.add(still(u, [...stream, ...br, ...green], 'bridge-stream-trees', { glow: 0.22 }));
  return { group: g, road: pts };
}

export const wallPhone = (u) => still(u, [[G.capsule(0.009, 0.05, 0.3, 0.8, 0.09, 0).rotateX(0), 0x6b4128], [pillow(0.085, 0.13, 0.035, 0.45).translate(0.305, 0.58, 0.075), 0x2a2830], [ring(0.022, 0.005, 0, 0, 0).rotateX(Math.PI / 2).translate(0.305, 0.56, 0.095), 0xd9ad4e], [ball(0.012, 0.305, 0.625, 0.095), 0xd9ad4e], [G.capsule(0.006, 0.08, 0.305, 0.655, 0.085, Math.PI / 2), 0xd9ad4e]], 'phone', { glow: 0.2 });
// a handset standing upright: ear and mouth pieces turned to +x
export const handset = (u, c = 0xf2e6cf) => still(u, [[tube([[0.008, 0.052, 0], [-0.016, 0.026, 0], [-0.02, 0, 0], [-0.016, -0.026, 0], [0.008, -0.052, 0]], 0.014), c], [ball(0.024, 0.012, 0.055, 0, 0.8, 1, 1), c], [ball(0.024, 0.012, -0.055, 0, 0.8, 1, 1), c]], 'handset', { glow: 0.35 });
export const hat = (u) => still(u, [[lathe([[0.001, 0.085], [0.05, 0.09], [0.075, 0.075], [0.085, 0.02], [0.09, 0.008], [0.135, 0], [0.14, 0.008], [0.09, 0.018]]), 0x8a5a2c], [ring(0.087, 0.012, 0, 0.026, 0), 0x2b1c14]], 'hat', { glow: 0.3 });
export const pie = (u) => {
  const list = [[lathe([[0.001, 0], [0.062, 0], [0.082, 0.032], [0.09, 0.034], [0.084, 0.04]]), 0xc7ccd6], [ball(0.074, 0, 0.033, 0, 1, 0.34, 1), 0xc8413a], [ring(0.074, 0.012, 0, 0.042, 0), 0xe8a94e]];
  for (const d of [-0.036, 0, 0.036]) list.push([tube([[-0.066, 0.043, d], [0, 0.063 - Math.abs(d) * 0.1, d], [0.066, 0.043, d]], 0.007), 0xf0b95c], [tube([[d, 0.045, -0.066], [d, 0.066 - Math.abs(d) * 0.1, 0], [d, 0.045, 0.066]], 0.007), 0xf0b95c]);
  return still(u, list, 'pie', { glow: 0.35 });
};
export const lantern = (u) => still(u, [[ring(0.022, 0.004).rotateX(Math.PI / 2).translate(0, -0.004, 0), 0x2b2620], [lathe([[0.001, -0.024], [0.034, -0.032], [0.038, -0.04], [0.001, -0.042]]), 0x2b2620], [ball(0.036, 0, -0.078, 0, 1, 1.25, 1), 0xffd36a], [lathe([[0.001, -0.114], [0.032, -0.116], [0.028, -0.128], [0.001, -0.13]]), 0x2b2620]], 'lantern', { glow: 0.95 });
