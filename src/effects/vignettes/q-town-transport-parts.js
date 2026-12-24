// The round town model for 交通: its base cut open at the front, the ground, river, roads, houses and vehicles.
// Town space: x from the middle, z = 0 at the front cut and negative to the back; the town group is tilted by TILT.
import * as THREE from 'three';
import { still, ball, lathe, tube, sheet } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

export const TILT = 0.58, FRONT = 0.22, TOP = 0.27, ZC = -0.24, RX = 0.6, RZ = 0.45;
const A0 = Math.asin(ZC / -RZ) * -1;                                  // where the ellipse meets the cut
const edge = (a) => [RX * Math.cos(a), ZC - RZ * Math.sin(a)];
export const outline = (n = 72) => [...Array(n + 1).keys()].map((i) => edge(A0 + (Math.PI - 2 * A0) * i / n));
// a rounded box with only as many facets as its size on the picture needs
export function soft(w, h, d, e) {
  const n = Math.max(w, h, d) > 0.3 ? 32 : Math.max(w, h, d) > 0.04 ? 16 : 8, g = new THREE.SphereGeometry(1, n, Math.max(6, n * 0.6 | 0)), p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * w / 2, f(p.getY(i)) * h / 2, f(p.getZ(i)) * d / 2);
  g.computeVertexNormals(); return g;
}
const box = (w, h, d, x, y, z, c, e = 0.18) => [soft(w, h, d, e).translate(x, y, z), c];
const rand = (i) => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); };
const flat = (pts, y, c) => [new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2).translate(0, y, 0), c];
export function rounded(x0, x1, z0, z1, r = 0.05) {
  const pts = [];
  for (const [cx, cz, a] of [[x1 - r, z1 - r, 0], [x0 + r, z1 - r, 1], [x0 + r, z0 + r, 2], [x1 - r, z0 + r, 3]])
    for (let i = 0; i <= 6; i++) { const q = (a + i / 6) * Math.PI / 2; pts.push([cx + Math.cos(q) * r, cz + Math.sin(q) * r]); }
  return pts;
}
export const curve = (pts, y = 0, closed = true) => new THREE.CatmullRomCurve3(pts.map(([x, z, h]) => new THREE.Vector3(x, h ?? y, z)), closed, 'centripetal');
export const bridgeY = (x) => 0.04 * Math.max(0, Math.cos(Math.min(1, Math.abs(x + 0.315) / 0.085) * Math.PI / 2));
export const RIVER = [-0.375, -0.255];

// the base: the curved side wall (world space, not tilted), its rims, and the cut earth with the tunnel and station
export function base(u) {
  const g = new THREE.Group(); g.name = 'base';
  const s = Math.sin(TILT), c = Math.cos(TILT), top = ([x, z]) => [x, TOP - z * s, FRONT + z * c];
  const pts = outline();
  const wall = sheet(pts.length - 1, 1, (i, j) => { const p = top(pts[Math.round(i * (pts.length - 1))]); return [p[0], j ? p[1] : 0, p[2]]; });
  const foot = pts.map((p) => { const q = top(p); return [q[0], 0.012, q[2]]; });
  const list = [[wall, 0x4a3426], [tube(foot, 0.014, 90), 0x2b1d15], [tube(pts.map(top), 0.008, 90), 0x6b4c34]];
  // the cut face: earth round a long tunnel
  const half = pts[0][0], face = (y0, y1, col, w = half) => box(w * 2, y1 - y0, 0.02, 0, (y0 + y1) / 2, FRONT - 0.008, col, 0.06);
  list.push(face(0, 0.036, 0x6d4a33), face(0.195, 0.232, 0x7a5236), face(0.232, 0.262, 0x96683f), face(0.258, TOP + 0.004, 0x78b050));
  for (const x of [-1, 1]) list.push(box(0.05, 0.165, 0.02, x * (half - 0.025), 0.115, FRONT - 0.008, 0x6d4a33, 0.06));
  for (let i = 0; i < 46; i++) { const x = (rand(i) - 0.5) * half * 1.94, hi = i % 2; list.push([ball(0.005 + rand(i + 5) * 0.007, x, hi ? 0.203 + rand(i + 9) * 0.045 : 0.008 + rand(i + 9) * 0.022, FRONT + 0.003, 1.5, 0.8, 0.5, 8), [0xb8a48c, 0x55382a, 0xd0b896][i % 3]]); }
  // water where the river meets the cut
  list.push(box(RIVER[1] - RIVER[0], 0.05, 0.012, (RIVER[0] + RIVER[1]) / 2, 0.247, FRONT + 0.001, 0x2f8fc4, 0.1));
  g.add(still(u, list, 'town-base', { glow: 0.22 }));
  const t = [[box(half * 2 - 0.08, 0.17, 0.01, 0, 0.115, FRONT - 0.13, 0x2a2430, 0.05)[0], 0x2a2430], box(half * 2 - 0.08, 0.008, 0.11, 0, 0.038, FRONT - 0.07, 0x4a4048, 0.1)];
  for (const z of [-0.035, -0.065]) t.push([G.cyl(0.004, 0.004, half * 2 - 0.1, 0, 0.046, FRONT + z, 0, 0, Math.PI / 2, 8), 0xaaa49c]);
  for (let i = -8; i <= 8; i++) if (Math.abs(i * 0.05 - 0.07) > 0.19) t.push(box(0.012, 0.15, 0.015, i * 0.05, 0.11, FRONT - 0.118, 0x59505c));
  g.add(still(u, t, 'tunnel', { glow: 0.15 }));
  // the station: a lit tiled wall, platform, lamps, two benches and a few people
  const st = [], sx = 0.07;
  for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) st.push([new THREE.BoxGeometry(0.0205, 0.0185, 0.008).translate(sx - 0.165 + i * 0.022, 0.073 + j * 0.02, FRONT - 0.118), j === 3 ? 0x1f9e78 : (i + j) % 5 ? 0xf6f1e2 : 0xe4ddc8]);
  st.push(box(0.37, 0.026, 0.036, sx, 0.055, FRONT - 0.102, 0xcfc4b0), box(0.37, 0.004, 0.006, sx, 0.07, FRONT - 0.084, 0xf4c430), box(0.37, 0.012, 0.03, sx, 0.19, FRONT - 0.1, 0x8d8478));
  for (const x of [-0.11, 0, 0.11]) st.push([ball(0.011, sx + x, 0.181, FRONT - 0.082, 1.4, 0.6, 1, 10), 0xfff2b8]);
  [-0.155, -0.13, 0.145, 0.168].forEach((x, i) => st.push([G.capsule(0.009, 0.025, sx + x, 0.09, FRONT - 0.095), [0xd8473c, 0x2f6fd0, 0x7a4ab0, 0xe09020][i]], [ball(0.0095, sx + x, 0.123, FRONT - 0.095), 0xf0c4a0]));
  g.add(still(u, st, 'station', { glow: 0.6 }));
  return g;
}
const house = (list, x, z, w, h, d, wall, roof, i) => {
  list.push(box(w, h, d, x, h / 2, z, wall, 0.12));
  const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.008, 0); s.lineTo(w / 2 + 0.008, 0); s.lineTo(0, w * 0.45);
  list.push([new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }).translate(x, h - 0.002, z - d / 2), roof]);
  for (let f = 0; f < Math.round(h / 0.04); f++) for (const k of [-1, 1]) list.push(box(w * 0.22, 0.019, 0.006, x + k * w * 0.23, 0.024 + f * 0.035, z + d / 2, 0x3f5878, 0.15));
  if (i % 2) list.push(box(0.012, 0.035, 0.012, x + w * 0.25, h + w * 0.3, z, 0x8a5a4a));
};
export function ground(u) {
  const list = [flat(outline(), 0, 0x9ccb74)];
  const river = [[RIVER[0], 0], [RIVER[1], 0]];
  for (const x of [RIVER[1], -0.315, RIVER[0]]) river.push([x, ZC - RZ * Math.sqrt(1 - (x / RX) ** 2) + 0.01]);
  list.push(flat(river, 0.002, 0x45b0dc));
  const road = (pts, w, y, col, hump) => {
    const c = curve(pts);
    list.push([sheet(160, 1, (s, t) => { const p = c.getPointAt(s % 1), d = c.getTangentAt(s % 1), k = (t - 0.5) * w; const x = p.x + d.z * k; return [x, y + (hump ? bridgeY(p.x) : 0), p.z - d.x * k]; }), col]);
  };
  road(rounded(-0.44, -0.17, -0.44, -0.13), 0.064, 0.0045, 0x6c6a72, true);
  road(rounded(-0.135, 0.38, -0.475, -0.07, 0.08), 0.064, 0.004, 0x6c6a72);
  for (let i = -2; i <= 2; i++) list.push(box(0.012, 0.003, 0.06, 0.2 + i * 0.024, 0.006, -0.07, 0xf4f2ea, 0.3));
  list.push(flat([...Array(32).keys()].map((i) => [0.07 + Math.cos(i / 32 * 6.283) * 0.1, -0.3 + Math.sin(i / 32 * 6.283) * 0.08]), 0.005, 0xf0dfb8));
  // clock post in the plaza
  list.push([lathe([[0.02, 0], [0.012, 0.012], [0.006, 0.02], [0.005, 0.105]]).translate(0.07, 0, -0.33), 0x3a4a48], [ball(0.022, 0.07, 0.122, -0.33, 1, 1, 0.55), 0x3a4a48], [ball(0.016, 0.07, 0.122, -0.318, 1, 1, 0.2), 0xfffaf0], [G.capsule(0.0018, 0.008, 0.07, 0.127, -0.314), 0x222222], [G.capsule(0.0018, 0.006, 0.074, 0.122, -0.314, Math.PI / 2), 0x222222]);
  // the two bridges: stone sides with arches
  for (const z of [-0.44, -0.13]) for (const s of [-1, 1]) {
    const zz = z + s * 0.036;
    list.push([tube([-0.405, -0.37, -0.34, -0.315, -0.29, -0.26, -0.225].map((x) => [x, bridgeY(x) + 0.012, zz]), 0.01, 24), 0xc9bda8]);
    for (const x of [-0.385, -0.345, -0.285, -0.245]) list.push(box(0.022, bridgeY(x) + 0.01, 0.014, x, bridgeY(x) / 2 + 0.002, zz, 0xb4a690, 0.2));
  }
  // houses and trees
  const walls = [0xf6ead2, 0xf0b8a0, 0xbcd4e8, 0xf4d884, 0xe8e4dc], roofs = [0xb8503c, 0x5a6680, 0x8a4a3a, 0x3f7a68];
  [[-0.5, -0.1, 0.07, 0.075], [-0.515, -0.23, 0.065, 0.1], [-0.5, -0.34, 0.06, 0.07], [-0.2, -0.56, 0.08, 0.1], [-0.09, -0.55, 0.065, 0.075], [0.1, -0.555, 0.07, 0.11], [0.22, -0.56, 0.08, 0.075], [-0.21, -0.23, 0, 0], [0.31, -0.24, 0.06, 0.085], [0.31, -0.37, 0.06, 0.065], [0.48, -0.17, 0.08, 0.09], [0.51, -0.29, 0.06, 0.07], [0.48, -0.05, 0.065, 0.055], [-0.1, -0.14, 0, 0]]
    .forEach(([x, z, w, h], i) => { if (w) house(list, x, z, w * 0.92, h * 0.9, 0.056, walls[i % 5], roofs[i % 4], i); });
  [[-0.51, -0.02], [-0.12, -0.02], [-0.02, -0.02], [0.36, -0.02], [0.52, -0.09], [0.3, -0.3], [-0.22, -0.3], [-0.22, -0.37], [-0.32, -0.57], [0.02, -0.55], [0.34, -0.54], [0.55, -0.2]].forEach(([x, z], i) => {
    const r = 0.02 + rand(i) * 0.008;
    list.push([G.cyl(0.004, 0.006, 0.03, x, 0.015, z, 0, 0, 0, 8), 0x7a5236], [ball(r, x, 0.03 + r * 0.8, z, 1, 1.15, 1, 14), i % 2 ? 0x4f9440 : 0x64a84a], [ball(r * 0.65, x + r * 0.5, 0.028 + r * 0.4, z + r * 0.3), 0x5a9c44]);
  });
  // viaduct along the back, and a green hill over each end
  const arc = viaductPts();
  list.push([tube(arc.map(([x, z]) => [x, 0.098, z]), 0.017, 60), 0xd8ccb6], [tube(arc.map(([x, z]) => [x, 0.116, z + 0.02]), 0.004, 60), 0x8a8078]);
  for (let i = 1; i < arc.length - 1; i += 2) list.push([lathe([[0.02, 0], [0.012, 0.012], [0.011, 0.07], [0.022, 0.096]], 1, 14).translate(arc[i][0], 0, arc[i][1]), 0xc4b69e]);
  for (const s of [-1, 1]) list.push([ball(0.085, s * 0.45, 0.05, -0.385, 1, 1.75, 0.95), 0x6aa850], [ball(0.05, s * 0.5, 0.02, -0.33, 1.1, 1.3, 1), 0x5c9848]);
  return still(u, list, 'town-ground', { glow: 0.25 });
}
export const viaductPts = () => [...Array(21).keys()].map((i) => { const a = 0.45 + (Math.PI - 0.9) * i / 20; return [0.5 * Math.cos(a), -0.235 - 0.38 * Math.sin(a)]; });

// ---- vehicles, built facing +z, wheels on y 0 ----
const wheels = (list, w, zs, r = 0.012) => { for (const z of zs) for (const s of [-1, 1]) list.push([G.cyl(r, r, 0.01, s * w / 2, r, z, 0, 0, Math.PI / 2, 14), 0x23232a], [ball(r * 0.45, s * (w / 2 + 0.005), r, z, 0.5, 1, 1, 8), 0xd8d8d8]); };
const windows = (list, w, y, zs, h = 0.022, len = 0.022) => { for (const z of zs) list.push(box(w + 0.004, h, len, 0, y, z, 0x20344e, 0.2)); };
export function vehicle(u, kind, colour = 0xd8473c) {
  const l = [];
  if (kind === 'bus') {
    l.push(box(0.064, 0.1, 0.14, 0, 0.066, 0, 0xe02c28), box(0.066, 0.006, 0.142, 0, 0.069, 0, 0xfff0d8), box(0.056, 0.008, 0.13, 0, 0.117, 0, 0xb81c1c, 0.4));
    windows(l, 0.064, 0.047, [-0.042, -0.012, 0.018, 0.048]); windows(l, 0.064, 0.095, [-0.042, -0.012, 0.018, 0.048]);
    l.push(box(0.05, 0.025, 0.006, 0, 0.095, 0.069, 0x20344e), box(0.05, 0.028, 0.006, 0, 0.05, 0.069, 0x20344e)); wheels(l, 0.056, [-0.043, 0.043], 0.014);
  } else if (kind === 'tram') {
    l.push(box(0.056, 0.062, 0.096, 0, 0.047, 0, 0xffc81e, 0.2), box(0.058, 0.007, 0.098, 0, 0.033, 0, 0xfff6e0), box(0.046, 0.012, 0.08, 0, 0.082, 0, 0xf2f0e8, 0.35));
    windows(l, 0.056, 0.057, [-0.027, 0, 0.027], 0.024, 0.021); l.push(box(0.042, 0.026, 0.006, 0, 0.057, 0.047, 0x20344e), [G.cyl(0.0025, 0.0025, 0.035, 0, 0.102, 0, 0.6, 0, 0, 6), 0x444444]); wheels(l, 0.046, [-0.028, 0.028], 0.01);
  } else if (kind === 'train' || kind === 'metro') {
    const col = kind === 'train' ? 0xf8f8f6 : 0xc8d4dc, band = kind === 'train' ? 0x2458c8 : 0x14a060;
    l.push(box(0.056, 0.066, 0.13, 0, 0.044, 0, col, 0.25), box(0.058, 0.011, 0.131, 0, 0.03, 0, band, 0.2), box(0.048, 0.01, 0.115, 0, 0.078, 0, 0x8a949c, 0.4));
    windows(l, 0.056, 0.055, [-0.042, -0.014, 0.014, 0.042], 0.022, 0.021); wheels(l, 0.044, [-0.042, 0.042], 0.008);
  } else if (kind === 'car') {
    l.push(box(0.052, 0.03, 0.09, 0, 0.028, 0, colour, 0.35), box(0.046, 0.03, 0.048, 0, 0.051, -0.006, colour, 0.45), box(0.048, 0.018, 0.038, 0, 0.053, -0.006, 0x20344e, 0.3));
    for (const s of [-1, 1]) l.push([ball(0.006, s * 0.016, 0.031, 0.044), 0xfff4c0]); wheels(l, 0.048, [-0.027, 0.027]);
  } else if (kind === 'bike') {
    for (const z of [-0.022, 0.022]) l.push([G.torus(0.017, 0.0032, Math.PI * 2, 0, 0, 0).rotateY(Math.PI / 2).translate(0, 0.019, z), 0x23232a]);
    l.push([tube([[0, 0.019, -0.022], [0, 0.038, -0.006], [0, 0.034, 0.015], [0, 0.019, 0.022]], 0.0028, 12), colour], [G.capsule(0.01, 0.022, 0, 0.058, -0.002), colour], [ball(0.0105, 0, 0.088, 0.004), 0xf0c4a0], [ball(0.011, 0, 0.093, 0.002, 1, 0.65, 1), 0x503828]);
  } else {                                                             // the ferry
    l.push(box(0.064, 0.028, 0.125, 0, 0.012, 0, 0xfaf6ee, 0.55), box(0.066, 0.008, 0.127, 0, 0.012, 0, 0xe8502c, 0.5), box(0.046, 0.03, 0.062, 0, 0.038, -0.008, 0xfaf6ee), box(0.05, 0.006, 0.068, 0, 0.056, -0.008, 0x1878c8), [G.cyl(0.008, 0.01, 0.028, 0, 0.072, -0.016, 0, 0, 0, 14), 0xe8502c]);
    windows(l, 0.046, 0.04, [-0.024, -0.006, 0.012], 0.012, 0.012);
  }
  const m = still(u, l, `${kind}`, { glow: 0.4 }); m.geometry.scale(...Array(3).fill(kind === 'ferry' ? 1.55 : 1.28)); return m;
}
