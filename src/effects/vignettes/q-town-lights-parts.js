// Props of the 町 town at dusk. Everything is built in unit space (u = 1); the town group is scaled by u.
// Town coordinates: x right, z toward the front edge, y up; the ground is a shallow bowl around (0, 0).
import * as THREE from 'three';
import { mergeColored } from '../pieces/kit-rig.js';
import { rand } from './timeline.js';
import { pillow, ball, lathe } from './toy-people-kit.js';

export const RX = 0.66, RZ = 0.6;
export const rad = (x, z) => Math.hypot(x / RX, z / RZ);
export const ground = (x, z) => 0.12 * Math.max(0, rad(x, z) - 0.7) ** 2 * (z < 0 ? 2.2 : 0.8);
// streets: polylines in (x, z). lane 0 main, 1 and 2 cross streets
export const STREETS = [
  [[-0.78, 0.2], [-0.45, 0.14], [-0.15, 0.04], [0.15, 0.03], [0.45, -0.04], [0.8, -0.16]],
  [[-0.28, 0.66], [-0.27, 0.35], [-0.31, 0.08], [-0.25, -0.2], [-0.33, -0.66]],
  [[0.34, 0.66], [0.27, 0.32], [0.31, 0.0], [0.24, -0.3], [0.36, -0.66]],
].map((p) => new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(x, 0, z))));
export const SQUARE = { x: 0.04, z: -0.1, r: 0.125 };
export const TOWER = { x: 0.0, z: -0.14 };
const ROAD = 0.062;
const near = (curve, x, z) => { let d = 9; for (const p of curve.getSpacedPoints(60)) d = Math.min(d, Math.hypot(p.x - x, p.z - z)); return d; };

// houses: along both sides of every street, then a few in the back rows; nothing overlaps
export const HOUSES = (() => {
  const list = [];
  const add = (x, z, ry, i) => {
    const w = 0.088 + 0.04 * rand(i, 1), d = 0.064 + 0.018 * rand(i, 2), r = Math.hypot(w, d) * 0.43;
    if (rad(x, z) > 0.86 || Math.hypot(x - SQUARE.x, z - SQUARE.z) < SQUARE.r + r * 0.75) return;
    if (STREETS.some((s) => near(s, x, z) < ROAD / 2 + Math.min(w, d) * 0.55)) return;
    if (list.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + r)) return;
    list.push({ x, z, ry, w, d, r, h: 0.048 + 0.022 * rand(i, 3) + (rand(i, 4) > 0.75 ? 0.028 : 0), rh: 0.036 + 0.018 * rand(i, 5), hip: rand(i, 6) > 0.72, i });
  };
  let n = 0;
  for (const off of [0.085, 0.19]) for (const s of STREETS) {
    const len = s.getLength(), step = off > 0.1 ? 0.14 : 0.115;
    for (let a = 0.04; a < len; a += step) for (const side of [-1, 1]) {
      const k = a / len, p = s.getPointAt(k), t = s.getTangentAt(k); n++;
      const o = off + 0.012 * rand(n, 7), x = p.x - t.z * o * side, z = p.z + t.x * o * side;
      let ry = Math.atan2(t.z * side, -t.x * side);                  // front toward the street
      if (Math.cos(ry) < -0.5) ry += Math.PI;                        // (the back looks the same)
      if (list.length < 44) add(x, z, ry + 0.16 * (rand(n, 8) - 0.5), n);
    }
  }
  return list;
})();
export const TREES = (() => {
  const list = [];
  for (let i = 0; i < 520 && list.length < 80; i++) {
    const g = Math.floor(i / 7), a = rand(g, 11) * 6.283 + (rand(i, 11) - 0.5) * 0.3, q = 0.76 + 0.26 * rand(g, 12) + 0.12 * rand(i, 12), x = Math.cos(a) * q * RX, z = Math.sin(a) * q * RZ;
    if (STREETS.some((s) => near(s, x, z) < 0.07) || HOUSES.some((h) => Math.hypot(h.x - x, h.z - z) < h.r + 0.03)) continue;
    list.push({ x, z, s: 0.018 + 0.024 * rand(i, 13) * (z > 0.3 ? 0.6 : 1) });
  }
  return list;
})();

// the land: a soft-edged bowl with field patches; it fades out into the sky
export function land() {
  const g = new THREE.PlaneGeometry(2, 2, 72, 64).rotateX(-Math.PI / 2), p = g.attributes.position, col = new Float32Array(p.count * 4), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * RX * 1.2, z = p.getZ(i) * RZ * 1.2, q = rad(x, z), f = Math.sin(x * 11 + Math.sin(z * 7) * 2) * Math.sin(z * 13 + x * 4);
    p.setXYZ(i, x, ground(x, z), z);
    const a = Math.atan2(z, x), edge = 1.1 + 0.06 * Math.sin(3 * a + 1) + 0.035 * Math.sin(7 * a);
    c.set(q < 0.74 ? 0x39424e : f > 0.25 ? 0x2c4644 : f < -0.3 ? 0x1c2c3c : 0x243640);
    col.set([c.r, c.g, c.b, THREE.MathUtils.clamp((edge - q - 0.03 * f) / 0.22, 0, 1)], i * 4);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 1 }));
  m.name = 'land'; m.renderOrder = -1;
  return m;
}
// streets and the square: flat ribbons lying on the ground
export function roads() {
  const pos = [], idx = [], col = [], c = new THREE.Color();
  STREETS.forEach((s, k) => {
    const base = pos.length / 3, N = 60, w = (k ? 0.05 : ROAD) / 2;
    for (let i = 0; i <= N; i++) {
      const p = s.getPointAt(i / N), t = s.getTangentAt(i / N);
      for (const side of [-1, 1]) { const x = p.x - t.z * w * side, z = p.z + t.x * w * side; pos.push(x, ground(x, z) + 0.003 + k * 0.0004, z); c.set(0x5c6478); col.push(c.r, c.g, c.b, THREE.MathUtils.clamp((1.1 - rad(x, z)) / 0.3, 0, 1)); }
      if (i < N) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
  });
  const road = new THREE.BufferGeometry(); road.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); road.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); road.setIndex(idx); road.computeVertexNormals();
  const sqm = new THREE.Mesh(new THREE.CircleGeometry(SQUARE.r, 40).rotateX(-Math.PI / 2).translate(SQUARE.x, 0.006, SQUARE.z), new THREE.MeshStandardMaterial({ color: 0x6a7286, roughness: 0.95 }));
  sqm.name = 'square';
  const m = new THREE.Mesh(road, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 0.95, side: THREE.DoubleSide }));
  m.name = 'roads';
  return [m, sqm];
}

// a box 1 x 1 x 1 standing on y = 0, edges bevelled
function block() {
  const s = new THREE.Shape([[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]].map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 }).translate(0, 0, -0.45).rotateX(-Math.PI / 2).translate(0, 0.5, 0);
}
// a gable roof 1 wide (ridge along x), 1 deep, 1 high, rounded edges
function gable() {
  const s = new THREE.Shape([[-0.54, 0], [0.54, 0], [0, 0.92]].map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(s, { depth: 1.04, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 }).translate(0, 0, -0.52).rotateY(Math.PI / 2);
}
// a hip roof: a short ridge, four slopes, a thin eave
function hip() {
  const g = new THREE.BoxGeometry(1.14, 1, 1.16, 1, 1, 1).translate(0, 0.5, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.5) p.setXYZ(i, p.getX(i) * 0.42, 1, p.getZ(i) * 0.06);
  g.computeVertexNormals(); return g;
}
const inst = (name, geo, n, mat) => { const m = new THREE.InstancedMesh(geo, mat, n); m.name = name; m.frustumCulled = false; return m; };
export const std = (extra) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...extra });
export const flat = (extra) => new THREE.MeshBasicMaterial({ toneMapped: false, ...extra });
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
export const put = (m, i, x, y, z, sx, sy, sz, ry = 0, rx = 0) => m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, 0, 'YXZ')), S.set(sx, sy, sz)));
export const tint = (m, i, hex) => m.setColorAt(i, C.set(hex));
export const additive = (name, geo, n, map, extra = {}) => inst(name, geo, n, flat({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, ...extra }));
export function softDisc() {
  const N = 64, d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = Math.hypot(x - 31.5, y - 31.5) / 31.5; d.set([255, 255, 255, 255 * Math.max(0, 1 - q) ** 1.7], (y * N + x) * 4); }
  const t = new THREE.DataTexture(d, N, N); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}

// all the houses as instances. windows: [{ house, k }] in the order of the pane instances
export function houses() {
  const n = HOUSES.length, hips = HOUSES.filter((h) => h.hip).length, windows = [], doors = [];
  const walls = inst('walls', block(), n, std()), gables = inst('gable-roofs', gable(), n - hips, std()), hipr = inst('hip-roofs', hip(), hips, std({ flatShading: true }));
  const chims = inst('chimneys', mergeColored([[block().scale(0.018, 0.05, 0.018), 0x8a6a64], [block().scale(0.024, 0.008, 0.024).translate(0, 0.048, 0), 0x3a3238]]), n, std({ vertexColors: true }));
  let a = 0, b = 0;
  HOUSES.forEach((h, i) => {
    const y = ground(h.x, h.z), c = Math.cos(h.ry), s = Math.sin(h.ry), at = (lx, lz) => [h.x + c * lx + s * lz, h.z - s * lx + c * lz];
    put(walls, i, h.x, y, h.z, h.w, h.h, h.d, h.ry); tint(walls, i, [0xb9b2a8, 0x9aa4b2, 0xb59c80, 0xc4beb0, 0x8f9a94, 0xa98a80][Math.floor(rand(h.i, 20) * 6)]);
    const roof = h.hip ? hipr : gables, j = h.hip ? b++ : a++;
    put(roof, j, h.x, y + h.h - 0.004, h.z, h.w * 1.08, h.rh, h.d * 1.14, h.ry);
    tint(roof, j, [0x56617a, 0x6e4c4a, 0x485468, 0x7a5a50, 0x59606c][Math.floor(rand(h.i, 21) * 5)]);
    const [cx, cz] = at(h.w * (rand(h.i, 22) > 0.5 ? 0.24 : -0.24), -h.d * 0.12);
    put(chims, i, cx, y + h.h + h.rh * 0.25, cz, 1, 0.55 + h.rh * 6, 1, h.ry);
    h.chimney = [cx, y + h.h + h.rh * 0.25 + 0.056 * (0.55 + h.rh * 6), cz];
    const win = (lx, lz, turn, wy, k) => { const [x, z] = at(lx, lz); windows.push({ x, y: y + wy, z, ry: h.ry + turn, house: i, k }); };
    const tall = h.h > 0.072, rows = tall ? [h.h * 0.3, h.h * 0.72] : [h.h * 0.52];
    rows.forEach((wy, r) => {
      win(-h.w * 0.26, h.d / 2, 0, wy, r * 8); win(h.w * 0.26, h.d / 2, 0, wy, r * 8 + 1);
      win(-h.w / 2, 0, -Math.PI / 2, wy, r * 8 + 2); win(h.w / 2, 0, Math.PI / 2, wy, r * 8 + 3);
    });
    const [dx, dz] = at(0, h.d / 2 + 0.001); doors.push({ x: dx, y, z: dz, ry: h.ry, tall });
  });
  const bar = (w, h, x, y) => [new THREE.BoxGeometry(w, h, 0.005).translate(x, y, 0.001).scale(1.18, 1.14, 1), 0xd8d0c0];
  const frames = inst('window-frames', mergeColored([bar(0.027, 0.004, 0, 0.0145), bar(0.03, 0.005, 0, -0.0145), bar(0.004, 0.029, -0.0115, 0), bar(0.004, 0.029, 0.0115, 0), bar(0.0022, 0.027, 0, 0)]), windows.length, std({ vertexColors: true }));
  const panes = inst('window-panes', new THREE.PlaneGeometry(0.027, 0.032), windows.length, flat({ side: THREE.DoubleSide }));
  const door = inst('doors', new THREE.PlaneGeometry(0.018, 0.03).translate(0, 0.015, 0), n, std({ side: THREE.DoubleSide }));
  windows.forEach((w, i) => {
    const ox = Math.sin(w.ry), oz = Math.cos(w.ry);
    put(panes, i, w.x + ox * 0.0016, w.y, w.z + oz * 0.0016, 1, 1, 1, w.ry); put(frames, i, w.x + ox * 0.001, w.y, w.z + oz * 0.001, 1, 1, 1, w.ry); tint(panes, i, 0x1a2338);
  });
  doors.forEach((d, i) => { put(door, i, d.x, d.y, d.z, 1, d.tall ? 0.9 : 1, 1, d.ry); tint(door, i, [0x4a3430, 0x2f4450, 0x5a4634][i % 3]); });
  return { meshes: [walls, gables, hipr, chims, frames, panes, door], panes, walls, windows };
}

export function trees() {
  const geo = mergeColored([[ball(1, 0, 0.9, 0, 1, 1.15, 1, 14), 0xffffff], [ball(0.7, 0.75, 0.55, 0.2, 1, 1, 1, 12), 0xd0d8d4]]);
  const m = inst('trees', geo, TREES.length, std({ vertexColors: true, roughness: 1 }));
  TREES.forEach((t, i) => { put(m, i, t.x, ground(t.x, t.z), t.z, t.s, t.s * (0.9 + 0.5 * rand(i, 14)), t.s, rand(i, 15) * 6); tint(m, i, [0x213c36, 0x1a3030, 0x2a4238][i % 3]); });
  return m;
}

// the tower: a stone shaft, a gallery, a flared pointed roof; its slit windows are separate so they can light
export function tower() {
  const g = new THREE.Group(); g.name = 'tower';
  const stone = mergeColored([
    [lathe([[0, 0], [0.056, 0], [0.056, 0.02], [0.046, 0.03], [0.041, 0.2], [0.05, 0.21], [0.052, 0.225], [0.043, 0.232], [0.041, 0.29], [0.049, 0.298], [0, 0.3]]), 0xb4aca4],
    [lathe([[0, 0.29], [0.062, 0.296], [0.063, 0.303], [0.042, 0.325], [0.022, 0.37], [0.006, 0.425], [0, 0.43]]), 0x53627e],
    [ball(0.008, 0, 0.434, 0), 0xc8a860],
  ]);
  const body = new THREE.Mesh(stone, std({ vertexColors: true })); body.name = 'tower-stone'; g.add(body);
  const slit = mergeColored([0, 1, 2, 3].flatMap((i) => [[pillow(0.02, 0.038, 0.008, 0.5).translate(0, 0.262, 0.041).rotateY(i * Math.PI / 2), 0xffffff], [pillow(0.012, 0.022, 0.007, 0.5).translate(0, 0.13, 0.043).rotateY(i * Math.PI / 2 + 0.2), 0xffffff]]));
  const win = new THREE.Mesh(slit, flat({ color: 0x1a2338 })); win.name = 'tower-windows'; g.add(win);
  g.position.set(TOWER.x, 0, TOWER.z); g.rotation.y = 0.5;
  return { group: g, windows: win };
}

// street lamps: a short tapered post and a lantern; lane by lane, in order along the lane
export const LAMPS = (() => {
  const list = [];
  STREETS.forEach((s, lane) => {
    const n = lane ? 7 : 10;
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n, p = s.getPointAt(k), t = s.getTangentAt(k), side = i % 2 ? 1 : -1, x = p.x - t.z * 0.032 * side, z = p.z + t.x * 0.032 * side;
      if (rad(x, z) < 0.93 && Math.hypot(x - SQUARE.x, z - SQUARE.z) > 0.08) list.push({ x, z, on: [0.7, 1.4, 1.9][lane] + i * (lane ? 0.17 : 0.13), size: 0.85 });
    }
  });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.7; list.push({ x: SQUARE.x + Math.cos(a) * 0.1, z: SQUARE.z + Math.sin(a) * 0.1, on: 2.7 + i * 0.14, size: 0.95 }); }
  return list;
})();
export function lampPosts() {
  const geo = mergeColored([[lathe([[0, 0], [0.008, 0], [0.006, 0.006], [0.0035, 0.012], [0.0028, 0.056], [0, 0.056]], 1, 10), 0x2a3040], [lathe([[0, 0.07], [0.01, 0.068], [0.004, 0.076], [0, 0.077]], 1, 10), 0x2a3040]]);
  const posts = inst('lamp-posts', geo, LAMPS.length, std({ vertexColors: true }));
  const bulbs = inst('lamp-bulbs', new THREE.SphereGeometry(0.0078, 12, 10), LAMPS.length, flat({}));
  LAMPS.forEach((l, i) => { const y = ground(l.x, l.z); put(posts, i, l.x, y, l.z, l.size, l.size, l.size); put(bulbs, i, l.x, y + 0.063 * l.size, l.z, 1, 1, 1); tint(bulbs, i, 0x3a4256); });
  return { posts, bulbs };
}
